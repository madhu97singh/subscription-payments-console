const { verifySignature } = require("../utils/signature");
const webhookService = require("../services/webhookService");

exports.handleWebhook = async (req, res) => {
    try {
        const signature = req.headers["x-signature"];

        if (!verifySignature(req.rawBody, signature)) {
            return res.status(401).json({
                success: false,
                message: "Invalid webhook signature"
            });
        }

        const event = req.body;

        if (
            !event.id ||
            !event.paymentId ||
            !event.type ||
            !event.currency ||
            !["payment.succeeded", "payment.failed", "payment.refunded"].includes(event.type) ||
            !/^\d+$/.test(String(event.amount)) ||
            !event.occurredAt ||
            Number.isNaN(Date.parse(event.occurredAt))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook payload"
            });
        }

        const result = await webhookService.processWebhook(event);

        return res.status(200).json({
            success: true,
            message: result.duplicate
                ? "Duplicate event ignored"
                : "Webhook processed",
            data: result
        });

    } catch (error) {
        console.error("Webhook error:", error);

        return res.status(500).json({
            success: false,
            message: "Webhook processing failed"
        });
    }
};