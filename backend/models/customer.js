"use strict";

module.exports = (sequelize, DataTypes) => {
    const Customer = sequelize.define("Customer", {
        name: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: true
        }
    }, {
        tableName: "customers",
        underscored: true
    });

    return Customer;
};