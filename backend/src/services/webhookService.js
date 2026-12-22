
const { UniqueConstraintError } = require("sequelize");

const {
    sequelize,
    Payment,
    Invoice,
    Subscription,
    WebhookEvent,
    AuditLog
} = require("../config/models");

// Common audit helper
const createAudit = async (data, transaction = null) => {
    return AuditLog.create({
        actor_type: "system",
        actor_id: null,
        ...data
    }, transaction ? { transaction } : {});
};

// Update status and log only actual changes
const updateWithAudit = async (
    instance,
    entityType,
    action,
    newStatus,
    transaction,
    metadata = {}
) => {
    const oldStatus = instance.status;

    if (oldStatus === newStatus) {
        return false;
    }

    await instance.update({
        status: newStatus
    }, { transaction });

    await createAudit({
        action,
        entity_type: entityType,
        entity_id: String(instance.id),
        before_data: { status: oldStatus },
        after_data: { status: newStatus },
        metadata
    }, transaction);

    return true;
};

exports.processWebhook = async (event) => {
    const transaction = await sequelize.transaction();

    try {
        const payment = await Payment.findOne({
            where: {
                gateway_payment_id: event.paymentId
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!payment) {
            throw new Error(
                `Payment not found: ${event.paymentId}`
            );
        }

        if (
            BigInt(event.amount) !== BigInt(payment.amount_minor) ||
            event.currency !== payment.currency
        ) {
            throw new Error("Payment amount or currency mismatch");
        }

        const invoice = await Invoice.findByPk(
            payment.invoice_id,
            { transaction }
        );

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

            if (payment.status === "refunded") {
                processingStatus = "ignored";

            } else {
                await updateWithAudit(
                    payment, "payment", "payment.succeeded",
                    "succeeded", transaction, { eventId: event.id }
                );

                await updateWithAudit(
                    invoice, "invoice", "invoice.paid",
                    "paid", transaction, { eventId: event.id }
                );

                const subscription = await Subscription.findByPk(
                    invoice.subscription_id,
                    { transaction }
                );

                await updateWithAudit(
                    subscription, "subscription",
                    "subscription.activated",
                    "active", transaction, { eventId: event.id }
                );
            }

        } else if (event.type === "payment.failed") {

            if (payment.status === "succeeded") {
                processingStatus = "anomaly";

            } else if (payment.status === "refunded") {
                processingStatus = "ignored";

            } else {
                await updateWithAudit(
                    payment, "payment", "payment.failed",
                    "failed", transaction, { eventId: event.id }
                );

                await updateWithAudit(
                    invoice, "invoice", "invoice.failed",
                    "failed", transaction, { eventId: event.id }
                );
            }

        } else if (event.type === "payment.refunded") {

            await updateWithAudit(
                payment, "payment", "payment.refunded",
                "refunded", transaction, { eventId: event.id }
            );

            await updateWithAudit(
                invoice, "invoice", "invoice.refunded",
                "refunded", transaction, { eventId: event.id }
            );

        } else {
            throw new Error("Unsupported event type");
        }

        await webhookEvent.update({
            processing_status: processingStatus
        }, { transaction });

        // Log ignored and anomalous events
        if (["ignored", "anomaly"].includes(processingStatus)) {
            await createAudit({
                action: `webhook.${processingStatus}`,
                entity_type: "webhook_event",
                entity_id: event.id,
                metadata: {
                    eventType: event.type,
                    paymentId: event.paymentId
                }
            }, transaction);
        }

        await transaction.commit();

        return {
            duplicate: false,
            processingStatus
        };

    } catch (error) {
        await transaction.rollback();

        // Duplicate webhook: record it outside the rolled-back transaction
        if (
            error instanceof UniqueConstraintError ||
            error.name === "SequelizeUniqueConstraintError"
        ) {
            await createAudit({
                action: "webhook.duplicate",
                entity_type: "webhook_event",
                entity_id: String(event.id),
                metadata: {
                    paymentId: event.paymentId,
                    eventType: event.type
                }
            });

            return {
                duplicate: true,
                processingStatus: "ignored"
            };
        }

        throw error;
    }
};
