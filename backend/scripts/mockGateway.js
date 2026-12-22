require("dotenv").config();

const crypto = require("crypto");
const axios = require("axios");

const {
    Payment
} = require("../src/config/models");

const WEBHOOK_URL = "http://localhost:5000/api/webhooks";

const sleep = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

// Generate HMAC signature
const generateSignature = (rawBody) => {
    return crypto
        .createHmac("sha256", process.env.MOCK_GATEWAY_SECRET)
        .update(rawBody)
        .digest("hex");
};

// Generate gateway event
const createEvent = (payment, type) => ({
    id: `evt_${crypto.randomUUID()}`,
    type,
    paymentId: payment.gateway_payment_id,
    amount: String(payment.amount_minor),
    currency: payment.currency,
    occurredAt: new Date().toISOString()
});

// Send event to webhook
const sendEvent = async (event) => {
    const rawBody = JSON.stringify(event);

    const signature = generateSignature(rawBody);

    try {
        const response = await axios.post(
            WEBHOOK_URL,
            rawBody,
            {
                headers: {
                    "Content-Type": "application/json",
                    "X-Signature": signature
                }
            }
        );

        console.log(`Event ${event.type}:`, response.data);

    } catch (error) {
        console.error(
            "Gateway request failed:",
            error.response?.data || error.message
        );
    }
};

// Main simulator
const runSimulator = async () => {
    const paymentId = process.argv[2];
    const scenario = process.argv[3] || "success";

    if (!paymentId) {
        console.log(
            "Usage: node scripts/mockGateway.js <paymentId> <scenario>"
        );
        process.exitCode = 1;
        return;
    }

    try {
        const payment = await Payment.findOne({
            where: {
                gateway_payment_id: paymentId
            }
        });

        if (!payment) {
            throw new Error("Payment not found");
        }

        console.log("Mock Gateway Started");
        console.log("Payment:", paymentId);
        console.log("Scenario:", scenario);

        switch (scenario) {

            case "success": {
                await sendEvent(
                    createEvent(payment, "payment.succeeded")
                );
                break;
            }

            case "failed": {
                await sendEvent(
                    createEvent(payment, "payment.failed")
                );
                break;
            }

            case "refunded": {
                await sendEvent(
                    createEvent(payment, "payment.refunded")
                );
                break;
            }

            case "duplicate": {
                const event = createEvent(
                    payment,
                    "payment.succeeded"
                );

                console.log("Sending same event twice...");

                await sendEvent(event);
                await sendEvent(event);

                break;
            }

            case "out-of-order": {
                console.log("Sending refund before success...");

                await sendEvent(
                    createEvent(payment, "payment.refunded")
                );

                await sendEvent(
                    createEvent(payment, "payment.succeeded")
                );

                break;
            }

            case "delayed": {
                console.log("Waiting 10 seconds...");

                await sleep(10000);

                await sendEvent(
                    createEvent(payment, "payment.succeeded")
                );

                break;
            }

            case "skip": {
                const event = createEvent(
                    payment,
                    "payment.succeeded"
                );

                console.log("Event generated but intentionally skipped:");
                console.log(event);

                break;
            }

            default:
                throw new Error("Invalid simulator scenario");
        }

        console.log("Simulation completed");

    } catch (error) {
        console.error("Simulator error:", error.message);
        process.exitCode = 1;
    } finally {
        await require("../src/config/database").close();
    }
};

runSimulator();