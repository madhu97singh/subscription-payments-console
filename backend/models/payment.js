"use strict";

module.exports = (sequelize, DataTypes) => {
    return sequelize.define("Payment", {
        invoice_id: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false
        },
        gateway_payment_id: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        amount_minor: {
            type: DataTypes.BIGINT.UNSIGNED,
            allowNull: false
        },
        currency: {
            type: DataTypes.STRING(3),
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM("pending", "succeeded", "failed", "refunded"),
            defaultValue: "pending"
        }
    }, {
        tableName: "payments",
        underscored: true
    });
};