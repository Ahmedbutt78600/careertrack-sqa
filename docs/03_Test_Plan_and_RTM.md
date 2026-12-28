# Test Plan & Requirements Traceability Matrix (RTM)

**Project:** CareerTrack — Job Application & Resume Tracking System  
**QA Lead (Automation):** Abdul Ahad  
**QA Lead (Manual & Docs):** Farah Shahbaz  
**Date:** December 27, 2026  

---

## 1. Test Strategy — Functional Testing Only (Automated)

> **Testing Scope Note:** As instructed by the course instructor, this project focuses **strictly on Functional Testing** (verifying business features, validations, role permissions, CRUD operations, and end-to-end user workflows). Non-functional testing (load/performance, stress, penetration, compatibility matrix) is explicitly **out of scope**.

| Layer | Tool / Framework | Functional Scope | Command |
|---|---|---|---|
| **Unit Functional Tests** | Vitest | Input validators (email, registration, job fields, file extension whitelist, sanitization) | `npm.cmd run test:api` |
| **API Functional Tests** | Vitest + Supertest | Auth, JWT, RBAC (401/403), Resume CRUD & upload validation, Jobs CRUD/search, Apply duplicate (409), Closed job block (400), Tracker status enum, Dashboard | `npm.cmd run test:coverage` |
| **E2E Functional Tests** | Playwright (Chromium) | Real browser user workflows: Invalid Login, Job Seeker flow, Resume upload/delete, Tracker columns, Recruiter job create/delete | `npm.cmd run test:e2e` |
| **API Collection Tests** | Postman | Automated functional `pm.test(...)` scripts with environment token chaining | Import `tests/postman/` |

---

## 2. Requirements Traceability Matrix (RTM)

| BR ID | FR ID | Requirement | Test Case ID | Automation Layer | Status |
|---|---|---|---|---|---|
| BR-01 | FR-01 | User registration + duplicate email 409 | TC-API-02, TC-UNIT-02 | Vitest + Supertest | Automated |
| BR-01 | FR-02 | Login valid/invalid credentials | TC-API-03, TC-E2E-01, TC-PM-02 | Vitest, Playwright, Postman | Automated |
| BR-01 | FR-03 | JWT auth (401) & Role-based access (403) | TC-API-04, TC-API-05, TC-PM-04/05 | Vitest, Postman | Automated |
| BR-02 | FR-04 | Resume upload + extension whitelist | TC-UNIT-04, TC-API-06, TC-E2E-02 | Vitest, Playwright | Automated |
| BR-02 | FR-05 | Set default, download & delete resume | TC-API-06, TC-API-12, TC-E2E-02 | Vitest, Playwright | Automated |
| BR-03 | FR-06 | Search & filter jobs | TC-API-07, TC-E2E-02, TC-PM-06 | Vitest, Playwright, Postman | Automated |
| BR-03 | FR-07 | Bookmark/save & unsave job | TC-API-08 | Vitest + Supertest | Automated |
| BR-06 | FR-08 | Recruiter job CRUD | TC-API-07, TC-API-12, TC-E2E-03, TC-PM-08/09 | Vitest, Playwright, Postman | Automated |
| BR-04 | FR-09 | Apply to job, block duplicate (409) & closed (400) | TC-API-09 | Vitest + Supertest | Automated |
| BR-05 | FR-10 | Update status, notes, interview date & invalid enum | TC-API-10, TC-E2E-02 | Vitest, Playwright | Automated |
| BR-06 | FR-11 | Recruiter updates applicant stage | TC-API-10 | Vitest + Supertest | Automated |
| BR-07 | FR-12 | Dashboard KPI summary (both roles) | TC-API-11, TC-E2E-02, TC-PM-07 | Vitest, Playwright, Postman | Automated |

## 3. Verified Automated Test Results (Dec 27, 2026)

### Unit & API Integration Suite (`Vitest + Supertest + v8 Coverage`)
- **Result:** `2 passed (2)` test files | **`17 passed (17)` tests** | **0 failed**
- **Statement Coverage:** **`82.56%`**
- **Function Coverage:** **`90.00%`**
- **Line Coverage:** **`82.56%`**
- **Key Highlights:** `dashboard.js` (100%), `middleware/upload.js` (100%), `db.js` (98.13%), `routes/auth.js` (92.30%), `middleware/auth.js` (92.15%)

### E2E Browser Automation Suite (`Playwright — Chromium`)
- **Result:** **`3 passed (3)`** | **0 failed** | Interactive HTML Report generated in `playwright-report/`
  1. Invalid credentials error validation — **PASS** (`8.3s`)
  2. Job Seeker full journey (Login → Dashboard → Job Search → Resume Upload/Delete → 5-Stage Tracker → Logout) — **PASS** (`5.6s`)
  3. Recruiter full journey (Login → Console → Post Job → Verify in Table → Delete Job) — **PASS** (`3.8s`)

### Combined Automation Summary
- **Total Automated Tests Executed:** **`20 / 20 PASSED (100%)`** (`17` Vitest/Supertest + `3` Playwright E2E)
- **Postman Automated Collection:** `9` chained API requests ready in `tests/postman/`
