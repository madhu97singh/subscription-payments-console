"use strict";

module.exports = {
    async up(queryInterface) {
        await queryInterface.bulkInsert("plans", [
            {
                name: "Steel Pack",
                price_minor: 49900,
                currency: "INR",
                commodities: JSON.stringify(["Steel"]),
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                name: "Coal Pack",
                price_minor: 69900,
                currency: "INR",
                commodities: JSON.stringify(["Coal"]),
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                name: "All Access",
                price_minor: 149900,
                currency: "INR",
                commodities: JSON.stringify(["Steel", "Coal", "Iron Ore"]),
                created_at: new Date(),
                updated_at: new Date()
            }
        ]);
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete("plans", null, {});
    }
};