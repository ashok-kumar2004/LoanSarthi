from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
import os
import shutil
import tempfile
from .services.ocr_service import extract_text_from_pdf
from .services.redaction_service import redact_pii

app = FastAPI(
    title="LoanSarthi AI - OCR Microservice",
    description="Microservice for extracting text from loan documents and redacting PII."
)

@app.post("/api/v1/process-document")
async def process_document(file: UploadFile = File(...)):
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    temp_pdf_path = None
    try:
        # Save uploaded file to a temporary location
        fd, temp_pdf_path = tempfile.mkstemp(suffix=".pdf")
        os.close(fd)
        
        with open(temp_pdf_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # 1. Extract Text & Tables via OCR
        extracted_text = extract_text_from_pdf(temp_pdf_path)
        
        # 2. Redact PII (PAN, Aadhaar, etc.)
        redacted_text, redaction_stats = redact_pii(extracted_text)
        
        # Cleanup
        os.remove(temp_pdf_path)
        
        return JSONResponse(content={
            "status": "success",
            "filename": file.filename,
            "redacted_text": redacted_text,
            "stats": redaction_stats
        })
        
    except Exception as e:
        if temp_pdf_path and os.path.exists(temp_pdf_path):
            os.remove(temp_pdf_path)
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
