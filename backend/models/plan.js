"use strict";

module.exports = (sequelize, DataTypes) => {
    const Plan = sequelize.define("Plan", {
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        price_minor: {
            type: DataTypes.BIGINT.UNSIGNED,
            allowNull: false
        },
        currency: {
            type: DataTypes.STRING(3),
            allowNull: false,
            defaultValue: "INR"
        },
        commodities: {
            type: DataTypes.JSON,
            allowNull: false
        }
    }, {
        tableName: "plans",
        underscored: true
    });

    return Plan;
};