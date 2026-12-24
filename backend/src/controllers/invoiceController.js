const { QueryTypes, Op } = require("sequelize");

const {
  sequelize,
  Payment,
  WebhookEvent,
  AuditLog
} = require("../config/models");

exports.getInvoices = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            customerId,
            startDate,
            endDate,
            sortBy = "created_at",
            order = "DESC"
        } = req.query;

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit. Maximum limit is 100."
            });
        }

        // Validate status
        const allowedStatuses = [
            "pending",
            "paid",
            "failed",
            "refunded"
        ];

        if (status && !allowedStatuses.includes(status.toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice status"
            });
        }

        // Validate customer ID
        if (
            customerId &&
            (!/^\d+$/.test(customerId) || Number(customerId) < 1)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        // Validate date range
        const isValidDate = (value) =>
            /^\d{4}-\d{2}-\d{2}$/.test(value) &&
            !Number.isNaN(Date.parse(value)) &&
            new Date(value).toISOString().slice(0, 10) === value;

        if (
            (startDate && !isValidDate(startDate)) ||
            (endDate && !isValidDate(endDate))
        ) {
            return res.status(400).json({
                success: false,
                message: "Dates must use YYYY-MM-DD format"
            });
        }

        if (startDate && endDate && startDate > endDate) {
            return res.status(400).json({
                success: false,
                message: "startDate cannot be after endDate"
            });
        }

        // Whitelist sorting columns to prevent SQL injection
        const allowedSortColumns = {
            created_at: "i.created_at",
            id: "i.id",
            status: "i.status"
        };

        if (!allowedSortColumns[sortBy]) {
            return res.status(400).json({
                success: false,
                message: "Invalid sortBy value"
            });
        }

        const sortDirection = order.toUpperCase();

        if (!["ASC", "DESC"].includes(sortDirection)) {
            return res.status(400).json({
                success: false,
                message: "Order must be ASC or DESC"
            });
        }

        const offset = (pageNumber - 1) * limitNumber;

        let conditions = [];
        const replacements = {};

        if (status) {
            conditions.push("i.status = :status");
            replacements.status = status.toLowerCase();
        }

        if (customerId) {
            conditions.push("s.customer_id = :customerId");
            replacements.customerId = customerId;
        }

        if (startDate) {
            conditions.push("i.created_at >= :startDate");
            replacements.startDate = startDate;
        }

        if (endDate) {
            conditions.push(
                "i.created_at < DATE_ADD(:endDate, INTERVAL 1 DAY)"
            );
            replacements.endDate = endDate;
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        // Fetch paginated invoices
        const invoices = await sequelize.query(`
            SELECT
                i.*,
                s.customer_id,
                s.plan_id,
                p.name AS plan_name
            FROM invoices i
            INNER JOIN subscriptions s
                ON s.id = i.subscription_id
            INNER JOIN plans p
                ON p.id = s.plan_id
            ${whereClause}
            ORDER BY ${allowedSortColumns[sortBy]} ${sortDirection},
                     i.id DESC
            LIMIT :limit OFFSET :offset
        `, {
            replacements: {
                ...replacements,
                limit: limitNumber,
                offset
            },
            type: QueryTypes.SELECT
        });

        // Total matching records for pagination
        const countResult = await sequelize.query(`
            SELECT COUNT(*) AS total
            FROM invoices i
            INNER JOIN subscriptions s
                ON s.id = i.subscription_id
            ${whereClause}
        `, {
            replacements,
            type: QueryTypes.SELECT
        });

        const total = Number(countResult[0].total);

        return res.status(200).json({
            success: true,
            data: invoices,
            pagination: {
                currentPage: pageNumber,
                limit: limitNumber,
                totalRecords: total,
                totalPages: Math.ceil(total / limitNumber),
                hasNextPage: pageNumber * limitNumber < total,
                hasPreviousPage: pageNumber > 1
            }
        });

    } catch (error) {
        console.error("Invoice listing error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch invoices"
        });
    }
};


exports.getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const [invoices] = await sequelize.query(`
      SELECT
        i.*,
        s.customer_id,
        s.plan_id,
        p.name AS plan_name,
        pay.id AS payment_id,
        pay.gateway_payment_id,
        pay.status AS payment_status
      FROM invoices i
      INNER JOIN subscriptions s
        ON s.id = i.subscription_id
      INNER JOIN plans p
        ON p.id = s.plan_id
      LEFT JOIN payments pay
        ON pay.invoice_id = i.id
      WHERE i.id = :id
      LIMIT 1
    `, {
      replacements: { id }
    });

    if (!invoices.length) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found"
      });
    }

    const invoice = invoices[0];

    const auditLogs = await AuditLog.findAll({
      where: {
        [Op.or]: [
          {
            entity_type: "payment",
            entity_id: String(invoice.payment_id)
          },
          {
            entity_type: "invoice",
            entity_id: String(invoice.id)
          },
          {
            entity_type: "subscription",
            entity_id: String(invoice.subscription_id)
          }
        ]
      },
      order: [["createdAt", "ASC"]]
    });

    let webhookEvents = [];

    if (invoice.gateway_payment_id) {
      webhookEvents = await WebhookEvent.findAll({
        where: {
          payment_id: invoice.gateway_payment_id
        },
        order: [["received_at", "ASC"]]
      });
    }

    const auditTimeline = auditLogs.map((log) => ({
      event_type: log.action,
      description: `${log.entity_type} status changed from ${
        log.before_data?.status || "unknown"
      } to ${log.after_data?.status || "unknown"}`,
      created_at: log.createdAt,
      source: "audit"
    }));

    const webhookTimeline = webhookEvents.map((event) => ({
      event_type: event.event_type,
      description: `Gateway event ${event.event_type} - ${event.processing_status}`,
      created_at: event.received_at,
      source: "webhook",
      processing_status: event.processing_status
    }));

    invoice.timeline = [...auditTimeline, ...webhookTimeline].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    return res.status(200).json({
      success: true,
      data: invoice
    });

  } catch (error) {
    console.error("Get invoice details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch invoice details"
    });
  }
};

