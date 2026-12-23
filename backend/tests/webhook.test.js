
const {
    sequelize,
    Plan,
    Customer,
    Subscription,
    Invoice,
    Payment,
    WebhookEvent,
    AuditLog
} = require("../src/config/models");

const { Op } = require("sequelize");
const { processWebhook } = require("../src/services/webhookService");

describe("Webhook integration tests", () => {
    let fixture;

    beforeAll(async () => {
        if (
            !process.env.DB_NAME_TEST ||
            process.env.DB_NAME !== process.env.DB_NAME_TEST
        ) {
            throw new Error("Tests must run against the dedicated test database.");
        }

        await sequelize.authenticate();
    });

    afterAll(async () => {
        await sequelize.close();
    });

    beforeEach(async () => {
        const suffix = `${Date.now()}-${Math.random()}`;

        const customer = await Customer.create({
            name: "Webhook Test Customer",
            email: `webhook-${suffix}@example.com`
        });

        const plan = await Plan.create({
            name: `Webhook Test Plan ${suffix}`,
            price_minor: 10000,
            currency: "INR",
            commodities: ["gold", "silver"]
        });

        const subscription = await Subscription.create({
            customer_id: customer.id,
            plan_id: plan.id,
            status: "pending"
        });

        const invoice = await Invoice.create({
            subscription_id: subscription.id,
            invoice_number: `TEST-${suffix}`,
            amount_minor: 10000,
            currency: "INR",
            status: "pending"
        });

        const payment = await Payment.create({
            invoice_id: invoice.id,
            gateway_payment_id: `gateway-${suffix}`,
            amount_minor: 10000,
            currency: "INR",
            status: "pending"
        });

        fixture = {
            customer,
            plan,
            subscription,
            invoice,
            payment,
            eventIds: []
        };
    });

    afterEach(async () => {
        if (!fixture) return;

        const entityIds = [
            String(fixture.payment.id),
            String(fixture.invoice.id),
            String(fixture.subscription.id),
            ...fixture.eventIds
        ];

        await AuditLog.destroy({
            where: { entity_id: { [Op.in]: entityIds } }
        });

        await WebhookEvent.destroy({
            where: { payment_id: fixture.payment.gateway_payment_id }
        });

        await Payment.destroy({
            where: { id: fixture.payment.id }
        });

        await Invoice.destroy({
            where: { id: fixture.invoice.id }
        });

        await Subscription.destroy({
            where: { id: fixture.subscription.id }
        });

        await Customer.destroy({
            where: { id: fixture.customer.id }
        });

        await Plan.destroy({
            where: { id: fixture.plan.id }
        });

        fixture = null;
    });

    const makeEvent = (id, type) => ({
        id,
        paymentId: fixture.payment.gateway_payment_id,
        type,
        amount: "10000",
        currency: "INR"
    });

    test("processes duplicate webhook only once", async () => {
        const eventId = `event-duplicate-${Date.now()}`;
        fixture.eventIds.push(eventId);

        const event = makeEvent(eventId, "payment.succeeded");

        const firstResult = await processWebhook(event);
        const secondResult = await processWebhook(event);

        expect(firstResult.duplicate).toBe(false);
        expect(secondResult.duplicate).toBe(true);

        await fixture.payment.reload();
        await fixture.invoice.reload();
        await fixture.subscription.reload();

        expect(fixture.payment.status).toBe("succeeded");
        expect(fixture.invoice.status).toBe("paid");
        expect(fixture.subscription.status).toBe("active");

        const eventCount = await WebhookEvent.count({
            where: { event_id: eventId }
        });

        expect(eventCount).toBe(1);
    });

    test("refund received before success keeps payment refunded", async () => {
        const refundId = `event-refund-${Date.now()}`;
        const successId = `event-success-${Date.now()}`;

        fixture.eventIds.push(refundId, successId);

        const refundResult = await processWebhook(
            makeEvent(refundId, "payment.refunded")
        );

        const successResult = await processWebhook(
            makeEvent(successId, "payment.succeeded")
        );

        expect(refundResult.processingStatus).toBe("processed");
        expect(successResult.processingStatus).toBe("ignored");

        await fixture.payment.reload();
        await fixture.invoice.reload();

        expect(fixture.payment.status).toBe("refunded");
        expect(fixture.invoice.status).toBe("refunded");

        const successEvent = await WebhookEvent.findOne({
            where: { event_id: successId }
        });

        expect(successEvent.processing_status).toBe("ignored");
    });

    test("handles concurrent duplicate webhook deliveries", async () => {
        const eventId = `event-concurrent-${Date.now()}`;
        fixture.eventIds.push(eventId);

        const event = makeEvent(eventId, "payment.succeeded");

        const results = await Promise.all([
            processWebhook(event),
            processWebhook(event)
        ]);

        expect(results.filter(result => !result.duplicate)).toHaveLength(1);
        expect(results.filter(result => result.duplicate)).toHaveLength(1);

        await fixture.payment.reload();
        await fixture.invoice.reload();
        await fixture.subscription.reload();

        expect(fixture.payment.status).toBe("succeeded");
        expect(fixture.invoice.status).toBe("paid");
        expect(fixture.subscription.status).toBe("active");

        const eventCount = await WebhookEvent.count({
            where: { event_id: eventId }
        });

        expect(eventCount).toBe(1);
    });
});
