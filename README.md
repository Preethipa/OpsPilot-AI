# OpsPilot AI – Operations Management Platform

OpsPilot AI is a full-stack Operations Management Platform built using the MERN stack with TypeScript. It helps organizations manage customers, assets, work orders, technicians, and operational activities through a centralized dashboard.

The application provides role-based access control, work order lifecycle management, technician assignment, activity tracking, and operational insights.

> **Project Status:** Core application development completed. Deployment and future enhancements are in progress.

## Features

### Authentication & Authorization
- Secure user authentication using JWT.
- Password hashing using bcrypt.
- Role-based access control.
- Three user roles: Admin, Manager, and Technician.
- Protected routes and API endpoints.

### Dashboard
- Role-based dashboards.
- Operational statistics and summary cards.
- Work order analytics and visualizations.
- Recent work order activity.

### Customer Management
- Create, view, update, and manage customers.
- Customer status management.
- Customer information associated with assets and work orders.

### Asset Management
- Register and manage operational assets.
- Associate assets with customers.
- Track asset information and status.
- Validate asset ownership during work order creation.

### Work Order Management
- Create, view, update, assign, and manage work orders.
- Assign technicians to work orders.
- Manage service types and priorities.
- Track scheduled dates and due dates.
- Maintain work order activity history.
- Enforce work order status transition rules.

### Technician Management
- Create and manage technician accounts.
- Automatically generate unique technician IDs.
- Activate and deactivate technicians.
- View technician details and assigned work orders.
- Role-based management permissions.

## Technology Stack

### Frontend
- React 19
- TypeScript
- Vite
- Material UI (MUI)
- Redux Toolkit
- React Router DOM
- Axios
- Recharts
- Framer Motion
- React Toastify

### Backend
- Node.js
- Express.js 5
- TypeScript
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Zod
- Helmet
- CORS
- Morgan

### Development Tools
- Git and GitHub
- Postman
- Visual Studio Code
- MongoDB Atlas

## Application Architecture

The application follows a client-server architecture.

```text
OpsPilot-AI/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   ├── styles/
│   │   ├── types/
│   │   └── utils/
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

## User Roles & Permissions

| Feature | Admin | Manager | Technician |
|---|:---:|:---:|:---:|
| Dashboard | Yes | Yes | Yes |
| View Work Orders | Yes | Yes | Assigned Only |
| Create Work Orders | Yes | Yes | No |
| Update Work Orders | Yes | Yes | Own Assigned Work Orders |
| Assign Technicians | Yes | Yes | No |
| Delete Work Orders | Yes | No | No |
| Customer Management | Yes | No | No |
| Asset Management | Yes | No | No |
| Technician Management | Full Access | View Only | No |

Permissions are enforced through backend authorization middleware and frontend route protection.

## Work Order Lifecycle

Work orders follow a controlled status transition workflow.

```text
Open
  |
  v
Assigned
  |
  v
In Progress
  |
  +------> On Hold
  |           |
  |           v
  |       In Progress
  |
  v
Completed

Cancellation is available from permitted states.
```

Completed and cancelled work orders are treated as terminal states.

## Database Models

The application uses MongoDB with Mongoose schemas.

Core models include:

- **User:** Authentication, user information, and role management.
- **Customer:** Customer details and account status.
- **Asset:** Asset information and customer association.
- **WorkOrder:** Work order details, assignments, priorities, and statuses.
- **WorkOrderActivity:** Work order activity and history tracking.
- **Counter:** Atomic sequence generation for unique technician IDs.

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (v20 or later recommended)
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/OpsPilot-AI.git

cd OpsPilot-AI
```

Replace `YOUR_USERNAME` with your GitHub username.

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret
JWT_EXPIRES_IN=1d
```

Start the backend development server:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will be available at the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

### 4. Production Build

Build the frontend:

```bash
cd client
npm run build
```

Build the backend:

```bash
cd server
npm run build
```

## API Structure

The backend exposes RESTful API endpoints organized by resource.

| Resource | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Users & Technicians | `/api/users` |
| Customers | `/api/customers` |
| Assets | `/api/assets` |
| Work Orders | `/api/work-orders` |
| Admin | `/api/admin` |

Authentication and authorization middleware protect the relevant API routes.

## Environment Variables

The application uses separate environment configurations for the frontend and backend.

**Server (`server/.env`)**

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used for signing JWTs |
| JWT_EXPIRES_IN | JWT expiration duration |

**Client (`client/.env`)**

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

Never commit actual `.env` files, database credentials, JWT secrets, or other sensitive configuration values to GitHub.

## Deployment

Planned deployment architecture:

| Component | Platform |
|---|---|
| Frontend | Netlify |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

Deployment configuration and production environment variables will be maintained separately from local development settings.

## Future Enhancements

- AI-assisted operational insights and recommendations.
- Predictive maintenance suggestions.
- Advanced analytics and reporting.
- Email and notification integration.
- Work order performance monitoring.
- Automated operational reports.

**Note:** AI-assisted functionality is planned for future development and is not currently implemented in the application.

## Learning Outcomes

This project demonstrates practical experience with:

- Building a full-stack application using the MERN stack.
- Developing RESTful APIs using Express and TypeScript.
- Designing MongoDB schemas and relationships.
- Implementing JWT authentication and role-based authorization.
- Managing application state using Redux Toolkit.
- Building responsive dashboards using Material UI.
- Integrating frontend and backend services.
- Implementing real-world business workflows and validation.
- Maintaining a structured and scalable project architecture.

## Author

**Preethi Rajavel**

- Portfolio: https://preethi-protfolio.netlify.app/
- GitHub: https://github.com/preethipa

---

⭐ If you find this project interesting, feel free to explore the repository and its implementation.
