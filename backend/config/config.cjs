require("dotenv").config();

const common = {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    dialect: "mysql",
    logging: false
};

module.exports = {
    development: {
        ...common,
        database: process.env.DB_NAME
    },

    test: {
        ...common,
        database: process.env.DB_NAME_TEST
    }
};