# GradPilot — Financial Flight Simulator for College Decisions

> **Cosmo Hacks 2026 Submission**  
> Competing in: **Middle/High School Division** (*Tech for Student & Community Life*) & **GradBuddy Track** (*Best project helping students make informed decisions about paying for education*)

## Quick Run (Linux · macOS · Windows)

> No sign-up or API keys required — works 100% out of the box. After starting, open **`http://localhost:3000`**.

### Fastest Way — Docker (Linux, macOS, Windows)
```bash
docker compose up --build
```
Stop anytime with `docker compose down`.

---

### Without Docker (Requires Python 3.11+ & Node.js 20+)

#### Linux / macOS
**Terminal 1 (Backend — port 8000):**
```bash
cd backend && python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && uvicorn main:app --reload --port 8000
```
**Terminal 2 (Frontend — port 3000):**
```bash
cd frontend && npm install && npm run dev
```

#### Windows (PowerShell)
**Terminal 1 (Backend — port 8000):**
```powershell
cd backend; python -m venv .venv; .\.venv\Scripts\pip.exe install -r requirements.txt; .\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```
**Terminal 2 (Frontend — port 3000):**
```powershell
cd frontend; npm install; npm run dev
```

Open **`http://localhost:3000`** (UI) · **`http://localhost:8000/docs`** (API Swagger).

---

**GradPilot** replaces static tuition calculators with a Stripe/Linear-grade **Financial Flight Simulator**. High school applicants and families can model **10-year financial trajectories** (4 years of university + 6 years post-graduation), run an **AI Award Letter X-Ray** to expose disguised Parent PLUS loans hidden inside "Financial Aid" letters, **stress-test university offers** against real-world financial shocks, and solve 4-year tuition gaps with an exact **0/1 Knapsack Dynamic Programming optimizer**.

---

## Key Capabilities

1. **1-Click Demo Mode ("Launch Demo Profile")**
   - Designed for immediate 2-minute evaluation — zero sign-up and zero API keys required.
   - Loads high school senior **Maya Chen** (Computer Science, 3.92 GPA) with **3 contrasting university offers**:
     - **Offer A — Apex University (Private US):** High sticker price ($64.8k tuition), large merit scholarship with GPA cliff, and **$22,000/yr in disguised loans** (including 9.08% Parent PLUS).
     - **Offer B — Pacific State University (Public In-State):** Moderate tuition, lower living costs, low-APR federal loans, and strong resilience.
     - **Offer C — Delft Technical University (EU International):** Low headline tuition ($10.4k), but exposes **+$24k+ in Hidden Costs** (visa/permits, mandatory EU insurance, 2x/yr flights, tuition inflation, and EUR/USD FX spread).
2. **Interactive Financial Flight Simulator & 10-Year ROI Engine**
   - 60fps real-time controls: Work-Study hours & hourly wage, Housing Mode (`Dorm` / `Shared Off-Campus` / `Living with Family`), Family Annual Contribution, External Scholarships, Loan APR, Repayment Term, Intended Major, and toggleable **Hidden Costs Layer**.
   - Precision `@number-flow/react` odometer counters (`JetBrains Mono`, `tabular-nums`) and an **Interactive 10-Year Timeline Scrubber** highlighting dynamic milestones (`Graduation`, `Debt-Free Date`, `Break-Even Point`, `+$50k Net Worth`, `+$100k Net Worth`).
   - Clean **GradBuddy Plan API Integration Layer** (`backend/services/gradbuddy_client.py`) with automatic deterministic fallback when `GRADBUDDY_API_KEY` is unset.
3. **Compare 3+ Offers Side-by-Side**
   - Multi-offer 10-year Net Worth overlay chart, Free Aid vs. Hidden Costs vs. Graduation Debt breakdown, Resilience Scorecards, and automatic financial verdicts.
4. **Award Letter X-Ray (AI Financial Aid Decoder)**
   - Drag-and-drop upload for image/PDF/text financial aid letters **plus 2 built-in 1-click sample trap letters**.
   - Powered by **Gemini Vision (`google-genai`)** with deterministic offline fallback.
   - Dissects every line item into **Free Money** (Emerald), **Work-Study** (Amber), **Disguised Debt** (Coral), and **True Out-of-Pocket Cost**, issues a **Clarity Grade (A–F)** and Trap Alerts, and lets students click **"Add to Simulator"** to persist the offer to SQLite and compare it live.
5. **Stress-Test Mode & Financial Resilience Score (`0–100`)**
   - FastAPI engine (`POST /api/simulate/stress-test`) runs deterministic shocks across all offers simultaneously:
     - *Lose Merit Scholarship in Year 2*
     - *Starting Salary -15% Below Major Average*
     - *Cost of Living / Rent +10%*
     - *Currency Exchange Drop -12% (FX)*
   - Quantifies before/after Resilience Score, extra graduation debt, monthly loan burden % of net take-home pay, and survival status (`Safe`, `Watch`, `At Risk`, `Critical`).
6. **Gap-Closer (0/1 Knapsack Optimization Engine)**
   - FastAPI endpoint (`POST /api/optimize/gap-closer`) runs an exact **0/1 Knapsack Dynamic Programming** solver over actionable student funding levers (competing-offer appeals, regional STEM scholarships, Resident Advisor housing stipends, AP/CLEP 1-semester fast-track, paid summer internships, TA assistantships, co-op housing) constrained by the student's weekly effort budget.
   - 1-click **"Apply Plan to Flight Simulator"** injects the optimal savings directly into the 10-year simulation.

---

## System Architecture

```mermaid
flowchart LR
    User["Student / Judge Browser"] --> NextUI["Next.js App Router Frontend\n(Tailwind + Framer Motion + NumberFlow + Recharts)"]

    subgraph Frontend["/frontend (Port 3000)"]
        NextUI --> LocalMirror["60fps Local Telemetry Mirror\n(Zero-Latency Slider Feedback)"]
        NextUI --> ApiClient["Typed REST Client (api.ts)"]
    end

    subgraph Backend["/backend — FastAPI + Pydantic v2 (Port 8000)"]
        ApiClient --> Routers["FastAPI Routers\n/demo • /offers • /simulate • /xray • /optimize"]
        Routers --> SimEngine["10-Year Financial Engine\n(Amortization + Hidden Costs + ROI)"]
        Routers --> StressEngine["Shock Stress-Test Engine\n(Resilience Score 0-100)"]
        Routers --> Knapsack["0/1 Knapsack DP Solver\n(Gap-Closer Optimizer)"]
        Routers --> XRaySvc["Award Letter X-Ray Service"]
        Routers --> DB["SQLAlchemy + SQLite\n(gradpilot.db)"]
        SimEngine --> GradBuddyAdapter["GradBuddy Plan API Adapter\n(Live API + Deterministic Model)"]
    end

    GradBuddyAdapter -. "Optional GRADBUDDY_API_KEY" .-> GradBuddyAPI["GradBuddy Plan API"]
    XRaySvc -. "Optional GEMINI_API_KEY" .-> GeminiAPI["Google Gemini Vision API\n(google-genai)"]
```

---

## Quick Start (Zero-Config Local Setup)

GradPilot works **100% out-of-the-box without any API keys** using deterministic mathematical benchmarks and sample award letter dissection. Optional API keys enable live Gemini Vision OCR and live GradBuddy Plan API calls.

### Option A: Run via Docker Compose (Recommended — 1 Command)

Requires **Docker Desktop** (or Docker Engine + Compose v2).

```bash
# Optional: copy root .env.example to .env if you want to supply GEMINI_API_KEY / GRADBUDDY_API_KEY
cp .env.example .env

# Build and start both FastAPI backend (:8000) and Next.js frontend (:3000)
docker compose up --build -d
```

- **Frontend:** `http://localhost:3000`
- **Backend API & Swagger Docs:** `http://localhost:8000/docs`
- **SQLite Persistence:** Stored in the named Docker volume `gradpilot_sqlite` (`/app/data/gradpilot.db`) so offers persist across restarts.
- **Stop containers:** `docker compose down` (add `-v` to wipe the SQLite volume).

### Option B: Run Manually Without Docker

#### Prerequisites
- **Python 3.11+**
- **Node.js 20+** and **npm 10+**

### 1. Backend Setup (`/backend`)

```bash
cd backend
python -m venv .venv

# Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env   # Optional: add GEMINI_API_KEY and/or GRADBUDDY_API_KEY

uvicorn main:app --reload --port 8000
```

Verify backend health at `http://localhost:8000/api/health` and interactive OpenAPI docs at `http://localhost:8000/docs`.

Run the automated backend test suite:

```bash
cd backend
python -m pytest -v
```

### 2. Frontend Setup (`/frontend`)

In a second terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open **`http://localhost:3000`** and click **"Launch Demo Profile"** to explore all 5 workspaces immediately.

---

## Backend API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health + active `gradbuddy_mode` & `gemini_mode` |
| `GET` | `/api/demo/profile` | Returns persisted student profile & auto-seeded 3 contrasting offers |
| `POST` | `/api/demo/reset` | Resets SQLite database back to clean 3-offer demo state |
| `GET` / `POST` / `DELETE` | `/api/offers` | SQLite CRUD for university offers (including X-Ray imports) |
| `POST` | `/api/simulate/trajectory` | 10-year financial trajectory, milestones & Resilience Score |
| `POST` | `/api/simulate/compare` | Side-by-side multi-offer trajectory & verdict comparison |
| `POST` | `/api/simulate/stress-test` | Multi-shock stress-test across all offers simultaneously |
| `GET` | `/api/xray/samples` | Lists built-in realistic trap award letters |
| `POST` | `/api/xray/samples/{id}` | Dissects a built-in sample award letter |
| `POST` | `/api/xray/analyze` | Multimodal upload parser (Gemini Vision + fallback) |
| `POST` | `/api/optimize/gap-closer` | Exact 0/1 Knapsack DP tuition gap optimization |

---

## AI Disclosure (Cosmo Hacks 2026 Compliance)

In accordance with Cosmo Hacks 2026 rules, we disclose all AI usage across both product runtime and development:

1. **Runtime AI Integration (Product Feature):**
   - **Award Letter X-Ray** integrates the **Google Gemini Vision API** (`google-genai`, defaulting to `gemini-2.5-flash`) with structured JSON schema prompting to extract and classify line items from uploaded financial aid award letter images and PDFs.
   - To guarantee privacy, zero-cost judge testing, and deterministic reliability, all core financial projections, loan amortization, Resilience Scoring, Shock Stress-Testing, and 0/1 Knapsack Gap-Closer optimizations are computed by **100% deterministic mathematical engines** — never hallucinated by an LLM.
2. **AI-Assisted Software Development:**
   - AI coding assistants were used during the hackathon to accelerate boilerplate scaffolding, TypeScript/Pydantic schema alignment, Tailwind styling, and automated test generation. All architectural decisions, financial modeling formulas, knapsack constraints, UX flows, and end-to-end verification were reviewed and validated for accuracy.
