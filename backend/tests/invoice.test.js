const request = require("supertest");
const app = require("../src/app");
const { sequelize } = require("../src/config/models");

describe("Invoice API", () => {
    afterAll(async () => {
        await sequelize.close();
    });

    test("should return invoices", async () => {
        const res = await request(app)
            .get("/api/invoices");

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
    });

    test("should reject invalid pagination", async () => {
        const res = await request(app)
            .get("/api/invoices?page=-1");

        expect(res.statusCode).toBe(400);
    });

    test("should reject invalid invoice status", async () => {
        const res = await request(app)
            .get("/api/invoices?status=unknown");

        expect(res.statusCode).toBe(400);
    });

    test("should reject invalid sorting", async () => {
        const res = await request(app)
            .get("/api/invoices?sortBy=invalid");

        expect(res.statusCode).toBe(400);
    });
});