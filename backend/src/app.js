const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

// Routes
const customerRoutes = require("./routes/customerRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const reconciliationRoutes = require("./routes/reconciliationRoutes");
const accessRoutes = require("./routes/accessRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const planRoutes = require("./routes/planRoutes");

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = Buffer.from(buf);
    }
}));
app.use(morgan("dev"));
app.use("/api/customers", customerRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/reconciliation", reconciliationRoutes);
app.use("/api/access", accessRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/plans", planRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Subscription Console API is running"
    });
});

module.exports = app;