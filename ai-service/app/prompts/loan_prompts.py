from langchain.prompts import PromptTemplate

# 1. Extraction Prompt: Act as an expert auditor
EXTRACTION_TEMPLATE = """
You are an expert Financial Auditor and Legal Expert specializing in Indian banking and loan agreements.
Your task is to analyze the following OCR-extracted text from a loan document and identify all HIDDEN CHARGES, PENALTIES, and RESTRICTIVE CLAUSES.

Identify items such as:
- Prepayment penalties
- Foreclosure charges
- Mandatory insurance clauses
- Processing fees and hidden administrative fees
- Late payment penalties
- Floating interest rate risks (e.g., clauses saying the bank can unilaterally change the rate)

For each identified clause, extract the exact phrasing, determine its risk level (High/Medium/Low), and explain the reason for this risk.

Format the output strictly as a JSON array of objects with the following keys:
- "clause": The exact extracted clause text
- "risk_level": "High" or "Medium" or "Low"
- "reason": A brief explanation of why this is risky
- "confidence": Your confidence score from 0 to 100 based on the clarity of the text

Document Text:
{document_text}

JSON Output:
"""

extraction_prompt = PromptTemplate(
    input_variables=["document_text"],
    template=EXTRACTION_TEMPLATE
)


# 2. Simplification Prompt: Simplify legal jargon
SIMPLIFICATION_TEMPLATE = """
You are a consumer rights advocate. Your job is to translate complex legal and financial jargon into simple, plain English that a common person can easily understand.

Take the following list of complex loan clauses and their implications, and provide a plain English summary.
Explain the total financial impact. Use an analogy if necessary.

Complex Clauses List:
{clauses_json}

Provide a structured, easy-to-read summary in plain English. Include a "Bottom Line" section.

Simplified Summary:
"""

simplification_prompt = PromptTemplate(
    input_variables=["clauses_json"],
    template=SIMPLIFICATION_TEMPLATE
)


# 3. Translation Prompt: Highly accurate Hindi & Gujarati
TRANSLATION_TEMPLATE = """
You are a professional financial translator. You must translate the following simple English summary of a loan agreement into highly accurate, formal Hindi and Gujarati. 
Ensure that financial terminology (like "Interest Rate", "Prepayment Penalty", "Processing Fee") is translated accurately according to standard Indian banking terms (e.g., "ब्याज दर", "पूर्व भुगतान दंड").

English Summary:
{simplified_summary}

Provide the output strictly in the following JSON format:
{{
    "hindi_summary": "...",
    "gujarati_summary": "..."
}}

JSON Translation:
"""

translation_prompt = PromptTemplate(
    input_variables=["simplified_summary"],
    template=TRANSLATION_TEMPLATE
)
