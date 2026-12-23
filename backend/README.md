# Subscription & Payments Console

A full-stack Subscription & Payments Console built as part of the BigMint Full Stack Developer assignment.

The application allows customers to subscribe to commodity-based plans, generate invoices, process mock payments, and manage payment events through secure webhooks. It also includes settlement reconciliation, audit logging, and customer commodity access management.

## 1. Technology Stack

### Backend
- Node.js
- Express.js
- JavaScript (CommonJS)
- Sequelize ORM
- Sequelize CLI
- MySQL 8.0
- Axios
- HMAC-SHA256 using Node.js Crypto
- Multer for file uploads
- csv-parser for CSV processing

### Frontend (planned)
- React.js
- Vite
- React Router
- Axios
- Tailwind CSS
- Lucide React

### Testing
- Jest
- Supertest

## 2. Project Structure

```text
subscription-payments-console/
│
├── backend/
│   ├── config/
│   │   └── config.cjs
│   │
│   ├── migrations/
│   ├── models/
│   ├── seeders/
│   │
│   ├── scripts/
│   │   ├── mockGateway.js
│   │   └── testWebhook.js
│   │
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── models.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── accessController.js
│   │   │   ├── customerController.js
│   │   │   ├── invoiceController.js
│   │   │   ├── reconciliationController.js
│   │   │   ├── subscriptionController.js
│   │   │   └── webhookController.js
│   │   │
│   │   ├── middleware/
│   │   ├── routes/
│   │   │   ├── accessRoutes.js
│   │   │   ├── customerRoutes.js
│   │   │   ├── invoiceRoutes.js
│   │   │   ├── reconciliationRoutes.js
│   │   │   ├── subscriptionRoutes.js
│   │   │   └── webhookRoutes.js
│   │   │
│   │   ├── services/
│   │   │   ├── reconciliationService.js
│   │   │   ├── subscriptionService.js
│   │   │   └── webhookService.js
│   │   │
│   │   ├── utils/
│   │   │   └── signature.js
│   │   │
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   ├── invoice.test.js
│   │   └── webhook.test.js
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── .sequelizerc
│   └── package.json
│
├── frontend/
│
├── docker-compose.yml
└── README.md
```

## 3. Features Implemented

### 3.1 Plan Management
- Created plans table.
- Supports plan name, price, currency and commodity list.
- Added three default plans:
  - Steel Pack
  - Coal Pack
  - All Access

### 3.2 Customer Management

Implemented CRUD APIs:
- Create customer.
- List customers.
- Get customer by ID.
- Update customer.
- Delete customer.
- Email validation and duplicate email protection.

### 3.3 Subscription Management

When a customer selects a plan:

1. A pending subscription is created.
2. A pending invoice is generated.
3. A pending payment record is created.
4. A unique mock gateway payment ID is generated.

All three database operations use a Sequelize transaction to maintain data consistency.

### 3.4 Mock Payment Gateway

Created a custom payment simulator without integrating an external payment provider.

Supported scenarios:
- Successful payment.
- Failed payment.
- Refund.
- Duplicate event delivery.
- Out-of-order events.
- Delayed event delivery.
- Skipped events.

### 3.5 Webhook Security

- HMAC-SHA256 signature generation.
- Signature verification using the raw HTTP request body.
- Uses timing-safe signature comparison.
- Rejects invalid signatures.
- Validates payment amount and currency.

### 3.6 Webhook Processing

Supported events:
- payment.succeeded
- payment.failed
- payment.refunded

Implemented:
- Unique webhook event IDs.
- Duplicate event protection using database unique constraints.
- Database transactions.
- Payment row locking during webhook processing.
- Refund state protection.
- Failed-after-success anomaly detection.
- Protection against late success events after a refund.

### 3.7 Invoice Management

- Invoice listing API.
- Pagination with configurable page and limit.
- Filter invoices by status and customer.
- Filter by date range.
- Sorting using allowed columns and directions.
- Input validation for pagination, filters and sorting.
- Parameterized SQL queries.

### 3.8 Payment Reconciliation

Implemented settlement reconciliation using uploaded CSV reports.

Features:
- Upload settlement CSV files.
- Validate required CSV columns and records.
- Detect duplicate payment IDs in the uploaded report.
- Store settlement records in batches of 1,000.
- Compare gateway settlement records with internal payment records.
- Generate reconciliation runs and mismatch records.
- Filter mismatches by type.
- Resolve mismatches with admin notes.

Supported mismatch types:

| Mismatch Type | Description |
|---|---|
| missing_on_our_side | Payment exists in gateway report but not internally |
| missing_on_theirs | Internal payment missing from gateway report |
| status_mismatch | Internal and gateway payment statuses differ |
| amount_mismatch | Payment amount or currency differs |

The reconciliation process uses database transactions and unique indexes to maintain data consistency and prevent duplicate records within a run.

**Implementation note:** CSV rows are currently loaded by the controller before the service processes them in database batches. Streaming CSV parsing can be added as a further memory optimization for larger files.

### 3.9 Customer Commodity Access

Implemented customer commodity access API.

- Checks the customer's latest invoice.
- Grants access when the latest invoice is paid.
- Denies access when the invoice is not paid.
- Returns subscription, invoice, plan and commodity information.
- Handles customers without an existing subscription or invoice.

### 3.10 Audit Logging

- Maintains audit records for relevant system operations and payment events.
- Stores audit information in the database.
- Supports tracking important payment and webhook activities.

## 4. Database Design

Current database tables:

| Table | Purpose |
|---|---|
| plans | Subscription plans and commodities |
| customers | Customer information |
| subscriptions | Customer subscription records |
| invoices | Invoice and payment status |
| payments | Gateway payment information |
| webhook_events | Received payment webhook events |
| audit_logs | Audit history |
| reconciliation_runs | Reconciliation execution details |
| settlement_records | Uploaded gateway settlement records |
| reconciliation_items | Detected reconciliation mismatches |
| SequelizeMeta | Executed migration tracking |

### Relationships

- Customer has many Subscriptions.
- Plan has many Subscriptions.
- Subscription has many Invoices.
- Invoice has many Payments.
- Reconciliation Run has many Settlement Records.
- Reconciliation Run has many Reconciliation Items.

## 5. Important Engineering Decisions

### Money Handling

Money is stored in minor units using BIGINT UNSIGNED.

Example:
- ₹499 = 49900 paise.
- ₹999 = 99900 paise.

Floating-point values are avoided to prevent monetary precision errors.

### Database Transactions

Subscription, invoice and payment creation happen inside one transaction.

If any operation fails, the complete transaction is rolled back.

Webhook payment updates and reconciliation operations also use database transactions.

### Idempotency

Webhook event IDs have a unique database constraint.

Payment rows are locked during processing to protect against concurrent state changes.

Settlement records also have a unique constraint on run ID and payment ID.

### Webhook Security

The HMAC signature is calculated from the exact raw request body.

Invalid signatures are rejected before business logic executes.

### ORM and Migrations

Sequelize is used for database operations and Sequelize CLI manages schema migrations.

Database schema changes are managed through migrations rather than automatic table synchronization.

### Database Choice

MySQL 8.0 is used with company approval.

The database runs locally through XAMPP during development.

### Reconciliation Design

Settlement data is compared against internal payment records using SQL joins.

Mismatch records are stored separately from settlement records, allowing operations teams to review and resolve issues without modifying the original uploaded settlement data.

## 6. Payment State Diagram

```mermaid
stateDiagram-v2
    [*] --> Pending

    Pending --> Succeeded: payment.succeeded
    Pending --> Failed: payment.failed
    Pending --> Refunded: payment.refunded

    Succeeded --> Refunded: payment.refunded

    Succeeded --> Succeeded: duplicate success
    Succeeded --> Succeeded: late failure / anomaly

    Failed --> Succeeded: later success
    Failed --> Refunded: payment.refunded

    Refunded --> Refunded: late success or failure ignored
```

Refunded is treated as a terminal state. A later success event must not reactivate access.

## 7. Installation and Setup

### Prerequisites

- Node.js
- npm
- MySQL 8.0
- MySQL running through XAMPP
- Postman (recommended)

### Clone repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd subscription-payments-console
```

### Backend installation

```bash
cd backend
npm install
```

### Environment configuration

Create `.env` inside backend:

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=subscription_console
DB_USER=root
DB_PASSWORD=your_mysql_password

MOCK_GATEWAY_SECRET=your_mock_gateway_secret
```

### Create database

```sql
CREATE DATABASE subscription_console;
```

### Run migrations

```bash
npx sequelize-cli db:migrate
```

### Insert default plans

```bash
npx sequelize-cli db:seed:all
```

### Start backend

```bash
npm run dev
```

Backend URL:

http://localhost:5000

Health check:

http://localhost:5000/api/health

## 8. API Endpoints Implemented

### Customer APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/customers | Create customer |
| GET | /api/customers | List customers |
| GET | /api/customers/:id | Get customer |
| PUT | /api/customers/:id | Update customer |
| DELETE | /api/customers/:id | Delete customer |

### Subscription APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/subscriptions | Create subscription |

### Invoice APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/invoices | List invoices |

### Payment Webhook

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/webhooks | Receive payment events |

Webhook requests require an `X-Signature` header.

### Customer Commodity Access

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/access/:customerId/commodities | Check commodity access |

### Reconciliation APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/reconciliation/upload | Upload settlement CSV |
| GET | /api/reconciliation/mismatches?runId=1 | List reconciliation mismatches |
| GET | /api/reconciliation/mismatches?runId=1&type=amount_mismatch | Filter mismatches |
| PATCH | /api/reconciliation/mismatches/:id/resolve | Resolve mismatch |

See `API_DOCUMENTATION.md` for request examples, parameters and response formats.

## 9. Mock Gateway Testing

Run the mock gateway script from the backend folder:

```bash
node scripts/mockGateway.js MOCK_PAYMENT_ID success
```

Available scenarios:

```bash
node scripts/mockGateway.js MOCK_PAYMENT_ID success
node scripts/mockGateway.js MOCK_PAYMENT_ID failed
node scripts/mockGateway.js MOCK_PAYMENT_ID refunded
node scripts/mockGateway.js MOCK_PAYMENT_ID duplicate
node scripts/mockGateway.js MOCK_PAYMENT_ID out-of-order
node scripts/mockGateway.js MOCK_PAYMENT_ID delayed
node scripts/mockGateway.js MOCK_PAYMENT_ID skip
```

## 10. Assumptions

- Each subscription creates one invoice and one payment attempt.
- The mock gateway uses a shared secret for webhook authentication.
- All monetary values are stored in minor units.
- Subscription access is controlled by invoice payment status.
- A refunded invoice must not grant commodity access.
- The latest invoice determines current subscription access.
- Authentication and real payment gateway integration are outside the assignment scope.
- MySQL is used with company approval instead of PostgreSQL.
- Settlement reports contain payment IDs that can be matched against internal gateway payment IDs.
- Settlement amounts are provided in minor currency units.

## 11. Backend Completion Status

### Implemented

- Customer CRUD APIs.
- Subscription creation with database transactions.
- Invoice generation and listing.
- Invoice filtering, sorting and pagination.
- Mock payment gateway.
- HMAC-SHA256 webhook signature verification.
- Webhook idempotency and duplicate protection.
- Concurrent webhook processing protection.
- Refund and out-of-order event handling.
- Audit logging.
- Customer commodity access logic.
- Settlement CSV upload and validation.
- Batch database inserts for settlement records.
- Reconciliation mismatch detection.
- Mismatch filtering and admin resolution notes.
- Automated webhook and invoice API tests.

### Final Verification

- Database migrations and seeders.
- API route registration.
- Customer and subscription API integration.
- Payment and webhook scenarios.
- Reconciliation upload and mismatch handling.
- Security review.
- Complete API documentation.
- Final integration and regression testing.

## 12. Automated Testing

Testing is implemented using Jest and Supertest.

### Current Test Coverage

| Test Case | Result |
|---|---|
| Duplicate webhook processing | PASS |
| Refund received before success | PASS |
| Concurrent duplicate webhook deliveries | PASS |
| Invoice listing | PASS |
| Invalid pagination | PASS |
| Invalid invoice status | PASS |
| Invalid sorting | PASS |

Current result: **7 tests passing across 2 test suites.**

Run all tests:

```bash
npm test
```

Run tests sequentially with open-handle detection:

```bash
npx jest --runInBand --detectOpenHandles
```

Additional tests for customer, subscription, reconciliation and error scenarios can improve overall coverage.

## 13. Security Review

The backend uses the following security practices:

- HMAC-SHA256 webhook signature verification.
- Timing-safe signature comparison.
- Parameterized SQL queries.
- Whitelisted sorting columns and directions.
- Request validation for invoice filters and pagination.
- Database transactions for critical payment operations.
- Unique constraints for webhook idempotency.
- Environment variables for database credentials and gateway secrets.
- Temporary upload cleanup after reconciliation processing.
- No sensitive credentials committed to the repository.

### Production Security Checklist

Before production deployment, verify:

- CORS configuration.
- Request body size limits.
- Rate limiting.
- Centralized error handling.
- Production logging without exposing sensitive information.
- File upload type and size restrictions.
- Authentication and role-based authorization if required.
- Dependency vulnerabilities using `npm audit`.

Authentication and authorization are outside the current assignment scope unless explicitly required.

## 14. API Documentation

Detailed API documentation is maintained separately in:

`API_DOCUMENTATION.md`

It covers:

- Customer APIs.
- Subscription APIs.
- Invoice APIs.
- Payment webhook API.
- Customer commodity access API.
- Settlement reconciliation APIs.
- Request parameters and examples.
- Response formats and HTTP status codes.

Base URL:

```text
http://localhost:5000/api
```

## 15. Final Verification

Before submission:

- [ ] Verify all database migrations.
- [ ] Verify seed data.
- [ ] Test customer CRUD operations.
- [ ] Test subscription creation.
- [ ] Test successful and failed payments.
- [ ] Test refund processing.
- [ ] Test duplicate and concurrent webhooks.
- [ ] Test invoice filters and pagination.
- [ ] Verify commodity access restrictions.
- [ ] Test reconciliation with settlement files.
- [ ] Verify duplicate settlement records are rejected.
- [ ] Test mismatch filtering and resolution.
- [ ] Run automated tests.
- [ ] Verify health check endpoint.
- [ ] Check environment configuration.
- [ ] Verify README and API documentation.
- [ ] Confirm Git working tree is clean.

## 16. Future Improvements

1. Integrate a real payment gateway.
2. Add authentication and role-based authorization.
3. Introduce background queues for high-volume event processing.
4. Use streaming CSV processing for large settlement files to reduce memory usage.
5. Add reconciliation scheduling and monitoring.
6. Improve observability with structured logs and metrics.
7. Expand automated test coverage.
8. Improve frontend dashboards and reporting.

## 17. Docker (Optional)

Docker is optional for local development.

The application currently uses locally installed MySQL 8.0 through XAMPP.

An optional `docker-compose.yml` can be used to reproduce the database environment.

## 18. Author

**Madhu Singh**

Full Stack Developer | Node.js | Express.js | React.js | MySQL | Sequelize