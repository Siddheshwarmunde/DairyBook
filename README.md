# 🥛 DairyBook

### Multi-Tenant Dairy Management SaaS

DairyBook is a full-stack dairy management application designed as a **multi-tenant SaaS platform**.

The system allows a central **Platform Administrator** to manage multiple dairy businesses, while each dairy operates independently with tenant-isolated customers, animals, milk collection, sales, payments, and reports.

---

## 🚀 Overview

DairyBook was built to implement practical SaaS and full-stack engineering concepts including:

- Multi-tenant architecture
- JWT authentication
- Role-based access control
- Tenant data isolation
- Platform administration
- Tenant lifecycle management
- REST API development
- PostgreSQL database design
- Prisma ORM
- Business dashboards
- Reporting
- Request validation
- Secure password handling

---

## 🏗️ Architecture

```text
                         DairyBook SaaS
                               |
                 +-------------+-------------+
                 |                           |
          Platform Admin                Tenant Admin
                 |                           |
        Tenant Management             Dairy Operations
                                             |
                  +--------------------------+--------------------------+
                  |             |             |            |           |
              Customers      Animals      Milk        Sales       Payments
                                           Collection
                                              |
                                           Reports
Multi-Tenant Data Architecture
                    PostgreSQL
                        |
        +---------------+---------------+
        |                               |
    Tenant A                         Tenant B
        |                               |
   Customers                       Customers
   Animals                         Animals
   Milk Records                    Milk Records
   Sales                           Sales
   Payments                        Payments

Each tenant-owned business record is associated with its tenant.

Tenant authorization ensures that users can only access resources belonging to their authorized tenant.

🛠️ Technology Stack
Frontend
Technology	Purpose
Next.js 16	Frontend framework
React	UI development
TypeScript	Type safety
Tailwind CSS	UI styling
Next.js App Router	Application routing
Backend
Technology	Purpose
NestJS 11	Backend framework
TypeScript	Type-safe backend development
REST API	Client-server communication
Passport.js	Authentication integration
JWT	Authentication
bcrypt	Password hashing
class-validator	Request validation
Database
Technology	Purpose
PostgreSQL	Relational database
Prisma ORM	Database access and type safety
Prisma Migrations	Database schema versioning
Prisma Seed	Development data
Development Tools
Node.js
pnpm
Git
GitHub
Jest
Supertest
ESLint
Prettier
PowerShell
🔐 Authentication & Authorization

DairyBook implements JWT-based authentication with role-based authorization.

Authentication Flow
User
  |
  | Email + Password
  v
POST /auth/login
  |
  v
Validate Credentials
  |
  v
Generate JWT
  |
  v
Access Token
  |
  v
GET /auth/me
  |
  +-----------------------+
  |                       |
  v                       v
Platform Admin        Tenant Admin
  |                       |
  v                       v
/platform                  /
Roles
Role	Access
Platform Admin	Platform and tenant management
Tenant Admin	Own tenant operations

The backend protects routes using:

JWT Authentication Guard
Roles Guard
Passport JWT Strategy
Tenant membership validation
🏢 Multi-Tenant Architecture

The application separates platform-level administration from tenant-level business operations.

Example:

Platform
│
├── Anand Dairy
│   ├── Customers
│   ├── Animals
│   ├── Milk Collections
│   ├── Milk Sales
│   ├── Payments
│   └── Reports
│
└── Bharat Dairy
    ├── Customers
    ├── Animals
    ├── Milk Collections
    ├── Milk Sales
    ├── Payments
    └── Reports

A tenant administrator can only operate on data belonging to their authorized tenant.

Tenant Lifecycle
TRIAL
  |
  v
ACTIVE
  |
  v
SUSPENDED

The platform administrator can suspend a tenant.

When a tenant is suspended, the backend prevents tenant access.

Example response:

{
  "message": "Tenant account is suspended",
  "error": "Unauthorized",
  "statusCode": 401
}
📊 Main Features
Platform Administration
Platform administrator login
Platform dashboard
Tenant listing
Tenant creation
Tenant details
Tenant status management
Tenant suspension
Tenant reactivation
Dairy Management
Customer management
Animal management
Milk collection
Milk sales
Payment tracking
Outstanding balances
Dairy dashboard
Reporting
Daily reports
Monthly reports
Customer reports
Customer sales reports
Milk collection reports
Payment reports
📦 Application Modules
Authentication
    |
    +── Login
    +── JWT
    +── Current User
    +── Role Detection

Platform
    |
    +── Tenant Management
    +── Tenant Status
    +── Platform Authorization

Tenant
    |
    +── Dashboard
    +── Customers
    +── Animals
    +── Milk Collection
    +── Milk Sales
    +── Payments
    +── Reports
🔌 REST API
Authentication
POST /auth/login
GET  /auth/me
Platform
GET    /platform/tenants
GET    /platform/tenants/:id
POST   /platform/tenants
PATCH  /platform/tenants/:id
Tenant
GET /tenant/me
GET /tenant/dashboard
Customers
GET    /tenant/customers
GET    /tenant/customers/:id
GET    /tenant/customers/:id/outstanding
GET    /tenant/customers/:id/ledger
POST   /tenant/customers
PATCH  /tenant/customers/:id
DELETE /tenant/customers/:id
Animals
GET    /tenant/animals
GET    /tenant/animals/:id
POST   /tenant/animals
PATCH  /tenant/animals/:id
DELETE /tenant/animals/:id
Milk Collection
GET    /tenant/milk-collections
GET    /tenant/milk-collections/:id
POST   /tenant/milk-collections
PATCH  /tenant/milk-collections/:id
DELETE /tenant/milk-collections/:id
Milk Sales
GET    /tenant/milk-sales
GET    /tenant/milk-sales/:id
POST   /tenant/milk-sales
PATCH  /tenant/milk-sales/:id
DELETE /tenant/milk-sales/:id
Payments
GET    /tenant/payments
GET    /tenant/payments/:id
POST   /tenant/payments
PATCH  /tenant/payments/:id
DELETE /tenant/payments/:id
Reports
GET /tenant/reports/daily
GET /tenant/reports/monthly
GET /tenant/reports/customer/:customerId
🖥️ Screenshots
Login

Platform Dashboard

Platform Tenant Management

Tenant Dashboard

Dashboard Overview

Customers

Animals

Milk Collection

Milk Sales

Payments

Reports

Reports Overview

Monthly Reports

Customer Report

Customer Sales Report

📁 Project Structure
DairyBook/
│
├── apps/
│   │
│   ├── api/
│   │   │
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   │
│   │   └── src/
│   │       ├── auth/
│   │       ├── platform/
│   │       ├── tenant/
│   │       ├── prisma/
│   │       ├── app.controller.ts
│   │       ├── app.module.ts
│   │       └── main.ts
│   │
│   └── web/
│       │
│       └── src/
│           ├── app/
│           │   ├── login/
│           │   ├── platform/
│           │   ├── customers/
│           │   ├── animals/
│           │   ├── milk-collections/
│           │   ├── milk-sales/
│           │   ├── payments/
│           │   └── reports/
│           │
│           └── lib/
│
├── screenshots/
│
├── README.md
├── package.json
├── pnpm-lock.yaml
└── .gitignore
⚙️ Local Development
Prerequisites

Make sure the following are installed:

Node.js
pnpm
PostgreSQL
Git

Check versions:

node --version
pnpm --version
git --version
psql --version
1. Clone Repository
git clone <YOUR-GITHUB-REPOSITORY-URL>
cd DairyBook
2. Install Dependencies
pnpm install
3. Configure Environment Variables

Create the required environment files locally.

Backend
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/dairybook"
JWT_SECRET="your-development-secret"
Frontend
NEXT_PUBLIC_API_URL="http://localhost:3001"

Do not commit real environment variables or secrets to GitHub.

4. Generate Prisma Client
pnpm --dir apps/api exec prisma generate
5. Run Database Migrations
pnpm --dir apps/api exec prisma migrate deploy

For local schema development:

pnpm --dir apps/api exec prisma migrate dev
6. Seed Development Data
pnpm --dir apps/api exec prisma db seed

The seed creates development roles, users, and tenant data.

7. Start Backend

Open a terminal:

pnpm --dir apps/api start:dev

Backend:

http://localhost:3001

Database health endpoint:

http://localhost:3001/health/database
8. Start Frontend

Open another terminal:

pnpm --dir apps/web dev

Frontend:

http://localhost:3000

Login:

http://localhost:3000/login
🧪 Verification

The application was verified through:

REST API testing
Browser testing
JWT authentication testing
Platform authorization testing
Tenant authorization testing
Tenant isolation testing
Tenant suspension testing
Dashboard testing
Reporting testing
PostgreSQL connectivity testing
Prisma migration testing
Backend production build
Frontend production build
Backend Build
pnpm --dir apps/api run build
Frontend Build
pnpm --dir apps/web build
🔒 Security

Implemented security controls include:

JWT authentication
bcrypt password hashing
Role-based access control
Protected API routes
Tenant membership validation
Tenant-aware resource access
Tenant suspension enforcement
DTO request validation
Environment-based secrets
.env exclusion through .gitignore
🎯 Engineering Highlights
Multi-Tenant SaaS

Designed the system around platform-level and tenant-level responsibilities.

Role-Based Access Control

Implemented separate authorization paths for:

Platform Admin
Tenant Admin
Tenant Isolation

Tenant-specific resources are checked against the authenticated user's tenant context.

Tenant Lifecycle

Implemented tenant states:

TRIAL → ACTIVE → SUSPENDED
Authentication

Implemented:

Login
  ↓
JWT
  ↓
JWT Strategy
  ↓
Authentication Guard
  ↓
Role Guard
  ↓
Protected Resource
Database

Used PostgreSQL with Prisma for:

Relational data modeling
Database migrations
Type-safe queries
Seed data
Tenant relationships
Full-Stack Integration

The Next.js frontend communicates with the NestJS REST API using authenticated HTTP requests.

🧠 Key Technical Concepts Demonstrated

This project demonstrates practical implementation of:

Full-stack TypeScript development
REST API architecture
JWT authentication
Role-based authorization
Multi-tenant SaaS architecture
Tenant data isolation
PostgreSQL relational modeling
Prisma ORM
Database migrations
DTO validation
Password hashing
API error handling
Frontend role-based routing
Business reporting
Modular backend architecture
🚧 Future Improvements

Potential production improvements include:

Automated unit and integration test coverage
End-to-end testing
Swagger / OpenAPI documentation
Refresh token rotation
Password reset
Email verification
Multi-factor authentication
Audit logging
Rate limiting
Docker deployment
CI/CD pipeline
Cloud deployment
Centralized logging
Monitoring and alerting
Subscription and billing
Advanced analytics
👨‍💻 Author
Siddheshwar Munde

Software / QA Automation Engineer

Areas of interest:

Software Engineering
QA Automation
API Testing
Backend Development
Cloud & DevOps
Secure Application Development
⭐ Project Objective

DairyBook was developed as a practical full-stack project to understand and implement real-world SaaS architecture.

The project combines:

Authentication
      ↓
Authorization
      ↓
Multi-Tenancy
      ↓
Tenant Isolation
      ↓
Business APIs
      ↓
Database Design
      ↓
Dashboards
      ↓
Reporting
      ↓
Platform Administration

The architecture is designed so that the application can be extended toward a production SaaS platform.

```
