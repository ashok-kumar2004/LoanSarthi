import os
import json
import json_repair
import re
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from ..prompts.loan_prompts import unified_loan_prompt
from .redaction_service import redact_pii

def extract_json(text: str) -> str:
    match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', text, re.DOTALL)
    if match:
        return match.group(1)
    start = text.find('{')
    end = text.rfind('}')
    if start != -1 and end != -1:
        return text[start:end+1]
    return text

# Load environment variables
load_dotenv()

# Initialize Groq Llama 3 API as requested by the user
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY", "dummy-key-to-prevent-crash"),
    temperature=0.1 # Low temperature for factual extraction and stable JSON
)

def analyze_loan_document(extracted_text: str) -> dict:
    """
    Takes extracted text and runs it through a LangChain pipeline.
    Uses the Groq API to extract all required fields, explain clauses,
    and generate summaries in English, Hindi, and Gujarati.
    """
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key or api_key == "dummy-key-to-prevent-crash":
        raise ValueError("GROQ_API_KEY is not set or invalid.")

    # Define Chain (LCEL)
    unified_chain = unified_loan_prompt | llm
    
    try:
        print("Running Unified NLP Extraction & Summarization via Groq Llama 3...")
        
        # Redact PII before sending to Groq
        redacted_text, redaction_stats = redact_pii(extracted_text)
        print(f"Redaction applied: {redaction_stats}")
        
        result = unified_chain.invoke({"document_text": redacted_text}).content
        
        # Parse JSON from extraction (robust parsing)
        clean_json = extract_json(result)
        final_data = json_repair.loads(clean_json)
        
        # In case the LLM returned completely empty or invalid text
        if not isinstance(final_data, dict):
            raise ValueError(f"Extracted JSON is not a dict. Data: {final_data}")
        
        return final_data
        
    except json.JSONDecodeError as e:
        raise ValueError(f"Failed to parse LLM JSON output. Error: {str(e)}")
    except Exception as e:
        raise Exception(f"Error during loan analysis pipeline: {str(e)}")

