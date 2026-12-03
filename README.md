# LeadZam – Multi-Tenant CRM Platform

A full-stack Customer Relationship Management (CRM) application built with the MERN stack, featuring role-based access control (RBAC), multi-tenant data isolation, dynamic permission templates, and secure lead management.

## Project Overview

LeadZam is a multi-tenant CRM platform where multiple organisations can manage their leads and employees independently.

Each organisation has an Owner who can manage employees, create permission templates, assign permissions, and control access to leads. Employees can access CRM features according to the permissions assigned to them.

The application enforces authorisation on the backend to prevent unauthorised access and cross-organisation data leakage.

## Key Features

### Authentication and Security
- User authentication using JSON Web Tokens (JWT).
- Password hashing using bcrypt.
- Protected API routes.
- Role-based access control.
- Input validation and sanitisation.
- Secure HTTP headers using Helmet.
- Rate limiting on login requests.
- CORS configuration.

### Multi-Tenant Architecture
- Supports multiple independent organisations.
- Each user belongs to an organisation.
- Leads, employees, and permission templates are scoped to their organisation.
- Prevents users from accessing another organisation's data.

### Lead Management
- Create, view, update, and delete leads.
- Search leads.
- Assign leads to team members.
- Filter leads based on status.
- Export accessible leads as CSV.
- Control lead visibility through permission templates.

### Team Management
- Owners can create and manage team members.
- Assign permission templates to employees.
- View employee information and assigned permissions.
- Employees cannot access owner-only team management functionality.

### Dynamic Permission Templates
- Create and manage reusable permission templates.
- Configure permissions for:
  - View Leads
  - Create Leads
  - Edit Leads
  - Delete Leads
  - Export Leads
- Configure lead visibility:
  - `ASSIGNED` – Employees can only view leads assigned to them.
  - `ALL` – Employees can view all leads within their organisation.
- Permission changes automatically affect users assigned to the updated template.

### Dashboard
- Displays total accessible leads.
- Displays new leads.
- Displays total team members for organisation owners.
- Displays the current user's role.
- Fetches statistics dynamically from backend APIs.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Communication | Axios, REST APIs |
| Validation | express-validator |
| Security | Helmet, express-rate-limit |
| CSV Export | json2csv |
| Development | Git, GitHub, Postman |

## Project Structure

```text
crm-rbac-assignment-krishna-gupta/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── .gitignore
│   ├── seed.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB database (local MongoDB or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd crm-rbac-assignment-krishna-gupta
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory using `.env.example` as a reference.

Configure the environment variables:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLIENT_URL=http://localhost:5173
```

### 3. Seed the Database

Run the seed script:

```bash
npm run seed
```

The seed script creates sample organisations, users, permission templates, and leads for testing.

### 4. Start the Backend

For development:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## Demo Accounts

The seed script creates two organisations with separate owner and employee accounts.

**Default password for all demo accounts:**

`Password@123`

| Organisation | Role | Email |
|---|---|---|
| TechCorp | Owner | owner@techcorp.com |
| TechCorp | Employee | employee@techcorp.com |
| InnovateX | Owner | owner@innovatex.com |
| InnovateX | Employee | employee@innovatex.com |

Use the appropriate organisation when logging in.

**Important:** These are development demo credentials. Do not use the default password in production.

## Role-Based Access Control

LeadZam implements two primary roles:

### Owner
- Manage organisation leads.
- Create and manage employees.
- Create, update, and delete permission templates.
- Assign templates to employees.
- Access all leads within their organisation.
- Manage organisation-level CRM operations.

### Member
- Access leads according to assigned permissions.
- Create leads when permitted.
- Edit leads when permitted.
- Delete leads when permitted.
- Export leads when permitted.
- View assigned leads or all organisation leads according to the template.
- Cannot access owner-only team and permission-template management operations.

### Permission Enforcement

Permissions are checked on the backend for protected operations.

The backend retrieves the employee's currently assigned permission template when processing requests. Therefore, updating a template dynamically changes the permissions of employees assigned to it without requiring a new login.

## API Endpoints

Base URL:

`http://localhost:5000/api`

### Authentication – `/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register an owner account |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Get current authenticated user |

### Leads – `/leads`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/leads` | Get accessible leads |
| POST | `/leads` | Create a lead |
| GET | `/leads/search` | Search leads |
| GET | `/leads/export` | Export accessible leads as CSV |
| GET | `/leads/:id` | Get a lead |
| PUT | `/leads/:id` | Update a lead |
| DELETE | `/leads/:id` | Delete a lead |

### Permission Templates – `/permission-templates`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/permission-templates` | Get organisation templates |
| POST | `/permission-templates` | Create a permission template |
| PUT | `/permission-templates/:id` | Update a template |
| DELETE | `/permission-templates/:id` | Delete a template |

### Team – `/team`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/team` | Get organisation employees |
| POST | `/team` | Create a team member |

Protected endpoints require a valid JWT Bearer token. Owner-only endpoints additionally enforce owner authorisation.

## Security and Data Isolation

The application follows server-side authorisation rather than relying only on frontend restrictions.

- JWT authentication protects private routes.
- Passwords are hashed before database storage.
- Organisation IDs are derived from the authenticated user on protected operations.
- Database queries are scoped to the user's organisation.
- Employees cannot grant themselves additional permissions.
- Permission templates are restricted to their organisation.
- Lead visibility is enforced by backend middleware and query filtering.
- Owner-only operations reject employee requests.

## Testing and Validation

The following scenarios were validated during development:

- Owner and employee authentication.
- Lead CRUD operations.
- Lead search and CSV export.
- Team member creation and listing.
- Permission template creation and assignment.
- Dynamic permission updates.
- Assigned-only lead visibility.
- Employee restrictions on owner-only APIs.
- Cross-organisation data isolation.
- Dashboard statistics for owners and employees.

API testing was performed using Postman, along with manual frontend and backend validation.

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `NODE_ENV` | Application environment |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT signing |
| `CLIENT_URL` | Frontend URL for CORS |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

Never commit actual `.env` files, database credentials, or JWT secrets to GitHub.

## AI Usage

AI tools were used as development assistance for selected implementation tasks, debugging, code review, and documentation.

All implemented features were integrated and tested as part of the project development process.

## Future Improvements

- Automated backend and frontend test suites.
- Pagination for large lead datasets.
- More detailed dashboard analytics.
- Audit logs for permission and lead changes.
- Production deployment and monitoring.

## Author

Developed as a Full Stack Developer Intern take-home assignment.

**Project:** LeadZam – CRM Platform

**Version:** 1.0
