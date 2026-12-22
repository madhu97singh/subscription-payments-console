const { UniqueConstraintError } = require("sequelize");

const {
    sequelize,
    Payment,
    Invoice,
    Subscription,
    WebhookEvent
} = require("../config/models");

exports.processWebhook = async (event) => {
    const transaction = await sequelize.transaction();

    try {
        // Lock payment to prevent concurrent state updates
        const payment = await Payment.findOne({
            where: { gateway_payment_id: event.paymentId },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!payment) {
            console.error("Webhook payment lookup failed:", {
                receivedPaymentId: event.paymentId
            });

            throw new Error(
                `Payment not found for gateway_payment_id: ${event.paymentId}`
            );
        }

        // Validate payment amount and currency
        if (
            BigInt(event.amount) !== BigInt(payment.amount_minor) ||
            event.currency !== payment.currency
        ) {
            throw new Error("Payment amount or currency mismatch");
        }

        // Insert event. Unique event_id prevents duplicate processing.
        const webhookEvent = await WebhookEvent.create({
            event_id: event.id,
            payment_id: event.paymentId,
            event_type: event.type,
            payload: event,
            processing_status: "processed",
            received_at: new Date()
        }, { transaction });

        let processingStatus = "processed";

        if (event.type === "payment.succeeded") {

            // Never undo a refund.
            if (payment.status === "refunded") {
                processingStatus = "ignored";
            } else {
                await payment.update({
                    status: "succeeded"
                }, { transaction });

                const invoice = await Invoice.findByPk(payment.invoice_id, {
                    transaction
                });

                await invoice.update({
                    status: "paid"
                }, { transaction });

                const subscription = await Subscription.findByPk(
                    invoice.subscription_id,
                    { transaction }
                );

                await subscription.update({
                    status: "active"
                }, { transaction });
            }

        } else if (event.type === "payment.failed") {

            if (payment.status === "succeeded") {
                processingStatus = "anomaly";

            } else if (payment.status === "refunded") {
                processingStatus = "ignored";

            } else {
                await payment.update({
                    status: "failed"
                }, { transaction });

                const invoice = await Invoice.findByPk(payment.invoice_id, {
                    transaction
                });

                await invoice.update({
                    status: "failed"
                }, { transaction });
            }

        } else if (event.type === "payment.refunded") {

            // Refund is a terminal state, even if success arrives later.
            await payment.update({
                status: "refunded"
            }, { transaction });

            const invoice = await Invoice.findByPk(payment.invoice_id, {
                transaction
            });

            await invoice.update({
                status: "refunded"
            }, { transaction });

        } else {
            throw new Error("Unsupported event type");
        }

        await webhookEvent.update({
            processing_status: processingStatus
        }, { transaction });

        await transaction.commit();

        return {
            duplicate: false,
            processingStatus
        };

    } catch (error) {
        await transaction.rollback();

        // Another request may have inserted the same event.
        if (
            error instanceof UniqueConstraintError ||
            error.name === "SequelizeUniqueConstraintError"
        ) {
            return {
                duplicate: true,
                processingStatus: "ignored"
            };
        }

        throw error;
    }
};