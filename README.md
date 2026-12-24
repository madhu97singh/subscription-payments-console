# Subscription & Payments Console

A full-stack Subscription & Payments Console developed as part of the BigMint Full Stack Developer assignment.

The application allows customers to subscribe to commodity-based plans, generate invoices, process mock payments, and manage payment events through webhooks. It also provides invoice management, customer commodity access, and settlement reconciliation.

## 1. Technology Stack

### Backend
- Node.js
- Express.js
- JavaScript (CommonJS)
- Sequelize ORM
- Sequelize CLI
- MySQL 8.0
- HMAC-SHA256
- Multer
- csv-parser

### Frontend
- React
- Vite
- JavaScript
- Axios
- React Router DOM
- Lucide React
- CSS

### Testing
- Jest
- Supertest

## 2. Project Structure

```text
subscription-payments-console/
│
├── backend/
│   ├── config/
│   ├── migrations/
│   ├── models/
│   ├── seeders/
│   ├── scripts/
│   │   ├── mockGateway.js
│   │   └── testWebhook.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── invoice.test.js
│   │   └── webhook.test.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── README.md
│
├── docker-compose.yml
└── README.md
```

## 3. Features Implemented

### 3.1 Plan Management
- Subscription plans with name, price, currency, and commodity list.
- Three default plans:
  - Steel Pack
  - Coal Pack
  - All Access

### 3.2 Customer Management
- Create, list, retrieve, update, and delete customers.
- Email validation.
- Duplicate email protection.

### 3.3 Subscription Management

When a customer subscribes to a plan:

1. A pending subscription is created.
2. A pending invoice is generated.
3. A pending payment record is created.
4. A mock gateway payment ID is generated.

Subscription, invoice, and payment creation use a database transaction to maintain consistency.

### 3.4 Mock Payment Gateway

A custom payment simulator supports:

- Successful payments.
- Failed payments.
- Refunds.
- Duplicate event delivery.
- Out-of-order events.
- Delayed events.
- Skipped events.

### 3.5 Webhook Security and Processing

Supported events:

- `payment.succeeded`
- `payment.failed`
- `payment.refunded`

Implemented protections:

- HMAC-SHA256 signature verification.
- Raw request body verification.
- Timing-safe signature comparison.
- Duplicate event protection.
- Database transactions.
- Payment row locking.
- Refund state protection.
- Failed-after-success anomaly detection.
- Late success protection after refund.

### 3.6 Invoice Management

- Invoice listing.
- Server-side pagination.
- Status filtering.
- Customer filtering.
- Date range filtering.
- Sorting with validated columns and directions.
- Individual invoice details.

### 3.7 Payment Reconciliation

The reconciliation module compares internal payment records with uploaded gateway settlement reports.

CSV columns:

```text
paymentId,amount,currency,status,settledOn
```

Features:

- Settlement CSV upload.
- Required column and record validation.
- Duplicate payment ID detection.
- Batch database inserts of 1,000 records.
- SQL-based comparison between internal payments and settlement records.
- Reconciliation run tracking.
- Mismatch filtering.
- Admin resolution notes.

Supported mismatch types:

| Type | Description |
|---|---|
| `missing_on_our_side` | Payment exists in the gateway report but not internally |
| `missing_on_theirs` | Internal payment is missing from the gateway report |
| `status_mismatch` | Payment statuses differ |
| `amount_mismatch` | Payment amount or currency differs |

**Implementation note:** CSV rows are currently loaded into memory by the controller before being inserted into the database in batches. Streaming CSV processing would be a further improvement for larger reports.

### 3.8 Customer Commodity Access

- Checks the customer's latest invoice.
- Grants access when the latest invoice is paid.
- Denies access when the latest invoice is not paid.
- Returns subscription, invoice, plan, and commodity information.

### 3.9 Audit Logging

- Maintains audit records for relevant system operations and payment events.
- Stores audit information in the database.

## 4. Frontend Features

The React application provides the following screens:

| Screen | Functionality |
|---|---|
| Dashboard | Customer, plan, and invoice summaries |
| Customers | Customer CRUD operations |
| Plans | View available plans and commodities |
| Subscriptions | Create customer subscriptions |
| Invoices | Pagination, filtering, sorting, and details |
| Reconciliation | Upload settlement reports and manage mismatches |

## 5. Database Design

The application uses the following database tables:

| Table | Purpose |
|---|---|
| `plans` | Subscription plans and commodities |
| `customers` | Customer information |
| `subscriptions` | Customer subscriptions |
| `invoices` | Invoice information and status |
| `payments` | Gateway payment records |
| `webhook_events` | Received webhook events |
| `audit_logs` | Audit history |
| `reconciliation_runs` | Reconciliation executions |
| `settlement_records` | Uploaded settlement records |
| `reconciliation_items` | Detected mismatches |

### Relationships

- Customer has many subscriptions.
- Plan has many subscriptions.
- Subscription has many invoices.
- Invoice has many payments.
- Reconciliation run has many settlement records.
- Reconciliation run has many reconciliation items.

## 6. Important Engineering Decisions

### Money Handling

Money is stored in minor units using integer-based database fields.

Examples:

- ₹499 = 49900 paise.
- ₹999 = 99900 paise.

Floating-point values are avoided for monetary calculations.

### Database Transactions

Transactions are used for critical operations, including:

- Subscription, invoice, and payment creation.
- Webhook payment processing.
- Reconciliation processing.

### Idempotency

- Unique webhook event IDs prevent duplicate event processing.
- Database transactions protect related state changes.
- Payment row locking protects concurrent webhook processing.
- Unique settlement constraints prevent duplicate payment records within a reconciliation run.

### Webhook Security

The HMAC signature is calculated from the exact raw request body. Invalid signatures are rejected before payment business logic executes.

### Reconciliation Design

Settlement data is compared with internal payment records using SQL joins rather than comparing each record individually in application code.

Mismatch records are stored separately from settlement records so that administrators can review and resolve them without modifying the original settlement data.

## 7. Payment State Diagram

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

A refunded payment is treated as a terminal state. A late success event must not reactivate commodity access.

## 8. Installation and Setup

### Prerequisites

- Node.js
- npm
- MySQL 8.0
- XAMPP or another MySQL server
- Postman (recommended)

### Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd subscription-payments-console
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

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

Create the database:

```sql
CREATE DATABASE subscription_console;
```

Run migrations:

```bash
npx sequelize-cli db:migrate
```

Insert default plans:

```bash
npx sequelize-cli db:seed:all
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### Frontend Setup

Open a new terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

The frontend API base URL is configured in:

```text
frontend/src/services/api.js
```

Default API URL:

```text
http://localhost:5000/api
```

## 9. API Endpoints

### Customer APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/customers` | Create customer |
| GET | `/api/customers` | List customers |
| GET | `/api/customers/:id` | Get customer |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |

### Plan APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/plans` | List subscription plans |

### Subscription APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/subscriptions` | Create subscription |

### Invoice APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/invoices` | List invoices |
| GET | `/api/invoices/:id` | Get invoice details |

Invoice listing supports pagination, filtering, and sorting.

### Webhook API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/webhooks` | Receive payment events |

Webhook requests require an `X-Signature` header.

### Commodity Access API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/access/:customerId/commodities` | Check customer commodity access |

### Reconciliation APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reconciliation/upload` | Upload settlement CSV |
| GET | `/api/reconciliation/mismatches?runId=1` | List mismatches |
| GET | `/api/reconciliation/mismatches?runId=1&type=amount_mismatch` | Filter mismatches |
| PATCH | `/api/reconciliation/mismatches/:id/resolve` | Resolve mismatch |

For request examples and response formats, refer to `API_DOCUMENTATION.md`.

## 10. Mock Gateway Testing

Run commands from the backend directory.

```bash
node scripts/mockGateway.js MOCK_PAYMENT_ID success
node scripts/mockGateway.js MOCK_PAYMENT_ID failed
node scripts/mockGateway.js MOCK_PAYMENT_ID refunded
node scripts/mockGateway.js MOCK_PAYMENT_ID duplicate
node scripts/mockGateway.js MOCK_PAYMENT_ID out-of-order
node scripts/mockGateway.js MOCK_PAYMENT_ID delayed
node scripts/mockGateway.js MOCK_PAYMENT_ID skip
```

Replace `MOCK_PAYMENT_ID` with an actual gateway payment ID from the database.

## 11. Automated Testing

Testing uses Jest and Supertest.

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

**Current result: 7 tests passing across 2 test suites.**

Run tests:

```bash
cd backend
npm test
```

Run sequentially with open-handle detection:

```bash
npx jest --runInBand --detectOpenHandles
```

Additional tests for customer, subscription, reconciliation, and frontend flows would improve overall coverage.

## 12. Assumptions and Scope

- Each subscription creates one invoice and one payment attempt.
- The mock gateway uses a shared secret for webhook authentication.
- Monetary values are stored in minor units.
- The latest invoice determines current subscription access.
- A refunded invoice must not grant commodity access.
- Settlement reports contain payment IDs matching internal gateway payment IDs.
- Settlement amounts are provided in minor units.
- Real payment gateway integration and login/authentication are outside the assignment scope.

## 13. Technical Deviation

The assignment specifies PostgreSQL/PERN.

This implementation uses MySQL 8.0 with company approval, along with Sequelize ORM.

The database choice is documented here to make the implementation transparent.

The application currently runs locally using XAMPP and MySQL. The optional Docker configuration should be treated as a separate reproducibility setup.

## 14. Security Considerations

Implemented security practices:

- HMAC-SHA256 webhook verification.
- Timing-safe signature comparison.
- Parameterized SQL queries.
- Whitelisted invoice sorting fields.
- Request validation for invoice filters and pagination.
- Database transactions for critical operations.
- Unique constraints for webhook idempotency.
- Environment variables for credentials and secrets.
- Temporary uploaded-file cleanup.

Further production improvements:

- Authentication and role-based authorization.
- Rate limiting.
- Centralized error handling.
- Structured logging and monitoring.
- Additional file validation.
- Dependency vulnerability checks.

## 15. Known Limitations and Future Improvements

1. Add streaming CSV parsing to reduce memory usage for large settlement files.
2. Introduce background queues for high-volume event processing.
3. Add automated frontend tests.
4. Improve dashboard analytics.
5. Add authentication and role-based access.
6. Improve application observability with structured logs and metrics.
7. Add real-time payment status updates using polling or server-sent events.
8. Expand reconciliation and error-handling test coverage.

## 16. Documentation

Additional documentation:

- `backend/README.md` – Backend-specific setup and instructions.
- `frontend/README.md` – Frontend setup and application details.
- `API_DOCUMENTATION.md` – API request examples and response formats.

## 17. Author

**Madhu Singh**

Full Stack Developer | Node.js | Express.js | React.js | MySQL | Sequelize
