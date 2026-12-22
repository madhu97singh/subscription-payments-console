const sequelize = require("./database");

const Plan = require("../../models/plan")(sequelize, require("sequelize").DataTypes);

const Customer = require("../../models/customer")(
    sequelize,
    require("sequelize").DataTypes
);

module.exports = {
    sequelize,
    Plan,
    Customer
};