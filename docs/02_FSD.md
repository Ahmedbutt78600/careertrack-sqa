# Functional Specification Document (FSD)

**Project Title:** CareerTrack — Job Application & Resume Tracking System  
**Document Version:** 1.0  
**Date:** December 27, 2026  
**Related Document:** [01_BRD.md](./01_BRD.md)  

---

## 1. Purpose

This Functional Specification Document (FSD) translates the business requirements from the BRD into detailed technical, functional, API, database, UI, and automated testing specifications for **CareerTrack**. It is written to be clear and easy for both developers and evaluators to trace during code review, automated testing, and viva evaluation.

---

## 2. System Architecture

```mermaid
flowchart LR
    User["Browser (User / Evaluator)"] --> FE["Frontend: React + Vite + Tailwind CSS\n(http://localhost:5173)"]
    FE -->|"REST JSON + JWT Bearer Token"| BE["Backend API: Node.js + Express.js\n(http://localhost:4000/api)"]
    BE --> DB["SQLite Database\n(Node.js built-in node:sqlite)"]
    BE --> FS["Local File Storage\n(server/uploads/)"]
    Tests1["Vitest + Supertest\n(Unit & API Tests)"] --> BE
    Tests2["Playwright\n(E2E Browser Tests)"] --> FE
    Tests3["Postman Collection\n(Automated Assertions)"] --> BE
```

### Key Technology Choices (Why This Stack?)
- **React + Vite + Tailwind CSS:** Fast, clean, responsive UI with minimal boilerplate; deployed live on **Vercel** (`vercel.json` SPA rewrites) with built-in Demo Mode fallback for instant live preview, plus optional Render backend blueprint (`render.yaml`).
- **Node.js + Express.js:** Simple, industry-standard REST APIs that are easy to inspect and test in Postman and Supertest.
- **Built-in SQLite (`node:sqlite`):** Zero external database server required; automatically creates tables and seeds demo data on startup (`server/data/careertrack.db`). Works cleanly on Windows with Node 24.
- **Vitest + Supertest:** Fast automated unit and API integration testing with coverage reports.
- **Playwright:** Modern automated E2E browser testing with visual HTML report, screenshots, and failure traces.
- **Postman Collection:** Ready-to-run API test suite with automated `pm.test(...)` scripts.

---

## 3. User Roles & Permissions

| Feature / Action | Job Seeker (`seeker`) | Recruiter / Admin (`recruiter`) |
|---|---|---|
| Register / Login / Logout | Yes | Yes |
| View Dashboard (own stats / pipeline stats) | Yes (own data) | Yes (global hiring stats) |
| Browse, Search & Filter Open Jobs | Yes | Yes |
| Upload / Manage / Delete Own Resumes | Yes | No |
| Save (Bookmark) & Apply to Jobs | Yes | No |
| View & Move Own Applications (Kanban) | Yes | No |
| Create / Edit / Close / Delete Job Listings | No | Yes |
| View Applicants & Update Application Stage | No | Yes |

### Pre-Seeded Demo Accounts (For Evaluation & Testing)
| Role | Email | Password |
|---|---|---|
| **Job Seeker** | `seeker@careertrack.test` | `Password123!` |
| **Recruiter / Admin** | `recruiter@careertrack.test` | `Password123!` |

---

## 4. Database Schema (Entity-Relationship Diagram)

```mermaid
erDiagram
    USERS ||--o{ RESUMES : "uploads"
    USERS ||--o{ APPLICATIONS : "submits"
    USERS ||--o{ SAVED_JOBS : "bookmarks"
    USERS ||--o{ JOBS : "posts (recruiter)"
    JOBS ||--o{ APPLICATIONS : "receives"
    JOBS ||--o{ SAVED_JOBS : "is saved in"
    RESUMES ||--o{ APPLICATIONS : "attached to"

    USERS {
        int id PK
        string full_name
        string email UK
        string password_hash
        string role "seeker | recruiter"
        string headline
        string created_at
    }

    RESUMES {
        int id PK
        int user_id FK
        string title
        string version_label
        string skills_tags
        string original_name
        string stored_filename
        string mime_type
        int file_size
        int is_default
        string created_at
    }

    JOBS {
        int id PK
        int posted_by FK
        string title
        string company
        string location
        string job_type "Full-time | Part-time | Internship | Remote"
        string category
        string salary_range
        string description
        string requirements
        string status "open | closed"
        string created_at
    }

    APPLICATIONS {
        int id PK
        int job_id FK
        int user_id FK
        int resume_id FK
        string status "saved | applied | interview | offer | rejected"
        string cover_note
        string notes
        string interview_date
        string applied_at
        string updated_at
    }

    SAVED_JOBS {
        int id PK
        int user_id FK
        int job_id FK
        string created_at
    }
```

---

## 5. Detailed Functional Requirements

| ID | Module | Function Description | Key Inputs & Validation | Expected Output | BR Link |
|---|---|---|---|---|---|
| **FR-01** | Auth | **User Registration** | Full name (min 2 chars), valid unique email, password (min 8 chars), role (`seeker` or `recruiter`) | Creates user with bcrypt-hashed password, returns JWT token + user profile (`201 Created`) | BR-01 |
| **FR-02** | Auth | **User Login & Session** | Email, password | Validates hash; returns JWT token (`200 OK`) or `401 Unauthorized` on invalid credentials | BR-01 |
| **FR-03** | Auth | **Role-Based Access Control** | JWT Bearer token header | Blocks unauthorized (`401`) and wrong-role requests (`403 Forbidden`) | BR-01 |
| **FR-04** | Resumes | **Upload Resume** | Title (required), version label, tags, file (`.pdf`, `.doc`, `.docx`, `.txt`, max 5 MB) | Saves file securely with UUID name, inserts DB row; first upload auto-set as default (`201 Created`) | BR-02 |
| **FR-05** | Resumes | **Manage Resumes** | List, set default, download, delete | Updates default atomically; prevents deleting another user's resume (`403`/`404`) | BR-02 |
| **FR-06** | Jobs | **Search & Filter Jobs** | Query `q` (title/company/desc), `location`, `job_type`, `category`, `status` | Returns filtered job list + whether current user saved/applied (`200 OK`) | BR-03 |
| **FR-07** | Jobs | **Save / Unsave Job** | `jobId` | Toggles job bookmark in `saved_jobs` table (`200 OK`) | BR-03 |
| **FR-08** | Jobs | **Recruiter Job CRUD** | Title, company, location, job_type, category, salary_range, description, status | Recruiter creates/edits/closes/deletes jobs; invalid fields return `400 Bad Request` | BR-06 |
| **FR-09** | Applications | **Apply to Job** | `jobId`, `resumeId` (owned by user, optional if saved), `cover_note` | Creates application with status `applied`; prevents duplicate application (`409 Conflict`); blocks closed jobs (`400 Bad Request`) | BR-04 |
| **FR-10** | Applications | **Track & Update Status (Kanban)** | Status enum (`saved`, `applied`, `interview`, `offer`, `rejected`), `notes`, `interview_date` | Updates status & `updated_at` timestamp; validates enum values (`400 Bad Request`) | BR-05 |
| **FR-11** | Applications | **Recruiter Applicant Pipeline** | Filter applicants by `jobId` or `status`, update stage | Returns candidate details + resume link; recruiter can move candidate stage | BR-06 |
| **FR-12** | Dashboard | **Analytics & KPI Summary** | Authenticated user token | Returns role-specific counts by status, recent activity, saved count, resume count | BR-07 |

---

## 6. REST API Specification

Base URL: `http://localhost:4000/api`

| Method | Endpoint | Auth / Role | Purpose | Status Codes |
|---|---|---|---|---|
| `GET` | `/health` | Public | Health check for monitoring & CI | `200` |
| `POST` | `/auth/register` | Public | Register new account | `201`, `400`, `409` |
| `POST` | `/auth/login` | Public | Authenticate & get JWT | `200`, `400`, `401` |
| `GET` | `/auth/me` | Authenticated | Current user profile | `200`, `401` |
| `GET` | `/resumes` | Seeker | List user's resumes | `200`, `401` |
| `POST` | `/resumes` | Seeker | Upload resume (`multipart/form-data`) | `201`, `400`, `413` |
| `PATCH` | `/resumes/:id/default` | Seeker | Set default resume | `200`, `404` |
| `GET` | `/resumes/:id/download` | Owner / Recruiter* | Download resume file | `200`, `403`, `404` |
| `DELETE` | `/resumes/:id` | Seeker | Delete resume | `200`, `404` |
| `GET` | `/jobs` | Public / Auth | Search & filter jobs | `200` |
| `GET` | `/jobs/:id` | Public / Auth | Get single job detail | `200`, `404` |
| `POST` | `/jobs` | Recruiter | Create new job posting | `201`, `400`, `403` |
| `PUT` | `/jobs/:id` | Recruiter | Update job posting | `200`, `400`, `403`, `404` |
| `DELETE` | `/jobs/:id` | Recruiter | Delete job posting | `200`, `403`, `404` |
| `POST` | `/jobs/:id/save` | Seeker | Toggle bookmark on job | `200`, `404` |
| `GET` | `/saved-jobs` | Seeker | List bookmarked jobs | `200` |
| `GET` | `/applications` | Seeker / Recruiter | List own applications (or all posted-job applicants for recruiter) | `200` |
| `POST` | `/applications` | Seeker | Apply to a job | `201`, `400`, `404`, `409` |
| `PATCH` | `/applications/:id` | Owner / Recruiter | Update status, notes, interview date | `200`, `400`, `403`, `404` |
| `DELETE` | `/applications/:id` | Seeker | Withdraw/delete application | `200`, `404` |
| `GET` | `/dashboard/summary` | Authenticated | KPI counts, status breakdown, recent activity | `200` |

*\*Recruiters may download a resume only if the candidate applied to one of their posted jobs.*

---

## 7. Non-Functional Requirements (NFR)

| ID | Category | Requirement |
|---|---|---|
| **NFR-01** | Security | Passwords hashed using `bcryptjs` (salt rounds ≥ 10); JWT expiration 24h; parameterized SQL queries (zero SQL injection); safe file extension whitelist & server-generated filenames. |
| **NFR-02** | Performance | API responses for list/filter endpoints under 300 ms on local environment with standard dataset. |
| **NFR-03** | Usability | Responsive, clean UI supporting desktop (1280px+) and tablet/mobile widths; clear toast/error messages and empty states. |
| **NFR-04** | Reliability | Server handles invalid JSON, missing files, duplicate entries, and invalid tokens gracefully with structured JSON error messages (`{ error: "..." }`). |
| **NFR-05** | Maintainability | Clean modular code separation (`routes/`, `middleware/`, `db/`, `utils/`, `pages/`, `components/`). |
| **NFR-06** | Testability | Supports isolated test database path via `DB_PATH` env variable and `data-testid` attributes on key UI elements for stable Playwright automation. |

---

## 8. Automated Functional Testing Strategy

Per course evaluation guidelines, SQA testing focuses **exclusively on Automated Functional Testing** (non-functional testing such as performance/load, stress, and penetration testing are out of scope for this submission). CareerTrack includes **4 automated functional testing layers**:

1. **Unit & API Integration Tests (`Vitest + Supertest`)**
   - Tests input validation helpers, auth/RBAC middleware, resume upload validation, job search/filter, duplicate application prevention (`409`), Kanban status updates, recruiter pipeline permissions, and dashboard analytics.
   - Generates terminal summary + code coverage report (`v8`).
2. **End-to-End (E2E) UI Automation (`Playwright`)**
   - Launches real Chromium browser against running app.
   - Covers 3 user journeys: (1) invalid login error; (2) Job Seeker login, dashboard, job search, resume upload & delete, tracker columns, logout; (3) Recruiter login, job creation & deletion.
   - Resume default switch, job bookmark, apply to job, and application status & notes updates are covered by the API integration tests (Vitest + Supertest).
   - Produces interactive **Playwright HTML Report** with screenshots and traces.
3. **API Collection Testing (`Postman`)**
   - Importable `tests/postman/CareerTrack.postman_collection.json` + environment file containing automated JavaScript assertions (`pm.test(...)`) checking status codes, JSON schemas, token chaining, and RBAC errors.
4. **CI Automation Pipeline (`.github/workflows/ci.yml`)**
   - Ready-to-run GitHub Actions workflow running API tests and E2E tests automatically on every push/pull request.
