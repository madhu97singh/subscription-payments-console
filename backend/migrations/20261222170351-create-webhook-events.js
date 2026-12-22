"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("webhook_events", {
            id: {
                type: Sequelize.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            event_id: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true
            },
            payment_id: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            event_type: {
                type: Sequelize.STRING(50),
                allowNull: false
            },
            payload: {
                type: Sequelize.JSON,
                allowNull: false
            },
            processing_status: {
                type: Sequelize.ENUM("processed", "ignored", "anomaly"),
                allowNull: false,
                defaultValue: "processed"
            },
            received_at: {
                type: Sequelize.DATE,
                allowNull: false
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
        await queryInterface.dropTable("webhook_events");
    }
};