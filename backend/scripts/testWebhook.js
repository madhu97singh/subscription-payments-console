require("dotenv").config();

const crypto = require("crypto");
const axios = require("axios");

const event = {
    id: "evt_test_001",
    type: "payment.succeeded",
    paymentId: "YOUR_GATEWAY_PAYMENT_ID",
    amount: 49900,
    currency: "INR",
    occurredAt: new Date().toISOString()
};

const rawBody = JSON.stringify(event);

const signature = crypto
    .createHmac("sha256", process.env.MOCK_GATEWAY_SECRET)
    .update(rawBody)
    .digest("hex");

axios.post(
    "http://localhost:5000/api/webhooks",
    rawBody,
    {
        headers: {
            "Content-Type": "application/json",
            "X-Signature": signature
        }
    }
)
.then(response => console.log(response.data))
.catch(error => console.log(error.response?.data || error.message));