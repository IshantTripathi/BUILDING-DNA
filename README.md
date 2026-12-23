# Building DNA (Civic Infrastructure Lifecycle & Inspection Platform)

**Building DNA** is a production-grade digital identity, structural monitoring, and lifecycle management platform for civic and municipal infrastructure. Every structure in the registry receives a permanent **Digital Building Passport**, complete with an immutable identifier, public QR verification code, verified construction history, inspection logs, preventive maintenance records, and sensor session telemetry. 
    
---     
           
## Key Capabilities
 
- **Digital Building Identity**: Unique Building IDs (e.g. `BLD-0001`) with public QR code profiles (`/p/:buildingId`) accessible to citizens, tenants, and first responders without login.
- **Municipal Notice & Action System**: Automated trigger engine that detects non-compliance across 5 distinct municipal rules:
  1. *Inspection Overdue*: Automatically flags buildings with overdue annual or structural reviews.
  2. *Defect Findings*: Creates remedial action notices upon unsatisfactory inspection reports.
  3. *Instrument Reading Breaches*: Generates prototype threshold review notices when vibration, tilt, or moisture exceed benchmark norms.
  4. *Maintenance Overdue*: Monitors pending corrective tasks and escalates overdue tickets.
  5. *Fire & Life Safety Overdue*: Enforces mandatory fire safety audit frequency.
- **Portable Sensor Node Telemetry**: Prototype logging for 3-axis vibration (peak acceleration, RMS), tilt angle, ambient temperature, humidity, and crack displacement. Recorded readings are evaluated against prototype baseline limits with responsible, evidence-based reporting.
- **Role-Based Multi-User Access**:
  - **Administrator**: Full jurisdiction over building registration, user roles, notices, and system logs.
  - **Inspector**: Field logging for on-site structural reviews, checklists, findings, and notice generation.
  - **Facility Manager**: Maintenance request tracking, vendor assignment, and corrective action closure.
  - **Public Citizen / Tenant**: Unauthenticated verification of building safety clearances, occupancy status, and digital passports via QR code scan.
- **Hybrid Data Layer (Cloud & Offline Demo)**: Built with an enterprise repository pattern (`src/repositories/`). Automatically connects to Supabase PostgreSQL when cloud credentials are provided, or falls back seamlessly to a high-fidelity LocalStorage Demo Mode with pre-seeded municipal buildings.
- **Production-Ready Deployment**: Configured for Vercel with single-page application (SPA) rewrite rules and edge caching headers.

---

## Technology Architecture

| Layer | Technology |
|---|---|
| **Frontend Framework** | React 19, TypeScript 5, Vite 8 |
| **Styling & Design System** | Tailwind CSS, Lucide React (Civic Light Theme) |
| **Navigation & Routing** | React Router v7 |
| **Visualization & Charts** | Recharts (Structural telemetry & analytics) |
| **Cloud Database & Auth** | Supabase (PostgreSQL 15, Auth, Row Level Security) |
| **Deployment & Hosting** | Vercel (SPA rewrite configuration via `vercel.json`) |

---

## Project Structure

```
├── .env.example                     # Reference environment variables
├── vercel.json                      # Vercel SPA routing and header configuration
├── supabase/
│   └── schema.sql                   # Complete PostgreSQL schema, tables, RLS & triggers
├── src/
│   ├── auth/                        # Authentication context, provider, and protected routes
│   │   ├── AuthProvider.tsx         # Unified Supabase Auth + Demo Mode session provider
│   │   ├── ProtectedRoute.tsx       # Route guard with permission checks
│   │   └── index.ts
│   ├── components/
│   │   ├── building/                # Building cards, forms, filters, QR code, sensor widgets
│   │   ├── common/                  # Skeletons, loaders, error boundaries, badge components
│   │   ├── layout/                  # AppShell, Topbar (with notice bell), Sidebar, Footer
│   │   └── notices/                 # Notice detail modals, review dialogs, badge chips
│   ├── data/                        # Seed data for municipal buildings, inspections, and events
│   ├── lib/
│   │   └── supabase.ts              # Supabase client singleton with graceful fallback detection
│   ├── pages/                       # Application views (Dashboard, Registry, Detail, Notices, Auth)
│   ├── repositories/                # Data repository layer (Supabase cloud + LocalStorage fallback)
│   │   ├── buildingRepository.ts    # Building data persistence
│   │   ├── noticeRepository.ts      # Notice persistence & duplicate prevention
│   │   └── types.ts
│   ├── services/                    # Business logic
│   │   ├── noticeService.ts         # 5 automated triggers & notice state transitions
│   │   ├── notificationService.ts   # In-app alert dispatch & cloud email queueing hook
│   │   ├── storageService.ts        # LocalStorage storage management & seeding
│   │   └── activityService.ts       # Audit logging for civic operations
│   └── types/                       # Strict TypeScript interfaces & models
```

---

## Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation

1. Clone the repository and install dependencies:
   ```bash
   git clone <repo-url>
   cd "BUILDING DNA"
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

By default, the platform boots in **Demo Mode (Local Storage)**. You can immediately log in using pre-configured mock credentials or test registration.

---

## Configuring Supabase Cloud

To connect Building DNA to a live Supabase project:

1. Create a project at [supabase.com](https://supabase.com).
2. Navigate to **SQL Editor** in the Supabase dashboard.
3. Open `supabase/schema.sql` from this repository and run the entire script. It provisions:
   - `profiles` table linked to `auth.users` with automatic role-assignment trigger (`handle_new_user`).
   - `buildings`, `inspections`, `maintenance`, `lifecycle_events`, `sensor_sessions`, `sensor_readings`, `notices`, and `documents` tables.
   - Row Level Security (RLS) policies allowing public read on buildings and documents, and role-gated access for inspectors and administrators.
4. Copy your project credentials into `.env`:
   ```bash
   cp .env.example .env
   ```
5. Set your Supabase URL and anon key:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   VITE_APP_NAME="Building DNA"
   ```
6. Restart your development server (`npm run dev`). The environment badge in the footer will automatically update to **Supabase Cloud Connected**.

---

## Deploying to Vercel

1. Push your repository to GitHub or GitLab.
2. Import the project into [Vercel](https://vercel.com).
3. In **Project Settings** > **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_NAME`
4. The included `vercel.json` ensures that all client-side paths (`/dashboard`, `/notices`, `/buildings/:id`, `/p/:id`, `/login`) correctly route to `index.html`.
5. Deploy.

---

## Municipal Notice & Trigger System

Building DNA continuously monitors building health records through `noticeService.ts`. Notice generation respects **duplicate prevention**—if an active, unresolved notice already exists for the same building and trigger type, redundant notices are suppressed.

| Trigger | Condition | Generated Notice |
|---|---|---|
| **Annual Inspection Overdue** | Current date > `nextInspectionDate` | High priority notice prompting mandatory inspection scheduling. |
| **Inspection Defect Findings** | Inspection result logged as `Action Required` or `Fail` | Urgent notice referencing specific inspector findings. |
| **Sensor Prototype Threshold Breach** | Vibration RMS > 0.08g, Tilt > 1.2°, or Crack > 0.3mm | Technical review notice advising secondary sensor audit. |
| **Overdue Maintenance Task** | Maintenance status is `Pending` or `In Progress` past scheduled date | Escalation notice to facility supervisor. |
| **Fire & Life Safety Overdue** | Last fire safety audit > 365 days ago | Compliance notice for life-safety certification. |

---

## Engineering & Responsible Terminology Standard

In adherence with structural engineering guidelines and civic computing standards:
- Sensor metrics are explicitly documented as **"Instrument readings"** and **"Prototype threshold status"**.
- The system never claims absolute structural failure or safety certification based on prototype sensor nodes alone; physical engineering inspections by licensed professionals remain authoritative.
- Visual styling adheres to a clean, high-contrast light theme suited for municipal offices, inspection field tablets, and public transparency kiosks.
