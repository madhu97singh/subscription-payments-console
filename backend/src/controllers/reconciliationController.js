
const fs = require("fs");
const csv = require("csv-parser");

const { sequelize } = require("../config/models");
const reconciliationService = require(
    "../services/reconciliationService"
);

exports.uploadSettlement = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Settlement CSV file is required"
            });
        }

        const rows = [];

        await new Promise((resolve, reject) => {
            fs.createReadStream(req.file.path)
                .pipe(csv())
                .on("data", (row) => {
                    rows.push({
                        paymentId: row.paymentId,
                        amount: row.amount,
                        currency: row.currency,
                        status: row.status,
                        settledOn: row.settledOn
                    });
                })
                .on("end", resolve)
                .on("error", reject);
        });

        const requiredColumns = [
            "paymentId",
            "amount",
            "currency",
            "status"
        ];

        const paymentIds = new Set();

        for (const row of rows) {
            const id = String(row.paymentId || "").trim();

            if (
                !id ||
                !/^\d+$/.test(String(row.amount)) ||
                !row.currency ||
                !["succeeded", "failed", "refunded", "pending"]
                    .includes(String(row.status).toLowerCase()) ||
                (row.settledOn && isNaN(Date.parse(row.settledOn)))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid settlement record",
                    paymentId: id
                });
            }

            if (paymentIds.has(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate payment ID in CSV",
                    paymentId: id
                });
            }

            paymentIds.add(id);
        }

        const missingColumns = requiredColumns.filter(
            column => !Object.keys(rows[0] || {}).includes(column)
        );

        if (rows.length === 0 || missingColumns.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid or empty settlement CSV",
                missingColumns
            });
        }

        for (const row of rows) {
            if (
                !row.paymentId ||
                !/^\d+$/.test(String(row.amount)) ||
                !row.currency ||
                !["succeeded", "failed", "refunded", "pending"]
                    .includes(String(row.status).toLowerCase())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid settlement record",
                    paymentId: row.paymentId
                });
            }
        }

        const result =
            await reconciliationService.runReconciliation(rows);

        return res.status(201).json({
            success: true,
            message: "Reconciliation completed",
            data: result
        });

    } catch (error) {
        console.error("Reconciliation error:", error);

        return res.status(500).json({
            success: false,
            message: "Reconciliation failed"
        });

    } finally {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
    }
};

// List mismatches with optional type filter
exports.getMismatches = async (req, res) => {
    try {
        const { runId, type } = req.query;

        if (!runId) {
            return res.status(400).json({
                success: false,
                message: "runId is required"
            });
        }

        const allowedTypes = [
            "missing_on_our_side",
            "missing_on_theirs",
            "status_mismatch",
            "amount_mismatch"
        ];

        if (type && !allowedTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid mismatch type"
            });
        }

        const replacements = { runId };

        let filter = "";

        if (type) {
            filter = "AND mismatch_type = :type";
            replacements.type = type;
        }

        const items = await sequelize.query(`
            SELECT *
            FROM reconciliation_items
            WHERE run_id = :runId
            ${filter}
            ORDER BY id DESC
        `, {
            replacements,
            type: require("sequelize").QueryTypes.SELECT
        });

        return res.json({
            success: true,
            count: items.length,
            data: items
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch mismatches"
        });
    }
};

// Resolve a mismatch with an admin note
exports.resolveMismatch = async (req, res) => {
    try {
        const { note, resolvedBy } = req.body;

        if (!note || !note.trim()) {
            return res.status(400).json({
                success: false,
                message: "Resolution note is required"
            });
        }

        const [updated] = await sequelize.query(`
            UPDATE reconciliation_items
            SET resolution_status = 'resolved',
                resolution_note = :note,
                resolved_by = :resolvedBy,
                resolved_at = NOW(),
                updated_at = NOW()
            WHERE id = :id
              AND resolution_status = 'open'
        `, {
            replacements: {
                id: req.params.id,
                note: note.trim(),
                resolvedBy: resolvedBy || "admin"
            }
        });

        if (updated.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Mismatch not found or already resolved"
            });
        }

        return res.json({
            success: true,
            message: "Mismatch resolved successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to resolve mismatch"
        });
    }
};

