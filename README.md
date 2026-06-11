# LedgerFix — QuickBooks Cleanup Scanner

Eliminates hours of manual review by instantly scanning QuickBooks exports (Balance Sheet, P&L, Trial Balance) and flagging common cleanup issues.

## Quick Start

```bash
# Backend
cd backend
pip install fastapi uvicorn pandas openpyxl
uvicorn main:app --host 0.0.0.0 --port 3000

# Frontend (development)
cd frontend
npm install
npm run dev
```

Production build:
```bash
cd frontend && npm run build
cd ..
source venv/bin/activate
uvicorn backend.main:app --host 0.0.0.0 --port 3000
```

## Sample Test Data

CSV sample files with intentional errors are in `/home/team/shared/sample_reports/`.

Run `python3 generate_samples.py` to regenerate them.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/upload` | POST | Upload CSV/XLSX reports |
| `/api/results` | GET | Retrieve scan results |

## Detected Issue Types

1. **Negative Balances** — Asset accounts with negative amounts
2. **Uncategorized Transactions** — Uncleared accounts with balances
3. **Duplicate Vendors** — Near-identical vendor names (fuzzy match)
4. **Deferred Revenue Issues** — DR on P&L or negative liability
5. **Unreconciled Accounts** — Discrepancy accounts, unbalanced trial balance

## Tech Stack

- **Backend**: Python FastAPI + Pandas
- **Frontend**: React 19 + Vite + Tailwind CSS v4
- **Analysis**: Custom heuristics with Levenshtein fuzzy matching
