# CareerTrack — Quick Viva & Demo Guide (Easy Explanation)

> Is guide ka maqsad hai ke **5 group members** evaluator ke sawaalon ka short, clear, confident jawab de sakein!

---

## Demo Login Accounts
- **Job Seeker:** `seeker@careertrack.test` / `Password123!`
- **Recruiter / Admin:** `recruiter@careertrack.test` / `Password123!`

---

## Member-Wise Viva Points (Short & Easy)

### 1. Muhammad Ahmed — Team Lead & Scrum Master
- **Explain:** Humne Jira Scrum (`CAREER` project) use kiya with **2 Sprints** (`Sprint 1: Core Build`, `Sprint 2: SQA, Vercel & Release`), **8 Epics**, aur **28 Stories/Tasks** mapped to 5 team members.
- **Tech/CI:** GitHub repository + `.github/workflows/ci.yml` (push par automated tests run hote hain) + **Vercel** live frontend (`vercel.json`) with Demo Mode fallback.

### 2. Syed Muhammad Labeeb Ali — Backend & Database Lead
- **Explain:** Backend **Node.js + Express.js** REST API hai aur database **Node.js built-in SQLite (`node:sqlite`)** hai (koi external DB server install karne ki zaroorat nahi — zero demo risk!).
- **Security:** Passwords **bcryptjs** se hashed hain, authentication **JWT** se hoti hai, aur `requireRole('recruiter' | 'seeker')` se RBAC enforce hota hai (`401` / `403`).
- **Validation:** Duplicate apply par **`409 Conflict`**, closed job apply par **`400 Bad Request`**, invalid resume extension (e.g. `.exe`, `.js`) reject hoti hai.

### 3. Syed Abdul Ahad — Frontend & UI Lead
- **Explain:** Frontend **React + Vite + Tailwind CSS** se bana hai — responsive dashboard, Job Board with search/filters, Resume Manager, 5-stage Application Tracker Board (`Saved → Applied → Interview → Offer → Rejected`), aur Recruiter Console.
- **Testability:** Har important button/input par `data-testid` attributes diye hain taake Playwright E2E scripts reliable rahein.

### 4. Abdul Ahad — Automation & API QA Lead
- **Explain:** Sir ki instruction ke mutabiq humne **sirf Functional Testing** ki hai (load/performance/stress out of scope hai) — **4 automated functional layers** mein:
  1. **Vitest (Unit Functional):** Validators aur input sanitization test karta hai.
  2. **Supertest (API Functional):** Saare endpoints, login, RBAC, duplicate checks, upload rules, aur dashboard functional behavior test karta hai with coverage report.
  3. **Playwright (E2E Functional):** Real Chromium browser khol kar complete user workflows verify karta hai aur interactive **HTML report** banata hai.
  4. **Postman Collection:** `pm.test(...)` automated functional assertions ke saath live API demo.

### 5. Farah Shahbaz — Business Analyst & Manual QA Lead
- **Explain:** Complete documentation package ready hai:
  - **BRD (`docs/01_BRD.md`)** — Business objectives, scope, BR-01 to BR-08, risks
  - **FSD (`docs/02_FSD.md`)** — Architecture diagram, ER schema, API endpoints, FR-01 to FR-12, NFRs
  - **Test Plan & RTM (`docs/03_Test_Plan_and_RTM.md`)** — Har BR/FR requirement directly automated test cases se mapped hai.
