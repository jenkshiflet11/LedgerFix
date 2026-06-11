import os
import uuid
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
from typing import Optional

# Import our analysis engine
import sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from analysis import analyze_reports

app = FastAPI(
    title="LedgerFix API",
    description="Backend analysis engine for scanning QuickBooks reports and detecting bookkeeping issues.",
    version="1.0.0"
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this as needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store for analysis results
ANALYSIS_STORE = {}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "LedgerFix API"}

@app.post("/api/upload")
async def upload_reports(
    balance_sheet: Optional[UploadFile] = File(None),
    pnl: Optional[UploadFile] = File(None),
    trial_balance: Optional[UploadFile] = File(None)
):
    # Ensure at least one file is uploaded
    if not balance_sheet and not pnl and not trial_balance:
        raise HTTPException(
            status_code=400,
            detail="At least one QuickBooks report (Balance Sheet, P&L, or Trial Balance) must be uploaded."
        )
    
    # Read files into bytes
    bs_bytes = await balance_sheet.read() if balance_sheet else None
    bs_name = balance_sheet.filename if balance_sheet else None
    
    pnl_bytes = await pnl.read() if pnl else None
    pnl_name = pnl.filename if pnl else None
    
    tb_bytes = await trial_balance.read() if trial_balance else None
    tb_name = trial_balance.filename if trial_balance else None
    
    try:
        # Run analysis
        result = analyze_reports(
            balance_sheet_bytes=bs_bytes,
            balance_sheet_name=bs_name,
            pnl_bytes=pnl_bytes,
            pnl_name=pnl_name,
            trial_balance_bytes=tb_bytes,
            trial_balance_name=tb_name
        )
        
        # Save to memory store with a unique session ID
        session_id = str(uuid.uuid4())
        ANALYSIS_STORE[session_id] = result
        ANALYSIS_STORE["latest"] = result  # For convenience
        
        # Include session_id in response
        result["session_id"] = session_id
        return result
        
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "detail": f"Analysis engine failed: {str(e)}"}
        )

@app.get("/api/results")
async def get_results(session_id: Optional[str] = None):
    # If session_id is provided, look it up. Otherwise, return the latest.
    target_id = session_id if session_id else "latest"
    
    if target_id not in ANALYSIS_STORE:
        raise HTTPException(
            status_code=404,
            detail=f"Analysis results for session ID '{session_id}' not found. Please upload reports again."
        )
        
    return ANALYSIS_STORE[target_id]

# --- Static Frontend Serving ---
# Mount built assets and index.html from Vite React app
frontend_dist = "/home/team/shared/ledgerfix-app/frontend/dist"
assets_path = os.path.join(frontend_dist, "assets")

# Check if dist exists first (will be built during deployment)
if os.path.exists(frontend_dist):
    # Mount assets folder
    if os.path.exists(assets_path):
        app.mount("/assets", StaticFiles(directory=assets_path), name="assets")
        
    # Catch-all route for SPA HTML5 history routing
    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # Ignore API paths in catch-all
        if full_path.startswith("api/"):
            return JSONResponse(status_code=404, content={"detail": "API endpoint not found"})
            
        # Serve index.html for all other paths (SPA routing)
        index_file = os.path.join(frontend_dist, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        else:
            return JSONResponse(
                status_code=404,
                content={"detail": "Frontend index.html not found. Please build frontend first."}
            )
else:
    # If frontend has not been built yet, show a placeholder
    @app.get("/")
    async def index_placeholder():
        return {
            "message": "LedgerFix Backend is running on port 3000! Please build the React frontend with 'npm run build' to serve the web interface."
        }
