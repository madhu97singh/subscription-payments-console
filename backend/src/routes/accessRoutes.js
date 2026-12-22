
const express = require("express");
const router = express.Router();

const accessController = require(
    "../controllers/accessController"
);

router.get(
    "/:customerId/commodities",
    accessController.getCustomerCommodities
);

module.exports = router;
