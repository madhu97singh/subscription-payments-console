const { randomUUID } = require("crypto");

const {
    sequelize,
    Customer,
    Plan,
    Subscription,
    Invoice,
    Payment
} = require("../config/models");

exports.createSubscription = async (customerId, planId) => {
    const transaction = await sequelize.transaction();

    try {
        const customer = await Customer.findByPk(customerId, { transaction });
        const plan = await Plan.findByPk(planId, { transaction });

        if (!customer || !plan) {
            throw new Error("Customer or plan not found");
        }

        // Create subscription
        const subscription = await Subscription.create({
            customer_id: customer.id,
            plan_id: plan.id,
            status: "pending"
        }, { transaction });

        // Create invoice
        const invoice = await Invoice.create({
            subscription_id: subscription.id,
            invoice_number: `INV-${randomUUID()}`,
            amount_minor: plan.price_minor,
            currency: plan.currency,
            status: "pending"
        }, { transaction });

        // Create mock gateway payment
        const payment = await Payment.create({
            invoice_id: invoice.id,
            gateway_payment_id: `MOCK-${randomUUID()}`,
            amount_minor: plan.price_minor,
            currency: plan.currency,
            status: "pending"
        }, { transaction });

        await transaction.commit();

        return {
            subscription,
            invoice,
            payment
        };

    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};