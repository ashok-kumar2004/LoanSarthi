from .vector_service import store_document_in_vector_db

RBI_GUIDELINES = """
[SOURCE: RBI Master Direction on Loans and Advances]
1. Foreclosure Charges: As per RBI guidelines, banks and NBFCs cannot charge foreclosure penalties or pre-payment penalties on any floating rate term loan sanctioned to individual borrowers for purposes other than business.
2. Fair Practices Code: Lenders must transparently disclose all fees and charges in the sanction letter. Hidden charges are strictly prohibited.
3. Repossession: Lenders must give adequate notice before repossessing collateral. They cannot resort to undue harassment or muscle power for recovery.
4. Insurance: It is NOT mandatory by law for a borrower to purchase insurance from the lender's specific partner. Borrowers have the freedom to choose their insurance provider.
"""

LOAN_RULES = """
[SOURCE: Standard Loan Rules & FAQ]
1. EMI Calculation: EMI (Equated Monthly Installment) consists of a principal portion and an interest portion. The interest portion is higher in the initial years.
2. Late Fees: If an EMI is missed or delayed, a penal interest or late payment fee is typically charged. Common penal charges range from 2% to 3% per month on the overdue amount.
3. Credit Score Impact: Missing an EMI negatively impacts the borrower's CIBIL/Credit score, which can reduce future borrowing capacity.
4. Part Payment: Most banks allow partial prepayment after a specific lock-in period (e.g., 6 to 12 months). Part payments directly reduce the principal outstanding, leading to reduced tenure or EMI.
"""

def initialize_knowledge_base():
    """
    Injects static knowledge into the Vector DB on startup so the Chatbot 
    can answer general questions about RBI rules and loan policies.
    """
    try:
        print("Initializing Global Knowledge Base in Vector DB...")
        store_document_in_vector_db("GLOBAL_KNOWLEDGE_RBI", RBI_GUIDELINES)
        store_document_in_vector_db("GLOBAL_KNOWLEDGE_RULES", LOAN_RULES)
        print("Knowledge Base Initialization Complete.")
    except Exception as e:
        print(f"Warning: Failed to initialize knowledge base: {e}")
