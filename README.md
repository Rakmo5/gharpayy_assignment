# Gharpayy Lead Management System MVP

This is a Minimum Viable Product (MVP) for the **Gharpayy Lead Management System**. It was built to demonstrate core system thinking and the implementation of a CRM specifically tailored to handling leads from various sources like WhatsApp, forms, and social media.

## 🚀 Tech Stack Highlights

- **Frontend**: React + Vite
- **Styling**: Tailwind CSS v4 (Premium Dark Mode UI)
- **Backend**: Node.js + Express
- **Database**: SQLite (via Prisma ORM) *Note: SQLite was used instead of PostgreSQL to assure a 1-click seamless local runner experience without needing Docker.*
- **Icons**: Lucide React

---

## 🏗️ System Architecture & Database Design

### Database Design (Prisma)
- **Agent**: Represents team members who handle leads.
- **Lead**: Represents a prospective customer. Contains `status` (pipeline stage), `source`, `ownerId` (Agent), and timestamps.
- **Visit**: Represents a scheduled property visit linked to a lead and agent.
- **Activity**: Represents timeline events for a lead (e.g. 'Stage updated to CONTACTED', 'Visit Scheduled').

### Architecture
The app features a decoupled architecture with a React frontend and Node.js backend.

```mermaid
graph TD
    %% Webhook Sources
    subgraph Lead Sources
        A[Website Form] -->|Webhook| E
        B[WhatsApp] -->|Webhook| E
        C[Social Media] -->|Webhook| E
        D[Manual Entry] -->|POST /api/leads| E
    end

    %% Backend Systems
    subgraph Express.js Backend
        E[API Gateway]
        F[Round-Robin Assigner]
        G[Pipeline Manager]
        H[Visit Scheduler]
        
        E --> F
        E --> G
        E --> H
    end

    %% Database
    subgraph Database
        I[(SQLite / PostgreSQL)]
        F <--> I
        G <--> I
        H <--> I
    end

    %% Frontend App
    subgraph React + Vite Frontend
        J[Dashboard View]
        K[Kanban/List Pipeline]
        L[Lead Details & Handoff]
        M[Agent Switcher Context]
        
        M --> J
        M --> K
        M --> L
        
        J <-->|GET /api/dashboard| E
        K <-->|GET /api/leads| E
        L <-->|PUT /api/leads/:id| E
    end
```

### Production Scalability
To easily scale this system for production:
1.  **Database**: Migrate the Prisma provider from `sqlite` to `postgresql`. Prisma makes this nearly seamless. A managed DB like AWS RDS or Supabase would be used.
2.  **Webhooks**: Instead of a manual simulated entry form, the `/api/leads` POST endpoint would serve as the actual webhook URL for Zapier/Make or custom integrations from WhatsApp Business APIs and Facebook Lead forms.
3.  **Authentication**: Add JWT-based Auth to secure endpoints and define Role-Based Access Control (Admin vs Agent views).
4.  **Queues**: Use a message broker like Redis + BullMQ for handling high volumes of incoming lead webhooks without blocking the main event loop.

---

## 📂 Project Folder Structure

```
gharpayy/
├── backend/                   # Node.js Express server
│   ├── prisma/                
│   │   ├── schema.prisma      # DB Schema & Models
│   │   └── dev.db             # SQLite DB file
│   ├── src/
│   │   └── index.ts           # Express server entry point & API route handlers
│   ├── package.json
│   └── tsconfig.json          # Server TS configuration
│
├── frontend/                  # Vite + React App
│   ├── src/
│   │   ├── components/        
│   │   │   └── Layout.tsx     # Global Sidebar UI Wrapper
│   │   ├── pages/             
│   │   │   ├── Dashboard.tsx  # Analytics overview
│   │   │   ├── LeadCapture.tsx# Simulated Lead Form
│   │   │   ├── LeadDetails.tsx# Timeline, Scheduler, Pipeline
│   │   │   └── LeadsTable.tsx # Grid view of all Leads
│   │   ├── services/
│   │   │   └── api.ts         # API helper fetching backend data
│   │   ├── App.tsx            # React Router definitions
│   │   ├── index.css          # Tailwind Directives & Theme
│   │   └── main.tsx           # React DOM Entry
│   ├── package.json
│   ├── tailwind.config.ts     
│   ├── tsconfig.json
│   └── vite.config.ts         # Vite build & Proxy configuration
└── README.md
```

---

## 💻 How to Run Locally

Because the project is split into two packages, you will need two terminal windows.

### 1. Start the Backend Server

Open your first terminal window and run:

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```
*The server will start on `http://localhost:5000`.*

### 2. Start the Frontend App

Open your second terminal window and run:

```bash
cd frontend
npm install
npm run dev
```
*The app will start on `http://localhost:5173`. Open this URL in your browser.*

### 3. Usage Guide
1. Upon loading the app, sample **Agents** are automatically seeded into the database for testing.
2. Go to **Leads Pipeline** -> **New Lead** to submit your first lead. It will be assigned to round-robin agent instantly.
3. Use the **Dashboard** and **Leads Table** to interact with the pipeline and schedule visits.
