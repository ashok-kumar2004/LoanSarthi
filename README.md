# LoanSarthi AI 🚀

## 📖 Comprehensive Project Description
**LoanSarthi** is an AI-powered comprehensive loan analysis platform designed to act as a **personal consumer advocate**. It helps users understand complex loan agreements in their native languages (English, Hindi, and Gujarati). 

By leveraging advanced RAG (Retrieval-Augmented Generation) and Large Language Models (LLMs) via Groq, LoanSarthi breaks down opaque financial jargon, detects hidden charges, evaluates risk, and provides clear, accessible summaries. The goal is to prevent predatory lending practices by giving power back to the consumer through radical transparency.

---

## 🛡️ Robust PII Redaction Strategy
A core feature of LoanSarthi is our **Zero-Trust Data Privacy Model**. Before any extracted text is sent to the AI service (Groq/Llama3), it passes through our strict Personally Identifiable Information (PII) Redaction Engine (`redaction_service.py`). 

The system leverages Regex patterns to detect, scrub, and count sensitive data:
- **PAN Cards:** Automatically identifies 10-character alphanumeric Indian PAN numbers and replaces them with `[REDACTED_PAN]`.
- **Aadhaar Cards:** Detects 12-digit UIDAI numbers (even with spaces or hyphens) and replaces them with `[REDACTED_AADHAAR]`.
- **Mobile Numbers:** Identifies standard Indian phone numbers starting with 6-9 and replaces them with `[REDACTED_MOBILE]`.
- **Bank Account Numbers:** Scans for 9-18 digit numeric structures acting as account identities, replacing them with `[REDACTED_ACCOUNT]`.
- **IFSC Codes:** Identifies bank branch codes and masks them as `[REDACTED_IFSC]`.

Our approach guarantees **100% data privacy** because sensitive data *never leaves your local environment* to be processed by a third-party LLM.

---

## ✨ Comprehensive Feature List & Application Flow

### 1. Smart PDF Analysis & OCR
- **Instant Extraction:** Upload any loan document (PDF) and instantly extract key clauses, EMI schedules, interest rates, and terms via the PyPDF OCR service.
- **Data Privacy First:** Implements the aforementioned PII Redaction Engine before any LLM processing.

### 2. "Chat With Your Loan" (RAG System)
- **Interactive Document Q&A:** Uses **Qdrant Vector DB** and Langchain to allow users to chat directly with their loan document. 
- **Embedded Chat:** Located directly on the Dashboard—ask questions like *"What happens if I miss an EMI?"* or *"Can I close my loan early?"* and get instant, context-aware answers.

### 3. Hidden Charges & Risk Detection
- **Fraud & Trap Detection:** Automatically scans the fine print to uncover hidden fees, penal charges, and unfair conditions that bankers often hide.
- **Consumer-Friendly Explanations:** Explains dangerous clauses using everyday analogies and calculates the exact financial impact in plain language.

### 4. Multilingual Support & Voice Readout 🔊
- **Text Translation:** Generates reports, summaries, and explanations in conversational, natural **English**, **Hindi (हिंदी)**, and **Gujarati (ગુજરાતી)**.
- **Native Text-To-Speech (TTS):** Features a built-in, bulletproof Voice Readout system. Users can click "Listen" to hear the AI analysis spoken aloud in their selected language.

### 5. RBI Compliance Checker
- **Automated Audits:** Analyzes the loan against Reserve Bank of India (RBI) lending guidelines.
- Provides a Compliance Score and highlights any areas where the lender might be breaking the rules.

### 6. Advanced Financial Calculators & Comparisons
- **EMI & Finance:** Dedicated calculators and EMI tools to evaluate affordability.
- **Bank Sync & Recommendations:** Recommends alternative loan profiles based on your credit score and existing liabilities.

### 7. Beautiful & Premium UI/UX
- **Glassmorphism Design:** A stunning, modern, and responsive interface built with TailwindCSS.
- **Custom Modals & Loaders:** Replaces ugly browser alerts with premium, animated custom popups and skeleton loaders for all asynchronous API calls.

### 8. Download & Share 📲
- **Downloadable PDF Reports:** Get a professionally formatted, fully translated PDF report containing the comprehensive analysis via `html2pdf.js`.
- **Email Notifications:** Share the analysis report directly with your CA or family members via email integration (Nodemailer).

---

## 🏗️ Architecture & Core Modules

The platform operates through a decoupled microservices architecture:

### 1. Frontend (React + Vite)
- **Tech Stack:** React 19, Vite, Tailwind CSS v4, Lucide React, React Router DOM, Clerk React SDK.
- **Core Pages & Components:**
  - `Dashboard`: The central hub for loan analysis and overview.
  - `Chat`: The RAG-powered interactive interface for querying documents.
  - `Calculators`: Financial tools for EMI and affordability.
  - `Compare` & `Recommend`: Tools for evaluating alternative loans.
  - `Compliance`: Dedicated view for RBI guideline audits.
  - `Documents`, `Profile`, `Settings`, `Login`.

### 2. Backend (Node.js + Express)
- **Tech Stack:** Node.js, Express, MongoDB (Mongoose), Clerk Express SDK, Vercel AI SDK (`@ai-sdk/groq`), Nodemailer, Multer, PDFKit.
- **Core API Routes:**
  - `/api/auth`: Clerk authentication management.
  - `/api/chat`: AI Streaming responses for document interactions.
  - `/api/upload`: Handles secure PDF uploads and dispatching to the AI Service.
  - `/api/compliance`, `/api/documents`, `/api/emi`, `/api/finance`, `/api/recommendations`, `/api/reports`, `/api/services`.
- **Security:** Implement rigorous rate limiting globally, with extra constraints (`max 20 per 15m`) on heavy AI/Groq API endpoints to protect against abuse.

### 3. AI Service (Python + FastAPI)
- **Tech Stack:** FastAPI, Uvicorn, Langchain, Llama-3.3-70b-versatile via Groq API, Qdrant (Vector DB), PyPDF.
- **Core Endpoints:**
  - `/api/v1/process-document`: Handles OCR text extraction and executes the regex-based PII redaction pipeline.
  - `/api/v1/analyze-document`: Executes deep financial semantic analysis using Langchain and Groq.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Python (v3.9 or higher)
- MongoDB (Running locally or MongoDB Atlas)
- API Keys: Clerk (Authentication) and Groq API (AI Service)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/loansarthi.git
cd loansarthi
```

### 2. Setup AI Service (Python)
Navigate to the `ai-service` directory, create a virtual environment, and install dependencies:
```bash
cd ai-service
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
```
**Environment Variables (`ai-service/.env`):**
```env
GROQ_API_KEY=your_groq_api_key
QDRANT_URL=your_qdrant_url
```
**Run the AI Service:**
```bash
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Setup Backend (Node.js)
Open a new terminal and navigate to the `backend` directory:
```bash
cd backend
npm install
```
**Environment Variables (`backend/.env`):**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/loansarthi
AI_SERVICE_URL=http://localhost:8000
CLERK_SECRET_KEY=your_clerk_secret_key
GROQ_API_KEY=your_groq_api_key
```
**Run the Backend:**
```bash
npm run dev
```

### 4. Setup Frontend (React)
Open a new terminal and navigate to the `frontend` directory:
```bash
cd frontend
npm install
```
**Environment Variables (`frontend/.env`):**
```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=http://localhost:5000/api
```
**Run the Frontend:**
```bash
npm run dev
```

---

## 🖥️ Usage Flow
1. Open your browser and navigate to `http://localhost:5173`.
2. Sign in or Sign up securely using Clerk.
3. Upload a Loan Agreement PDF on the Dashboard. Ensure PII data is automatically redacted on-the-fly.
4. View the detailed AI analysis (The Good, The Bad, and The Final Verdict).
5. Use the embedded **Chat With Loan** feature to ask specific questions about your document via our Qdrant vector DB.
6. Check your document against RBI guidelines in the **Compliance** tab.
7. Utilize the **Calculators** to forecast EMI schedules.
8. Click **Download Report** or **Share via Email** to export your analysis.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License
This project is licensed under the MIT License.
