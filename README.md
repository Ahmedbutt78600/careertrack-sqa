# CareerTrack — Job Application & Resume Tracking System

**Iqra University — Software Quality Assurance (SQA) Final Project (Fall 2026)**

CareerTrack is a clean, full-stack web platform for managing resumes, searching & applying to jobs, and tracking applications across a 5-stage visual board — built with a **4-layer automated SQA environment** and managed via **Jira Scrum**.

**Live demo:** https://careertrack-sqa-uk57.vercel.app/login (frontend in Demo Mode with browser-persisted sample data)

---

## Team Members (5)
| Name | Role |
|---|---|
| **Muhammad Ahmed** | Team Lead / Scrum Master & Integration |
| **Syed Muhammad Labeeb Ali** | Backend & Database Developer |
| **Syed Abdul Ahad** | Frontend & UI Developer |
| **Abdul Ahad** | Automation & API QA Lead |
| **Farah Shahbaz** | Business Analyst & Manual QA Lead |

---

## Demo Credentials
| Role | Email | Password |
|---|---|---|
| **Job Seeker** | `seeker@careertrack.test` | `Password123!` |
| **Recruiter / Admin** | `recruiter@careertrack.test` | `Password123!` |

---

## Tech Stack (Simple & Reliable)
- **Frontend:** React 18 + Vite + Tailwind CSS v4 (deployed on **Vercel**)
- **Backend:** Node.js + Express.js REST API
- **Database:** Built-in SQLite (`node:sqlite` — zero external DB setup!)
- **Auth & Upload:** JWT + `bcryptjs` + `multer` (5 MB limit, file type whitelist)
- **Automated SQA:** **Vitest** (Unit) + **Supertest** (API Integration + Coverage) + **Playwright** (E2E Chromium + HTML Report) + **Postman** (Automated assertions) + **GitHub Actions CI**

---

## Quick Start (Local Windows PowerShell)

> Requires **Node.js v22.13+ (recommended v24+)**. Use `npm.cmd` if PowerShell blocks `npm.ps1`.

```powershell
# 1. Install dependencies
npm.cmd --prefix server install
npm.cmd --prefix client install

# 2. Start Backend API (http://localhost:4000)
npm.cmd run dev:server

# 3. In a new terminal, start Frontend (http://localhost:5173)
npm.cmd run dev:client
```

---

## Run Automated Tests

```powershell
# Unit & API Integration Tests (Vitest + Supertest)
npm.cmd run test:api

# Unit & API Tests with Code Coverage Report
npm.cmd run test:coverage

# Playwright E2E Browser Automation (first time: install Playwright + Chromium)
npm.cmd install -D @playwright/test
npx.cmd playwright install chromium
npm.cmd run test:e2e
npx.cmd playwright show-report
```

For **Postman**, import:
- `tests/postman/CareerTrack.postman_collection.json`
- `tests/postman/CareerTrack.local.postman_environment.json`

---

## Deploy Frontend Live on Vercel
1. Push this repo to **GitHub**.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your GitHub repo.
3. Vercel automatically reads `vercel.json` and builds `client/dist`.
4. Click **Deploy**! *(Without `VITE_API_URL`, the live Vercel site automatically runs in **Live Demo Mode** with pre-seeded browser-persisted data so it works instantly anytime.)*

*(Optional)* To connect a live Express backend on **Render**, deploy using `render.yaml` and set `VITE_API_URL` in Vercel environment variables.

---

## Documentation
**Final files for evaluation** are in [`Submission/`](Submission):
- Presentation (`CareerTrack_SQA_Presentation.pptx`)
- BRD, FSD, Test Plan & RTM
- Manual Test Cases (SIT), UAT Test Cases, Test Execution Report, Defect Report
- `Member_Test_Results/`: the original result file from each tester

**Working files:**
- [BRD](docs/01_BRD.md)
- [FSD](docs/02_FSD.md)
- [Test Plan & RTM](docs/03_Test_Plan_and_RTM.md)
- [Viva Cheat-Sheet](docs/04_Viva_Guide.md)
- [Jira Scrum CSV Backup](docs/jira/careertrack_scrum_import.csv)

---

## Folder Structure
| Folder | Contents |
|---|---|
| `Submission/` | Final presentation and Word documents |
| `client/` | React frontend |
| `server/` | Express backend, SQLite database, unit and API tests |
| `tests/` | Playwright E2E tests and Postman collection |
| `docs/` | Markdown documents, Jira backup, screenshots |
| `Archive/` | Old presentation version |
