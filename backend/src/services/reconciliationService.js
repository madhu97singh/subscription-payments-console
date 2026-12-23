
const { sequelize } = require("../config/models");
const { QueryTypes } = require("sequelize");

const BATCH_SIZE = 1000;

exports.runReconciliation = async (rows) => {
    const transaction = await sequelize.transaction();

    try {
        const now = new Date();

        const [result, metadata] = await sequelize.query(`
            INSERT INTO reconciliation_runs
            (status, total_records, total_mismatches,
            started_at, created_at, updated_at)
            VALUES ('processing', 0, 0, ?, ?, ?)
        `, {
            replacements: [now, now, now],
            type: QueryTypes.INSERT,
            transaction
        });

        console.log("INSERT RESULT:", result);
        console.log("INSERT METADATA:", metadata);

        const runId = result || metadata?.insertId;

        if (!runId) {
            throw new Error("Failed to generate reconciliation run ID");
        }

        console.log("Created reconciliation Run ID:", runId);

        // Bulk insert records in batches.
        for (let i = 0; i < rows.length; i += BATCH_SIZE) {
            const batch = rows.slice(i, i + BATCH_SIZE);

            const values = batch.map(row => ({
                run_id: runId,
                payment_id: String(row.paymentId),
                amount_minor: String(row.amount),
                currency: String(row.currency).toUpperCase(),
                status: String(row.status).toLowerCase(),
                settled_on: row.settledOn
                    ? new Date(row.settledOn)
                    : null,
                created_at: now,
                updated_at: now
            }));

            await sequelize.getQueryInterface().bulkInsert(
                "settlement_records",
                values,
                { transaction }
            );
        }

        // Report records missing in our database.
        await sequelize.query(`
            INSERT INTO reconciliation_items
            (run_id, payment_id, mismatch_type,
             gateway_status, gateway_amount,
             created_at, updated_at)
            SELECT
                s.run_id,
                s.payment_id,
                'missing_on_our_side',
                s.status,
                s.amount_minor,
                NOW(), NOW()
            FROM settlement_records s
            LEFT JOIN payments p
                ON p.gateway_payment_id = s.payment_id
            WHERE s.run_id = :runId
              AND p.id IS NULL
        `, {
            replacements: { runId },
            transaction
        });

        // Our payment records missing in gateway report.
        await sequelize.query(`
            INSERT INTO reconciliation_items
            (run_id, payment_id, mismatch_type,
             our_status, our_amount,
             created_at, updated_at)
            SELECT
                :runId,
                p.gateway_payment_id,
                'missing_on_theirs',
                p.status,
                p.amount_minor,
                NOW(), NOW()
            FROM payments p
            LEFT JOIN settlement_records s
                ON s.payment_id = p.gateway_payment_id
                AND s.run_id = :runId
            WHERE s.id IS NULL
        `, {
            replacements: { runId },
            transaction
        });

        // Payment status mismatch.
        await sequelize.query(`
            INSERT INTO reconciliation_items
            (run_id, payment_id, mismatch_type,
             our_status, gateway_status,
             our_amount, gateway_amount,
             created_at, updated_at)
            SELECT
                :runId,
                p.gateway_payment_id,
                'status_mismatch',
                p.status,
                s.status,
                p.amount_minor,
                s.amount_minor,
                NOW(), NOW()
            FROM payments p
            INNER JOIN settlement_records s
                ON s.payment_id = p.gateway_payment_id
            WHERE s.run_id = :runId
              AND LOWER(p.status) <> LOWER(s.status)
        `, {
            replacements: { runId },
            transaction
        });

        // Payment amount mismatch.
        await sequelize.query(`
            INSERT INTO reconciliation_items
            (run_id, payment_id, mismatch_type,
             our_status, gateway_status,
             our_amount, gateway_amount,
             created_at, updated_at)
            SELECT
                :runId,
                p.gateway_payment_id,
                'amount_mismatch',
                p.status,
                s.status,
                p.amount_minor,
                s.amount_minor,
                NOW(), NOW()
            FROM payments p
            INNER JOIN settlement_records s
                ON s.payment_id = p.gateway_payment_id
            WHERE s.run_id = :runId
              AND (
                p.amount_minor <> s.amount_minor
                OR UPPER(p.currency) <> UPPER(s.currency)
              )
        `, {
            replacements: { runId },
            transaction
        });

        const [summary] = await sequelize.query(`
            SELECT
                COUNT(*) AS total_mismatches
            FROM reconciliation_items
            WHERE run_id = :runId
        `, {
            replacements: { runId },
            type: QueryTypes.SELECT,
            transaction
        });

        await sequelize.query(`
            UPDATE reconciliation_runs
            SET status = 'completed',
                total_records = :totalRecords,
                total_mismatches = :totalMismatches,
                completed_at = NOW(),
                updated_at = NOW()
            WHERE id = :runId
        `, {
            replacements: {
                runId,
                totalRecords: rows.length,
                totalMismatches: summary.total_mismatches
            },
            transaction
        });

        await transaction.commit();

        return {
            runId,
            totalRecords: rows.length,
            totalMismatches: summary.total_mismatches
        };

    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};
