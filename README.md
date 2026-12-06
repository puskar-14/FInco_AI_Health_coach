# FinAI — ML Transaction Classifier, Analytics & Loan Advisor

A full-stack **Python (FastAPI + scikit-learn)** and **React (Vite + Tailwind + Recharts)** finance application with **Admin** and **User** roles.

## Key Features

- **Real Fintech Theme (`Groww Light` & `Sahi Dark`)**:
  - Crisp Groww-inspired light mode (`#F7F9FC` canvas, pure white cards, `#00B386` mint-emerald and `#5367FF` indigo accents, `tabular-nums`, merchant avatar badges) with a 1-click **Sahi Dark** terminal mode toggle and `$` / `₹` currency display switcher in the navbar.
- **Role-Based Access Control (`admin` & `user`)**:
  - Demo User: `user@finai.local` / `user123`
  - Demo Admin: `admin@finai.local` / `admin123`
- **Transaction Upload & ML Classification (`backend/app/ml_classifier.py`)**:
  - Upload CSV, Excel (`.xlsx`), or JSON transaction statements (or test with `sample_data/sample_transactions.csv` or `sample_data/indian_upi_sample.csv`).
  - scikit-learn `TF-IDF (word + char n-grams)` + `LogisticRegression` model inspects every transaction (including Indian UPI vendors like `Raju Pan Stall`, `Fast Food Center`, `Raj Dhaba`, `BESCOM`, `DMart`, `OYO`, `Ola`, `GPay`/`PhonePe`/`Paytm` P2P transfers) and splits them into **Categorised Data** (`Food`, `Fast Food`, `Travel`, `Hotel`, `Bills`, `People`, `Rent`, `Shopping`, `Healthcare`, `Entertainment`, `Income`) and **Uncategorised Data** (low-confidence / unknown merchant codes), sorted chronologically by date.
- **Interactive Uncategorised Classification**:
  - Users can classify individual or bulk uncategorised transactions into existing or custom categories with optional notes, immediately updating all charts, AI Finance Score, and Loan Advice, and creating labeled feedback for ML retraining.
- **Customizable Expense Graphs (`frontend/src/components/ExpenseCharts.jsx`)**:
  - Switch between **Bar Chart**, **Donut / Pie Chart**, **Line Trend**, **Stacked Area**, **Category Radar**, and **Classified vs Unclassified** views, plus filter by Categorised / Uncategorised / Monthly Cashflow.
- **AI Finance Health Score (`backend/app/analytics.py`)**:
  - 0–100 score (with Grade & 300–900 credit-scale equivalent) across Savings Rate, Essential vs Discretionary Balance, Transaction Clarity, Spending Consistency, and Debt Control.
- **Savings-Based Loan Eligibility & Repayment Advisor**:
  - Calculates from monthly money saving data whether the user can safely take a loan, recommended safe loan amount, safe monthly EMI, tenure options (12–60 months), and live desired-loan affordability simulation.
- **Admin Console (`frontend/src/components/AdminConsole.jsx`)**:
  - System-wide KPIs, user management (roles & active status), category & keyword management, ML model accuracy inspection, confidence threshold tuning, and 1-click ML retraining on user feedback.

## Running Locally

### 1. Start the Python Backend (FastAPI on port 8000)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Start the React Frontend (Vite on port 5173)
```powershell
cd frontend
npm run dev
```

Or run both together with `.\start.ps1` from the project root, then open `http://localhost:5173`.
