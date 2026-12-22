
const express = require("express");
const multer = require("multer");

const router = express.Router();

const upload = multer({
    dest: "uploads/reconciliation/",
    limits: {
        fileSize: 50 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (!file.originalname.toLowerCase().endsWith(".csv")) {
            return cb(new Error("Only CSV files are allowed"));
        }

        cb(null, true);
    }
});

const controller = require(
    "../controllers/reconciliationController"
);

router.post(
    "/upload",
    upload.single("file"),
    controller.uploadSettlement
);

router.get(
    "/mismatches",
    controller.getMismatches
);

router.patch(
    "/mismatches/:id/resolve",
    controller.resolveMismatch
);

module.exports = router;
