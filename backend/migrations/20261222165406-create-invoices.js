"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("invoices", {
            id: {
                type: Sequelize.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            subscription_id: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: false,
                references: { model: "subscriptions", key: "id" },
                onDelete: "RESTRICT"
            },
            invoice_number: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true
            },
            amount_minor: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false
            },
            currency: {
                type: Sequelize.STRING(3),
                allowNull: false
            },
            status: {
                type: Sequelize.ENUM("pending", "paid", "failed", "refunded"),
                allowNull: false,
                defaultValue: "pending"
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("invoices");
    }
};