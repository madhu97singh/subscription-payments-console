# API Documentation – Subscription & Payments Console

**Base URL:** `http://localhost:5000`

All request and response bodies use JSON unless otherwise specified. Replace IDs and sample values with actual data.

## 1. Health Check

| Method | Endpoint |
|---|---|
| GET | `/api/health` |

Checks whether the backend is running.

## 2. Customer APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/customers` | Create customer |
| GET | `/api/customers` | List customers |
| GET | `/api/customers/:id` | Get customer |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |

### Create Customer

`POST /api/customers`

Request:

```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

Example success response:

```json
{
  "success": true,
  "message": "Customer created successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

## 3. Subscription APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/subscriptions` | Create subscription |

### Create Subscription

`POST /api/subscriptions`

Example request:

```json
{
  "customerId": 1,
  "planId": 1
}
```

Use the exact required fields defined by the subscription controller.

## 4. Invoice APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/invoices` | List invoices |
| GET | `/api/invoices/:id` | Get invoice details, if enabled in the route |

### Query Parameters

| Parameter | Description |
|---|---|
| page | Page number |
| limit | Records per page (maximum 100) |
| status | pending, paid, failed, refunded |
| customerId | Filter by customer |
| startDate | Start date (YYYY-MM-DD) |
| endDate | End date (YYYY-MM-DD) |
| sortBy | created_at, id, status |
| sortOrder | ASC or DESC |

Example:

```http
GET /api/invoices?page=1&limit=10&status=paid&sortBy=created_at&sortOrder=DESC
```

## 5. Webhook API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/webhooks` | Process payment webhook |

Required header:

```http
X-Signature: <HMAC-SHA256 signature>
Content-Type: application/json
```

Supported event types:

- payment.succeeded
- payment.failed
- payment.refunded

Webhook processing includes signature validation, duplicate event prevention, and transactional payment updates.

## 6. Customer Commodity Access API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/access/:customerId/commodities` | Check commodity access |

Example:

```http
GET /api/access/1/commodities
```

Access is granted when the customer's latest invoice is paid.

Example response:

```json
{
  "success": true,
  "access": true,
  "message": "Commodity access granted",
  "data": {
    "customerId": 1,
    "subscriptionId": 1,
    "invoiceId": 1,
    "planName": "Premium",
    "commodities": []
  }
}
```

The commodities array depends on the selected plan.

## 7. Reconciliation APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reconciliation/upload` | Upload settlement CSV |
| GET | `/api/reconciliation/mismatches?runId=1` | List mismatches |
| GET | `/api/reconciliation/mismatches?runId=1&type=amount_mismatch` | Filter mismatches |
| PATCH | `/api/reconciliation/mismatches/:id/resolve` | Resolve mismatch |

### Upload Settlement CSV

`POST /api/reconciliation/upload`

Content type:

```http
Content-Type: multipart/form-data
```

Form-data:

```text
file: settlement.csv
```

Required CSV columns:

```csv
paymentId,amount,currency,status,settledOn
pay_001,49900,INR,succeeded,2026-12-22
pay_002,29900,INR,failed,2026-12-22
```

Amount is represented in minor currency units.

### Example Upload Response

```json
{
  "success": true,
  "message": "Reconciliation completed",
  "data": {
    "runId": 1,
    "totalRecords": 2,
    "totalMismatches": 1
  }
}
```

### Get Mismatches

```http
GET /api/reconciliation/mismatches?runId=1
```

Optional mismatch types:

- missing_on_our_side
- missing_on_theirs
- status_mismatch
- amount_mismatch

### Resolve Mismatch

`PATCH /api/reconciliation/mismatches/:id/resolve`

Request:

```json
{
  "note": "Verified against gateway settlement report",
  "resolvedBy": "admin"
}
```

## 8. Common HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 403 | Access denied |
| 404 | Resource not found |
| 500 | Internal server error |

## 9. Error Response Format

Example:

```json
{
  "success": false,
  "message": "Invalid request"
}
```

## 10. Testing

Use Postman or automated Jest/Supertest tests to verify the endpoints.

For local testing, start the backend:

```bash
npm start
```

Then use:

`http://localhost:5000`

**Note:** This documentation describes the implemented routes and known request fields. Confirm optional route details and request fields against the corresponding route/controller before publishing the API contract.