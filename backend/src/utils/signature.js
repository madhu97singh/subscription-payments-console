const crypto = require("crypto");

exports.verifySignature = (rawBody, signature) => {
    if (!rawBody || !signature) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac("sha256", process.env.MOCK_GATEWAY_SECRET)
        .update(rawBody)
        .digest("hex");

    if (!/^[a-f0-9]{64}$/i.test(signature)) {
        return false;
    }

    const received = Buffer.from(signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    return crypto.timingSafeEqual(received, expected);
};

exports.generateSignature = (payload) => {
    return crypto
        .createHmac("sha256", process.env.MOCK_GATEWAY_SECRET)
        .update(JSON.stringify(payload))
        .digest("hex");
};