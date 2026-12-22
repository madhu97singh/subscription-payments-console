"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("subscriptions", {
            id: {
                type: Sequelize.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            customer_id: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: false,
                references: { model: "customers", key: "id" },
                onDelete: "RESTRICT"
            },
            plan_id: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: false,
                references: { model: "plans", key: "id" },
                onDelete: "RESTRICT"
            },
            status: {
                type: Sequelize.ENUM("pending", "active", "cancelled"),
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
        await queryInterface.dropTable("subscriptions");
    }
};