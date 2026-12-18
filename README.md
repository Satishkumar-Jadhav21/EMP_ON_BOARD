# OnBoardPro — AI-Powered Employee Onboarding Platform

**OnBoardPro** is a full-stack employee onboarding management system built with **React (Vite)**, **.NET 8 Web API**, and **MySQL**. It streamlines the entire new-hire lifecycle—from candidate registration and AI resume ATS scoring to HR approval workflows, automated email credentials, task checklists, document verification, and an integrated **Google Gemini AI Copilot**.

---

## Live Deployment

- **Frontend (Vercel):** https://emp-on-board.vercel.app
- **Backend API (Render):** https://emponboard-backend.onrender.com
- **Database:** Aiven Cloud MySQL

---

## Key Features

### AI Capabilities
- **OnBoardPro AI Copilot (Google Gemini `gemini-3.5-flash-lite`):** An interactive, context-aware floating assistant available across both HR and Employee dashboards. It reads live user progress, pending tasks, and HR approval queues to draft welcome emails, generate role-specific onboarding checklists, and guide new hires step by step.
- **Automated ATS Resume Parsing (ApyHub):** Extracts skills and experience from uploaded PDF/DOCX resumes during candidate registration and computes an ATS compatibility score with actionable feedback for HR reviewers.

### HR Admin Portal
- **Dashboard & Analytics:** Real-time overview of total employees, active onboarding progress, completed onboardings, and pending document verifications.
- **Registration Approval Workflow:** Review candidate details, download resumes, view ATS feedback, and approve or reject applications with one click.
- **Automated Account & Email Provisioning:** Approving a candidate automatically generates a secure employee account with temporary credentials and delivers a formatted welcome email via **Brevo**.
- **Task & Document Management:** Assign onboarding tasks with due dates and priorities, verify or reject uploaded employee documents, and track completion progress.

### Employee Portal
- **Guided Onboarding Checklist:** View assigned tasks, track overall completion percentage, and mark tasks complete.
- **Document Upload Center:** Securely upload required onboarding documents (ID proofs, certificates, forms) stored in MySQL with real-time verification status.
- **Training Materials & HR Support:** Access onboarding resources, update personal profile details, change passwords, and communicate directly with HR.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router, Tailwind CSS, Axios, React Toastify |
| **Backend** | .NET 8 (ASP.NET Core Web API), Entity Framework Core, Pomelo MySQL, JWT Authentication |
| **Database** | MySQL 8 (Local MySQL / Aiven Cloud MySQL) |
| **AI & Integrations** | Google Gemini API (`gemini-3.5-flash-lite`), ApyHub Resume Parser API, Brevo Transactional Email API |
| **Deployment** | Vercel (Frontend), Render with Docker (Backend), Aiven (Database) |

---

## Project Structure

```text
EMP_ON_BOARD/
├── backend/
│   ├── Controllers/          # Auth, Employees, Registration, Tasks, Documents, Progress, Ai
│   ├── Data/                 # ApplicationDbContext (EF Core)
│   ├── DTOs/                 # Data Transfer Objects
│   ├── Models/               # User, Employee, RegistrationRequest, Document, OnboardingTask, etc.
│   ├── Repositories/         # Repository pattern interfaces & implementations
│   ├── Services/             # AuthHelper, EmailService (Brevo), ApyHubResumeParserService, ProgressUpdateService
│   ├── Dockerfile            # Multi-stage .NET 8 build for Render
│   └── Program.cs            # DI, JWT, CORS, MySQL & database initialization
├── frontend/
│   ├── src/
│   │   ├── components/       # ProtectedRoute, AiAssistant (AI Copilot), shared UI
│   │   ├── pages/
│   │   │   ├── Auth/         # Login, Register (with inline validation), ResetPassword
│   │   │   ├── HR/           # HR Dashboard, Employee CRUD, TaskManager, DocumentVerifier, RegistrationManager
│   │   │   └── Employee/     # Employee Dashboard, TaskChecklist, UploadDocuments, TrainingMaterial, Profile
│   │   └── services/         # Axios API client & authService
│   └── vercel.json           # SPA routing rewrites
└── EmployeeOn.sln
```

---

## Local Development Setup

### Prerequisites
- [.NET 8 SDK](https://microsoft.com)
- [Node.js 18+](https://nodejs.org)
- [MySQL Server 8.0+](https://mysql.com)

### 1. Clone the Repository
```bash
git clone https://github.com/Satishkumar-Jadhav21/EMP_ON_BOARD.git
cd EMP_ON_BOARD
```

### 2. Configure & Run the Backend
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create `appsettings.Development.json` (ignored by Git) with your local credentials:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=localhost;Port=3306;Database=employeeonboarding;User=root;Password=YOUR_MYSQL_PASSWORD;"
     },
     "AppSettings": {
       "Token": "REPLACE_WITH_A_RANDOM_SECRET_KEY_AT_LEAST_64_CHARACTERS_LONG_FOR_HMAC_SHA512"
     },
     "ApyHub": {
       "ApiToken": "YOUR_APYHUB_API_TOKEN"
     },
     "Gemini": {
       "ApiKey": "YOUR_GEMINI_API_KEY"
     },
     "EmailSettings": {
       "FromEmail": "your-verified-sender@example.com",
       "FromName": "OnBoardPro HR",
       "BaseUrl": "http://localhost:5173",
       "BrevoApiKey": "YOUR_BREVO_API_KEY"
     }
   }
   ```
3. Start the API:
   ```bash
   dotnet run --launch-profile http
   ```
   The database schema and default HR admin user (`admin` / `admin123`) are created automatically on first startup.

### 3. Configure & Run the Frontend
1. Open a new terminal and navigate to `frontend`:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env` file in `frontend/`:
   ```env
   VITE_API_URL=http://localhost:5148/api
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

---

## Environment Variables (Production)

### Backend (Render)

| Variable | Description |
| :--- | :--- |
| `ConnectionStrings__DefaultConnection` | MySQL connection string (`Server=...;Port=...;Database=defaultdb;User=...;Password=...;SslMode=Required;`) |
| `AppSettings__Token` | JWT signing secret key (minimum 64 characters for `HMAC-SHA512`) |
| `Gemini__ApiKey` | Google Gemini API key for the AI Copilot |
| `ApyHub__ApiToken` | ApyHub API token for resume parsing & ATS scoring |
| `EmailSettings__BrevoApiKey` | Brevo transactional email API key |
| `EmailSettings__FromEmail` | Verified sender email address in Brevo |
| `EmailSettings__BaseUrl` | Deployed frontend URL (`https://emp-on-board.vercel.app`) |

### Frontend (Vercel)

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Deployed backend API base URL (`https://emponboard-backend.onrender.com/api`) |

---

## License

This project is open-source and available under the [MIT License](LICENSE).
