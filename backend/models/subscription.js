"use strict";

module.exports = (sequelize, DataTypes) => {
    return sequelize.define("Subscription", {
        customer_id: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false
        },
        plan_id: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM("pending", "active", "cancelled"),
            defaultValue: "pending"
        }
    }, {
        tableName: "subscriptions",
        underscored: true
    });
};