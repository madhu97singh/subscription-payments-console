
const { sequelize } = require("../config/models");
const { QueryTypes } = require("sequelize");

exports.getCustomerCommodities = async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!customerId || !/^\d+$/.test(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Valid customer ID is required"
            });
        }

        // Find the customer's latest invoice and its plan.
        const result = await sequelize.query(`
            SELECT
                i.id AS invoice_id,
                i.status AS invoice_status,
                s.id AS subscription_id,
                p.name AS plan_name,
                p.commodities
            FROM subscriptions s
            INNER JOIN invoices i
                ON i.subscription_id = s.id
            INNER JOIN plans p
                ON p.id = s.plan_id
            WHERE s.customer_id = :customerId
            ORDER BY i.created_at DESC, i.id DESC
            LIMIT 1
        `, {
            replacements: { customerId },
            type: QueryTypes.SELECT
        });

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                access: false,
                message: "No subscription or invoice found"
            });
        }

        const latestInvoice = result[0];

        // Access is allowed only for a paid invoice.
        if (latestInvoice.invoice_status !== "paid") {
            return res.status(403).json({
                success: false,
                access: false,
                message: "Commodity access is not available",
                invoiceStatus: latestInvoice.invoice_status,
                commodities: []
            });
        }

        let commodities = latestInvoice.commodities;

        if (typeof commodities === "string") {
            try {
                commodities = JSON.parse(commodities);
            } catch {
                commodities = [];
            }
        }

        if (!Array.isArray(commodities)) {
            commodities = [];
        }

        return res.status(200).json({
            success: true,
            access: true,
            message: "Commodity access granted",
            data: {
                customerId: Number(customerId),
                subscriptionId: latestInvoice.subscription_id,
                invoiceId: latestInvoice.invoice_id,
                planName: latestInvoice.plan_name,
                commodities: commodities || []
            }
        });

    } catch (error) {
        console.error("Commodity access error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch commodity access"
        });
    }
};
