const { Customer, Subscription } = require("../config/models");

exports.createCustomer = async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const customer = await Customer.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone
        });

        return res.status(201).json({
            success: true,
            message: "Customer created successfully",
            data: customer
        });

    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create customer"
        });
    }
};

exports.getCustomers = async (req, res) => {
    try {
        const customers = await Customer.findAll({
            // order: [["created_at", "DESC"]]
            where: {
                is_active: true
            }
        });

        return res.status(200).json({
            success: true,
            data: customers
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch customers"
        });
    }
};

exports.getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findByPk(req.params.id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: customer
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch customer"
        });
    }
};

exports.updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByPk(req.params.id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const { name, email, phone } = req.body;

        await customer.update({
            ...(name !== undefined && { name: name.trim() }),
            ...(email !== undefined && { email: email.trim().toLowerCase() }),
            ...(phone !== undefined && { phone })
        });

        return res.status(200).json({
            success: true,
            message: "Customer updated successfully",
            data: customer
        });

    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update customer"
        });
    }
};

exports.deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByPk(req.params.id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        if (!customer.is_active) {
            return res.status(400).json({
                success: false,
                message: "Customer is already inactive"
            });
        }

        await customer.update({
            is_active: false
        });

        return res.status(200).json({
            success: true,
            message: "Customer deactivated successfully"
        });

    } catch (error) {
        console.error("Deactivate Customer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to deactivate customer",
            error: error.message
        });
    }
};