"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("payments", {
            id: {
                type: Sequelize.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            invoice_id: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: false,
                references: { model: "invoices", key: "id" },
                onDelete: "RESTRICT"
            },
            gateway_payment_id: {
                type: Sequelize.STRING(100),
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
                type: Sequelize.ENUM("pending", "succeeded", "failed", "refunded"),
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
        await queryInterface.dropTable("payments");
    }
};