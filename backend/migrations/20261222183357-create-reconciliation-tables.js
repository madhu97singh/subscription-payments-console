
"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {

        await queryInterface.createTable("reconciliation_runs", {
            id: {
                type: Sequelize.BIGINT.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            status: {
                type: Sequelize.STRING(30),
                allowNull: false,
                defaultValue: "processing"
            },
            total_records: {
                type: Sequelize.INTEGER.UNSIGNED,
                defaultValue: 0
            },
            total_mismatches: {
                type: Sequelize.INTEGER.UNSIGNED,
                defaultValue: 0
            },
            started_at: {
                type: Sequelize.DATE,
                allowNull: false
            },
            completed_at: Sequelize.DATE,
            created_at: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        await queryInterface.createTable("settlement_records", {
            id: {
                type: Sequelize.BIGINT.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            run_id: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "reconciliation_runs",
                    key: "id"
                },
                onDelete: "CASCADE"
            },
            payment_id: {
                type: Sequelize.STRING(150),
                allowNull: false
            },
            amount_minor: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false
            },
            currency: {
                type: Sequelize.STRING(10),
                allowNull: false
            },
            status: {
                type: Sequelize.STRING(30),
                allowNull: false
            },
            settled_on: {
                type: Sequelize.DATE,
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

        await queryInterface.addIndex(
            "settlement_records",
            ["run_id", "payment_id"],
            { unique: true, name: "unique_run_payment" }
        );

        await queryInterface.createTable("reconciliation_items", {
            id: {
                type: Sequelize.BIGINT.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            run_id: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false
            },
            payment_id: {
                type: Sequelize.STRING(150),
                allowNull: false
            },
            mismatch_type: {
                type: Sequelize.STRING(50),
                allowNull: false
            },
            our_status: Sequelize.STRING(30),
            gateway_status: Sequelize.STRING(30),
            our_amount: Sequelize.BIGINT.UNSIGNED,
            gateway_amount: Sequelize.BIGINT.UNSIGNED,
            resolution_status: {
                type: Sequelize.STRING(30),
                allowNull: false,
                defaultValue: "open"
            },
            resolution_note: Sequelize.TEXT,
            resolved_at: Sequelize.DATE,
            resolved_by: Sequelize.STRING(100),
            created_at: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        await queryInterface.addIndex(
            "reconciliation_items",
            ["run_id", "mismatch_type"]
        );

        await queryInterface.addIndex(
            "reconciliation_items",
            ["run_id", "payment_id", "mismatch_type"],
            { unique: true, name: "unique_reconciliation_mismatch" }
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable("reconciliation_items");
        await queryInterface.dropTable("settlement_records");
        await queryInterface.dropTable("reconciliation_runs");
    }
};
