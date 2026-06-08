import pytesseract
from pdf2image import convert_from_path

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Converts a PDF into images and extracts text using Tesseract OCR.
    Handles basic table structuring by preserving spacing.
    """
    try:
        # Note: poppler must be installed on the host system for pdf2image to work.
        # Note: tesseract-ocr must be installed on the host system.
        images = convert_from_path(pdf_path)
        
        extracted_text = ""
        
        # Custom config to preserve structural elements like tables as much as possible
        # psm 6: Assume a single uniform block of text.
        custom_config = r'--oem 3 --psm 6'
        
        for i, image in enumerate(images):
            # Extract text from image
            text = pytesseract.image_to_string(image, config=custom_config)
            extracted_text += f"\n--- Page {i+1} ---\n{text}\n"
            
        return extracted_text
        
    except Exception as e:
        raise Exception(f"Failed to extract text from PDF via OCR: {str(e)}")
