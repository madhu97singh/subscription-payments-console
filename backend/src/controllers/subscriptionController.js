const subscriptionService = require("../services/subscriptionService");

exports.createSubscription = async (req, res) => {
    try {
        const { customer_id, plan_id } = req.body;

        if (!customer_id || !plan_id) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and Plan ID are required"
            });
        }

        const result = await subscriptionService.createSubscription(
            customer_id,
            plan_id
        );

        return res.status(201).json({
            success: true,
            message: "Subscription created successfully",
            data: result
        });

    } catch (error) {
        console.error(error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};