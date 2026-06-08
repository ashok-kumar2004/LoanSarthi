import os
import json
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.chains import LLMChain

# Import prompts
from ..prompts.loan_prompts import extraction_prompt, simplification_prompt, translation_prompt

# Load environment variables
load_dotenv()

# Initialize Gemini 2.5 Pro Model
# Using gemini-pro as standard text model in LangChain for Google GenAI
llm = ChatGoogleGenerativeAI(
    model="gemini-pro", 
    google_api_key=os.getenv("GEMINI_API_KEY"),
    temperature=0.2 # Low temperature for more factual extraction
)

def analyze_loan_document(extracted_text: str) -> dict:
    """
    Takes OCR-extracted legal text and runs it through a 3-step LangChain pipeline:
    1. Extract hidden charges and penalties.
    2. Simplify into plain English.
    3. Translate to Hindi and Gujarati.
    """
    
    # Define Chains
    extraction_chain = LLMChain(llm=llm, prompt=extraction_prompt)
    simplification_chain = LLMChain(llm=ChatGoogleGenerativeAI(model="gemini-pro", temperature=0.5), prompt=simplification_prompt)
    translation_chain = LLMChain(llm=ChatGoogleGenerativeAI(model="gemini-pro", temperature=0.1), prompt=translation_prompt)
    
    try:
        # Step 1: Extraction
        print("Running Extraction...")
        extraction_result = extraction_chain.run(document_text=extracted_text)
        
        # Parse JSON from extraction (ensure robust parsing if LLM adds markdown backticks)
        clean_extraction = extraction_result.strip().strip("```json").strip("```").strip()
        clauses_data = json.loads(clean_extraction)
        
        # Step 2: Simplification
        print("Running Simplification...")
        simplified_summary = simplification_chain.run(clauses_json=json.dumps(clauses_data, indent=2))
        
        # Step 3: Translation
        print("Running Translation...")
        translation_result = translation_chain.run(simplified_summary=simplified_summary)
        
        # Parse JSON from translation
        clean_translation = translation_result.strip().strip("```json").strip("```").strip()
        translations_data = json.loads(clean_translation)
        
        # Compile Final Output
        final_output = {
            "hidden_charges_and_penalties": clauses_data,
            "simplified_english_summary": simplified_summary,
            "translations": {
                "hindi": translations_data.get("hindi_summary", ""),
                "gujarati": translations_data.get("gujarati_summary", "")
            }
        }
        
        return final_output
        
    except json.JSONDecodeError as e:
        raise Exception(f"Failed to parse LLM JSON output. Error: {str(e)}")
    except Exception as e:
        raise Exception(f"Error during loan analysis pipeline: {str(e)}")
