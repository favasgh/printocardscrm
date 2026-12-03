# PRINTO ERP-CRM | Printo Cards & Technologies & PACTO

[![ISO 9001:2015 Certified](https://img.shields.io/badge/ISO-9001%3A2015%20Certified-emerald.svg)](https://printocards.com)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-blue.svg)](https://printocards.com)
[![Platform: Node.js + React](https://img.shields.io/badge/Stack-MERN%20Modular-orange.svg)](https://printocards.com)
[![Windows 11 Native](https://img.shields.io/badge/Windows-Compatible-0078D6.svg)](https://printocards.com)

**PRINTO ERP-CRM** is a production-grade, modular business management platform built like **Zoho One / Odoo** for **Printo Cards & Technologies (Printocards)**, based in Kozhikode, Kerala, and its wholesale blank PVC card sub-brand **PACTO**.

The platform unifies 12 departments, multi-tier RBAC permissions, complete order lifecycles (Lead → Quotation → Order → Design → Production Job Cards → QC → Dispatch → GST Invoices → Ledger), bilingual messaging (English & Malayalam Unicode), background throttled WhatsApp automation, and custom BI reports.

---

## 🏗 System Architecture & Tech Stack

- **Frontend**:
  - React.js (pure JavaScript JSX, no TypeScript), Vite 5, Tailwind CSS
  - React Router DOM, Axios, Lucide React, Recharts
  - Progressive Web App (PWA) installable shell (`manifest.json` & `sw.js`)
  - Zoho/Odoo SaaS Theme: Navy (`#1A1A2E`), Orange (`#F26622`), Lime (`#CBDB3A`), Charcoal (`#2B2B2B`)
  - Fonts: Titillium Web (Headings), Montserrat, Open Sans, Manjari (Malayalam Unicode)
- **Backend**:
  - Node.js (v20+ / v24+), Express.js (modular architecture per app module)
  - MongoDB with Mongoose (strict schemas, indexes, virtuals)
  - Real-time: Socket.IO Gateway for instant notifications and status broadcasts
  - Auth & Security: Dual JWT (short-lived access + refresh tokens in HttpOnly cookies), bcrypt, express-rate-limit, Helmet
- **Data Access & Scope Engine**:
  - RBAC permission matrix: Module × Action (`VIEW`, `CREATE`, `EDIT`, `DELETE`, `EXPORT`, `IMPORT`, `APPROVE`, `ASSIGN`)
  - Data Scopes enforced at database query level: `OWN`, `TEAM`, `DEPARTMENT`, `ALL`
  - Field-level redaction: `costPrice` and supplier margins restricted to Accounts & Management.

---

## 🏢 12 Supported Departments

1. **Management & Executive Leadership**
2. **Sales (Domestic & GCC)**
3. **Telemarketing**
4. **Digital Marketing (Meta Ads & Campaigns)**
5. **Design Desk (Artwork & Proofing)**
6. **Production Floor (Job Cards, Presses & Encoders)**
7. **Quality Control (QC Checklists & Rework)**
8. **Dispatch & Logistics (Packing Lists & Challans)**
9. **Purchase & Inventory (Vendors & Warehouses)**
10. **Accounts & Billing (GST Invoices & Aging)**
11. **Human Resources (Attendance & Leaves)**
12. **Customer Support (Helpdesk Tickets & SLAs)**

---

## 🚀 Windows Quickstart Setup

### Prerequisites
1. **Node.js** (v18.x, v20.x, or v24.x) installed on Windows.
2. **MongoDB Community Server** (v6.x or v7.x) running locally as a Windows Service (`mongodb://127.0.0.1:27017/printo_erp`).
3. **Git** for Windows (optional).

### Option 1: 1-Click Launch (Recommended)
Simply double-click:
```cmd
start-all.bat
```
This automatically starts:
- The Backend server on `http://localhost:5000`
- The React Vite Frontend on `http://localhost:5173` (or `5174`)

### Option 2: Manual Terminal Commands

#### 1. Backend Setup
```powershell
cd backend
npm install
npm run seed:all    # Seeds departments, roles, employees, catalog & demo records
npm start           # Starts server on http://localhost:5000
```

#### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev         # Launches Vite dev server on http://localhost:5173
```

---

## 🔑 Default Seed Login Credentials

All users share the default password: **`Printo@123`**

| Role / Designation | Employee Name | Email Login | Department | Access Level |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin / MD** | Favas | `favas@printocards.com` | Management | Full Universal Access |
| **Sales Head** | Rahul Nair | `rahul.sales@printocards.com` | Sales | Department Scope |
| **Telemarketing Lead** | Anjali Krishnan | `anjali.tele@printocards.com` | Telemarketing | Team Scope |
| **Senior Designer** | Vishnu Mohan | `vishnu.design@printocards.com` | Design | Design Desk Scope |
| **Production Supervisor**| Manoj Kumar | `manoj.prod@printocards.com` | Production | Floor Job Cards |
| **QC Lead Inspector** | Deepa Menon | `deepa.qc@printocards.com` | Quality Control | QC Inspection |
| **Dispatch In-charge** | Arun Prasad | `arun.dispatch@printocards.com` | Dispatch/Logistics | Packing & Courier |
| **Accounts Manager** | Suresh Babu | `suresh.accounts@printocards.com` | Accounts | GST Billing & Ledgers |
| **Purchase Officer** | Harish V | `harish.purchase@printocards.com` | Purchase | Vendors & POs |
| **Support Helpdesk** | Sneha R | `sneha.support@printocards.com` | Customer Support | Ticket Helpdesk |

*(Use the top bar "Role Switcher" dropdown in development mode to instantly switch between roles with 1 click).*

---

## 🌐 Full Malayalam Unicode Support

The system natively renders Malayalam Unicode for customer communication, job instructions, and WhatsApp templates using Google's **Manjari** font:
- Example: `പ്രിന്റോ കാർഡ്സ് & ടെക്നോളജീസ് - കോഴിക്കോട്`
- Click the "മലയാളം (Unicode)" toggle on any WhatsApp template or quote to generate Malayalam customer previews.

---

## 🧪 Automated Verification Test Suites

PRINTO ERP-CRM includes 9 automated end-to-end test suites verifying every layer:

```powershell
node backend/test-phase1.js   # 17 tests: Auth, RBAC, Data Scopes, Auditing
node backend/test-phase2.js   # 13 tests: Leads, Follow-ups, Customers, Tasks
node backend/test-phase3.js   # 12 tests: Catalog, Inventory, Quotations, Orders
node backend/test-phase4.js   # 15 tests: Design, Production Job Cards, QC, Dispatch
node backend/test-phase5.js   # 14 tests: GST Invoices, Payments, Vendors, POs
node backend/test-phase6.js   # 14 tests: Campaigns, Click-to-WhatsApp, Helpdesk
node backend/test-phase7.js   # 13 tests: Workflows, Approvals, HR & Targets
node backend/test-phase8.js   # 20 tests: Custom Reports & Department BI Analytics
node backend/test-phase9.js   # 14 tests: WhatsApp Web Automation & Anti-ban Throttling
```
**Total: 119/119 automated assertions passing.**

---

## 📦 Automated Database Backups

To create an instant, timestamped JSON snapshot of all 36 MongoDB collections:
```cmd
backup.bat
```
Backups are archived in `backend/backups/backup-<timestamp>/` with an automated manifest file.

---

## 🐳 Production VPS Deployment (Docker Compose)

For cloud VPS deployment (Ubuntu, Debian, or Windows Server):

```bash
# 1. Clone repo to server
git clone <repo-url> printo-erp
cd printo-erp

# 2. Build and launch all 3 containers (MongoDB, Backend, Nginx Frontend)
docker compose up -d --build

# 3. Seed initial database inside container
docker exec -it printo-backend npm run seed:all

# 4. Access live application on http://your-vps-ip
```

---

## 📄 License & Proprietary Rights

Copyright © 2026 **Printo Cards & Technologies (Printocards)** & **PACTO**. All rights reserved. Kozhikode, Kerala, India.
