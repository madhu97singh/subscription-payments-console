"use strict";

module.exports = (sequelize, DataTypes) => {
    return sequelize.define("Invoice", {
        subscription_id: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false
        },
        invoice_number: {
            type: DataTypes.STRING(50),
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
            type: DataTypes.ENUM("pending", "paid", "failed", "refunded"),
            defaultValue: "pending"
        }
    }, {
        tableName: "invoices",
        underscored: true
    });
};