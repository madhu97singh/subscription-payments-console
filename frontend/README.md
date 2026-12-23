# Subscription & Payments Console – Frontend

## Overview

The Subscription & Payments Console is a web-based application for managing customers, subscription plans, subscriptions, invoices, and payment reconciliation.

This frontend is built using React and communicates with the Node.js backend through REST APIs.

## Tech Stack

- React
- Vite
- JavaScript
- Axios
- React Router DOM
- Lucide React
- CSS

## Features

### 1. Dashboard
- View total customers and plans.
- View paid and pending invoices.
- View total paid invoice amount.
- Display recent invoices.

### 2. Customer Management
- Create customers.
- View customer list.
- Update customer details.
- Delete customers.

### 3. Plans
- View available subscription plans.
- Display plan pricing and supported commodities.

### 4. Subscriptions
- Create subscriptions for customers.
- Select available plans.
- View subscription, invoice, and payment details.

### 5. Invoice Management
- View invoices.
- Filter by payment status and customer.
- Filter by date range.
- Sort invoice records.
- Navigate through paginated results.
- View invoice details.

### 6. Payment Reconciliation
- Upload settlement CSV files.
- Start reconciliation runs.
- View payment mismatches.
- Filter mismatches by type.
- Resolve mismatches with an admin note.

## Project Structure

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

## Installation

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

## Backend Configuration

The frontend communicates with the backend running at:

```text
http://localhost:5000/api
```

API configuration is maintained in:

`src/services/api.js`

```javascript
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api"
});

export default api;
```

Ensure the backend server and MySQL database are running before using the application.

## Run the Application

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## Application Routes

| Route | Description |
|---|---|
| `/` | Dashboard |
| `/customers` | Customer management |
| `/plans` | Subscription plans |
| `/subscriptions` | Create and view subscriptions |
| `/invoices` | Invoice management |
| `/reconciliation` | Settlement reconciliation |

## API Integration

The frontend uses Axios to communicate with the backend REST APIs.

Main API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/customers` | List customers |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |
| GET | `/api/plans` | List plans |
| POST | `/api/subscriptions` | Create subscription |
| GET | `/api/invoices` | List invoices |
| GET | `/api/invoices/:id` | Invoice details |
| POST | `/api/reconciliation/upload` | Upload settlement CSV |
| GET | `/api/reconciliation/mismatches` | List mismatches |
| PATCH | `/api/reconciliation/mismatches/:id/resolve` | Resolve mismatch |

## Testing

The frontend was manually tested against the running backend APIs.

Tested modules:

- Dashboard
- Customer CRUD operations
- Plans listing
- Subscription creation
- Invoice listing, filtering, sorting, and pagination
- Reconciliation CSV upload and mismatch management

Access and Webhook API testing are handled separately as backend testing.

## Notes

- The application requires the backend API and MySQL database to be running.
- Payment processing uses the backend's mock payment gateway.
- Invoice amounts are displayed in major currency units after conversion from minor units.
- Reconciliation requires a valid settlement CSV file with the expected columns.

## Future Improvements

- Authentication and role-based access.
- Improved dashboard analytics.
- Better error and loading states.
- Responsive UI enhancements.
- Automated frontend tests.
