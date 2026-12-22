const { DataTypes } = require("sequelize");
const sequelize = require("./database");

const Plan = require("../../models/plan")(sequelize, DataTypes);
const Customer = require("../../models/customer")(sequelize, DataTypes);
const Subscription = require("../../models/subscription")(sequelize, DataTypes);
const Invoice = require("../../models/invoice")(sequelize, DataTypes);
const Payment = require("../../models/payment")(sequelize, DataTypes);

// Relationships
Customer.hasMany(Subscription, { foreignKey: "customer_id" });
Subscription.belongsTo(Customer, { foreignKey: "customer_id" });

Plan.hasMany(Subscription, { foreignKey: "plan_id" });
Subscription.belongsTo(Plan, { foreignKey: "plan_id" });

Subscription.hasMany(Invoice, { foreignKey: "subscription_id" });
Invoice.belongsTo(Subscription, { foreignKey: "subscription_id" });

Invoice.hasMany(Payment, { foreignKey: "invoice_id" });
Payment.belongsTo(Invoice, { foreignKey: "invoice_id" });

const WebhookEvent = require("../../models/webhookevent")(
    sequelize,
    DataTypes
);

const AuditLog = require("../../models/auditlog")(
    sequelize,
    DataTypes
);

module.exports = {
    sequelize,
    Plan,
    Customer,
    Subscription,
    Invoice,
    Payment,
    WebhookEvent,
    AuditLog
};