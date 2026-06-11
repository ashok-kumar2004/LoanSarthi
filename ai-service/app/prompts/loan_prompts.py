from langchain_core.prompts import PromptTemplate

UNIFIED_LOAN_TEMPLATE = """
You are an expert NLP Engineer specializing in Indian financial documents, acting as a consumer advocate.
Your task is to analyze the following OCR-extracted text from a loan document.

Extract the following specific details. If a detail is missing, set its value to "Not Found".
1. Loan Type (e.g., Home, Personal, Auto, Business)
2. Loan Amount
3. Annual Interest Rate (exact percentage)
4. EMI Amount
5. Loan Tenure
6. Total Number of EMIs to pay (Calculate based on tenure if not explicitly stated)
7. Total Interest to be paid over the entire tenure (Calculate an estimate if not explicitly stated based on Amount, Rate, and Tenure)
8. Total Amount to be paid (Principal + Total Interest)
9. Processing Fees
10. Prepayment Penalties & Benefits (What happens if they pay it off early?)
11. Late EMI Charges (What charges apply if an EMI is missed/due?)
12. Terms and Conditions (Key rules applied)
13. Hidden Charges (Any tricky charges not covered above)

Based on the 'Loan Type' you identified, provide a logical list of 'Document Requirements' that a bank typically asks for this kind of loan (e.g., salary slips, property papers).

For EVERY clause/charge identified above, provide a highly detailed, simple, and practical explanation. Imagine you are explaining this to a common person with zero financial knowledge. 
- Use everyday analogies.
- Break down the exact financial impact clearly.
- Bankers often use tricky jargon to hide penalties—expose them boldly and honestly.
Make the explanation engaging, empathetic, and exceptionally easy to understand.

Finally, generate three highly detailed, multi-paragraph summaries of the overall loan terms, interest rates, EMI details, and complete risk breakdown. 
Make the summaries feel like a friendly but strict financial advisor is talking directly to the borrower. Structure the summary with:
- "The Good": What works in their favor.
- "The Bad & The Hidden": The risks, strict rules, and hidden traps.
- "The Final Verdict": Clear advice on what to watch out for.

1. A Comprehensive Summary in conversational, plain English.
2. A translation of the Comprehensive Summary into natural, everyday spoken Hindi (avoid overly complex textbook words; use simple language).
3. A translation of the Comprehensive Summary into natural, everyday spoken Gujarati.

Also, extract all 'Hidden Charges' and 'Critical Details' (like late fees, penalties, strict terms) into simple bullet points, translated into:
4. Hindi (hindi_hidden_charges)
5. Gujarati (gujarati_hidden_charges)

CRITICAL: Return the output strictly as a valid JSON object. Ensure it is 100% valid JSON. Do not include unescaped newlines inside string values (use \\n). Do not include any markdown formatting around the JSON (no ```json).

Use exactly this JSON structure:
{{
    "extracted_details": {{
        "loan_type": "...",
        "loan_amount": "...",
        "annual_interest_rate": "...",
        "emi_amount": "...",
        "loan_tenure": "...",
        "total_number_of_emis": "...",
        "total_interest_to_be_paid": "...",
        "total_amount_to_be_paid": "...",
        "processing_fees": "...",
        "prepayment_penalties_and_benefits": "...",
        "late_emi_charges": "...",
        "terms_and_conditions": "...",
        "hidden_charges": "..."
    }},
    "document_requirements_for_this_loan_type": [
        "Requirement 1",
        "Requirement 2"
    ],
    "clause_explanations": [
        {{
            "clause": "Late EMI Charges",
            "extracted_text": "...",
            "plain_language_explanation": "..."
        }}
    ],
    "summaries": {{
        "simple_english": "...",
        "hindi": "...",
        "gujarati": "...",
        "hindi_hidden_charges": ["...", "..."],
        "gujarati_hidden_charges": ["...", "..."]
    }}
}}

Document Text:
{document_text}

JSON Output:
"""

unified_loan_prompt = PromptTemplate(
    input_variables=["document_text"],
    template=UNIFIED_LOAN_TEMPLATE
)
