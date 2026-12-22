
"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("audit_logs", {
            id: {
                type: Sequelize.BIGINT.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            actor_type: {
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: "system"
            },
            actor_id: {
                type: Sequelize.STRING(100),
                allowNull: true
            },
            action: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            entity_type: {
                type: Sequelize.STRING(50),
                allowNull: false
            },
            entity_id: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            before_data: {
                type: Sequelize.JSON,
                allowNull: true
            },
            after_data: {
                type: Sequelize.JSON,
                allowNull: true
            },
            metadata: {
                type: Sequelize.JSON,
                allowNull: true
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

        await queryInterface.addIndex("audit_logs", [
            "entity_type",
            "entity_id"
        ]);

        await queryInterface.addIndex("audit_logs", ["action"]);
    },

    async down(queryInterface) {
        await queryInterface.dropTable("audit_logs");
    }
};
