from pypdf import PdfReader

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Extracts text natively from a PDF file using pypdf.
    This avoids heavy external dependencies like Tesseract OCR and Poppler.
    """
    try:
        reader = PdfReader(pdf_path)
        extracted_text = ""
        
        for i, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                extracted_text += f"\n--- Page {i+1} ---\n{text}\n"
                
        if not extracted_text.strip():
            raise Exception("No text found in PDF. It might be a scanned image-only PDF.")
            
        return extracted_text
        
    except Exception as e:
        raise Exception(f"Failed to extract text from PDF: {str(e)}")
