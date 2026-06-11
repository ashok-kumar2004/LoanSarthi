import os
import json
import json_repair
import re
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from ..prompts.risk_prompts import financial_risk_prompt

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

# Initialize Groq LLaMA 3 Model
llm = ChatGroq(
    model_name="llama-3.3-70b-versatile", 
    groq_api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.1
)

def analyze_loan_risk(extracted_text: str) -> dict:
    """
    Takes extracted text and runs it through the Financial Risk Engineer pipeline.
    """
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key or api_key == "your_groq_api_key_here":
        raise ValueError("GROQ_API_KEY is not set or invalid.")

    # Define Chain (LCEL)
    risk_chain = financial_risk_prompt | llm
    
    try:
        print("Running Financial Risk Analysis via Groq...")
        result = risk_chain.invoke({"document_text": extracted_text}).content
        
        # Parse JSON
        clean_json = extract_json(result)
        final_data = json_repair.loads(clean_json)
        
        if not isinstance(final_data, dict):
            raise ValueError(f"Extracted JSON is not a dict. Data: {final_data}")
        
        return final_data
        
    except json.JSONDecodeError as e:
        raise ValueError(f"Failed to parse LLM JSON output. Error: {str(e)}")
    except Exception as e:
        raise Exception(f"Error during risk analysis pipeline: {str(e)}")
