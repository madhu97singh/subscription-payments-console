"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("plans", {
            id: {
                type: Sequelize.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },

            name: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true
            },

            price_minor: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false
            },

            currency: {
                type: Sequelize.STRING(3),
                allowNull: false,
                defaultValue: "INR"
            },

            commodities: {
                type: Sequelize.JSON,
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
        await queryInterface.dropTable("plans");
    }
};