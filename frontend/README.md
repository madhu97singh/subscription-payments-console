# Subscription & Payments Console – Frontend

## 1. Overview

The Subscription & Payments Console is a web application for managing customers, subscription plans, subscriptions, invoices, and payment reconciliation.

The frontend is built using React and communicates with the Node.js and Express backend through REST APIs.

## 2. Technology Stack

- React
- Vite
- JavaScript
- Axios
- React Router DOM
- Lucide React
- CSS

## 3. Features

### Dashboard
- View total customers and subscription plans.
- View paid and pending invoices.
- View total paid invoice amount.
- Display recent invoices.

### Customer Management
- Create customers.
- View customer list.
- Update customer details.
- Delete customers.

### Subscription Plans
- View available subscription plans.
- Display plan pricing and supported commodities.

### Subscriptions
- Select a customer and subscription plan.
- Create a subscription.
- View generated subscription, invoice, and payment details.

### Invoice Management
- View invoices with server-side pagination.
- Filter by payment status and customer.
- Filter by date range.
- Sort invoice records.
- View individual invoice details.

### Payment Reconciliation
- Upload settlement CSV files.
- Start reconciliation runs.
- View payment mismatches.
- Filter mismatches by type.
- Resolve mismatches with an admin note.

## 4. Project Structure

```text
frontend/
├── public/
├── src/
│   ├── components/
│   │   └── Layout.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Customers.jsx
│   │   ├── Plans.jsx
│   │   ├── Subscriptions.jsx
│   │   ├── Invoices.jsx
│   │   └── Reconciliation.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── README.md
```

## 5. Installation

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

## 6. Backend Configuration

The frontend communicates with the backend at:

```text
http://localhost:5000/api
```

API configuration is maintained in `src/services/api.js`.

```javascript
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api"
});

export default api;
```

Make sure the backend server and MySQL database are running before using the application.

## 7. Run the Application

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## 8. Application Routes

| Route | Description |
|---|---|
| `/` | Dashboard |
| `/customers` | Customer management |
| `/plans` | Subscription plans |
| `/subscriptions` | Create subscriptions |
| `/invoices` | Invoice management |
| `/reconciliation` | Settlement reconciliation |

## 9. API Integration

The frontend uses Axios to communicate with backend REST APIs.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/customers` | List customers |
| POST | `/api/customers` | Create customer |
| GET | `/api/customers/:id` | Get customer details |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |
| GET | `/api/plans` | List plans |
| POST | `/api/subscriptions` | Create subscription |
| GET | `/api/invoices` | List invoices |
| GET | `/api/invoices/:id` | Invoice details |
| POST | `/api/reconciliation/upload` | Upload settlement CSV |
| GET | `/api/reconciliation/mismatches` | List mismatches |
| PATCH | `/api/reconciliation/mismatches/:id/resolve` | Resolve mismatch |

## 10. Testing

The frontend has been manually tested against the backend APIs.

Modules covered during testing:

- Dashboard
- Customer CRUD operations
- Plans listing
- Subscription creation
- Invoice listing, filtering, sorting, and pagination
- Reconciliation interface and API integration

Backend webhook and invoice API tests are maintained separately in the backend project.

## 11. Notes and Limitations

- The backend API and MySQL database must be running.
- Payment processing uses a mock payment gateway.
- Invoice amounts are stored in minor units and converted for display.
- Reconciliation requires a CSV file with the expected columns.
- The frontend uses the backend's REST API rather than directly accessing the database.

## 12. Future Improvements

- Authentication and role-based access.
- Automated frontend tests.
- Improved dashboard analytics.
- Enhanced loading, empty, and error states.
- Responsive UI improvements.
- Payment status polling or real-time updates without manual refresh.

