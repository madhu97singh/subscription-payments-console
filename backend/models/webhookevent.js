"use strict";

module.exports = (sequelize, DataTypes) => {
    return sequelize.define("WebhookEvent", {
        event_id: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        payment_id: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        event_type: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        payload: {
            type: DataTypes.JSON,
            allowNull: false
        },
        processing_status: {
            type: DataTypes.ENUM("processed", "ignored", "anomaly"),
            defaultValue: "processed"
        },
        received_at: {
            type: DataTypes.DATE,
            allowNull: false
        }
    }, {
        tableName: "webhook_events",
        underscored: true
    });
};