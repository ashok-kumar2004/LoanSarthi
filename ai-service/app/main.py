from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os

from .services.ocr_service import extract_text_from_pdf
from .services.redaction_service import redact_pii
from .services.llm_service import analyze_loan_document

app = FastAPI(title="LoanSarthi AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    redacted_text: str

@app.post("/api/v1/process-document")
async def process_document(file: UploadFile = File(...)):
    try:
        # Save temp file
        temp_file_path = f"temp_{file.filename}"
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # OCR
        extracted_text = extract_text_from_pdf(temp_file_path)
        
        # Redaction
        redacted_text, stats = redact_pii(extracted_text)
        
        # Cleanup
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
            
        return {"redacted_text": redacted_text, "stats": stats}
    except Exception as e:
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/analyze-document")
async def analyze_document(req: AnalyzeRequest):
    try:
        analysis = analyze_loan_document(req.redacted_text)
        return {"analysis": analysis}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
