# LoanSarthi AI 🚀

## 📖 Project Description
**LoanSarthi** is an AI-powered comprehensive loan analysis platform designed to act as a **personal consumer advocate**. It helps users understand complex loan agreements in their native languages (English, Hindi, and Gujarati). 

By leveraging advanced RAG (Retrieval-Augmented Generation) and Large Language Models (LLMs) via Groq, LoanSarthi breaks down opaque financial jargon, detects hidden charges, evaluates risk, and provides clear, accessible summaries. The goal is to prevent predatory lending practices by giving power back to the consumer through radical transparency.

---

## ✨ Comprehensive Feature List

### 1. Smart PDF Analysis & OCR
- **Instant Extraction:** Upload any loan document (PDF) and instantly extract key clauses, EMI schedules, interest rates, and terms.
- **PII Redaction:** Automatically scrubs sensitive data (PAN, Aadhaar, Mobile, Account Numbers, IFSC) via Regex *before* sending any data to the LLM, ensuring 100% data privacy.

### 2. "Chat With Your Loan" (RAG System)
- **Interactive Document Q&A:** Uses **Qdrant Vector DB** and Langchain to allow users to chat directly with their loan document. 
- **Embedded Chat:** Located directly on the Dashboard—ask questions like *"What happens if I miss an EMI?"* or *"Can I close my loan early?"* and get instant, context-aware answers.

### 3. Hidden Charges & Risk Detection
- **Fraud & Trap Detection:** Automatically scans the fine print to uncover hidden fees, penal charges, and unfair conditions that bankers often hide.
- **Consumer-Friendly Explanations:** Explains dangerous clauses using everyday analogies and calculates the exact financial impact in plain language.

### 4. Multilingual Support & Voice Readout 🔊
- **Text Translation:** Generates reports, summaries, and explanations in conversational, natural **English**, **Hindi (हिंदी)**, and **Gujarati (ગુજરાતી)**.
- **Native Text-To-Speech (TTS):** Features a built-in, bulletproof Voice Readout system. Users can click "Listen" to hear the AI analysis spoken aloud in their selected language. (Includes advanced chunking to bypass browser TTS limits).

### 5. RBI Compliance Checker
- **Automated Audits:** Analyzes the loan against Reserve Bank of India (RBI) lending guidelines.
- Provides a Compliance Score and highlights any areas where the lender might be breaking the rules.

### 6. Personalized Loan Recommendations
- **Bank Sync:** Connects with external banking APIs to fetch the user's Credit Score and existing EMI liabilities.
- Recommends the best alternative loan profiles based on the user's actual financial health.

### 7. Beautiful & Premium UI/UX
- **Glassmorphism Design:** A stunning, modern, and responsive interface built with TailwindCSS.
- **Custom Modals & Loaders:** Replaces ugly browser alerts with premium, animated custom popups and skeleton loaders for all asynchronous API calls.

### 8. Download & Share 📲
- **Downloadable PDF Reports:** Get a professionally formatted, fully translated PDF report containing the comprehensive analysis.
- **WhatsApp Integration:** Easily share the AI summary via WhatsApp text, or share the complete PDF analysis directly to your contacts.
- **Email Notifications:** Share the analysis report directly with your CA or family members via email integration (Nodemailer).

---

## 🛠️ Technology Stack & Architecture

The application is structured into three microservices:

### 1. Frontend (React + Vite)
- **Framework:** React 19, Vite
- **Styling:** Tailwind CSS v4, Glassmorphism UI
- **Icons & Animations:** Lucide React, Framer Motion (via Tailwind animate-in)
- **Routing:** React Router DOM
- **Authentication:** Clerk React SDK (`@clerk/clerk-react`)
- **PDF Generation:** `html2pdf.js`

### 2. Backend (Node.js + Express)
- **Runtime & Framework:** Node.js, Express.js
- **Database:** MongoDB (using Mongoose) for storing users, chat histories, and analysis results.
- **Security:** `express-rate-limit` for strict API protection and managing AI provider costs.
- **Authentication API:** Clerk Express (`@clerk/express`)
- **AI Streaming API:** Vercel AI SDK (`@ai-sdk/groq`) for streaming chat responses.
- **Email API:** Nodemailer
- **File Handling:** Multer (Uploads), PDFKit (PDF Generation)

### 3. AI Service (Python + FastAPI)
- **Framework:** FastAPI, Uvicorn
- **AI Model API:** Groq API (`langchain-groq`) using `llama-3.3-70b-versatile` for deep analysis.
- **Vector Database:** Qdrant (`qdrant-client`) for document embeddings and RAG.
- **AI Orchestration:** Langchain (`langchain`, `langchain-text-splitters`)
- **PDF Processing:** PyPDF (`pypdf`)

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

## 🖥️ Usage
1. Open your browser and navigate to `http://localhost:5173`.
2. Sign in or Sign up using Clerk.
3. Upload a Loan Agreement PDF on the Dashboard.
4. View the detailed AI analysis (The Good, The Bad, and The Final Verdict).
5. Use the embedded **Chat With Loan** feature to ask specific questions about your document.
6. Check your document against RBI guidelines in the **Compliance** tab.
7. Click **Download Report** or **Share via Email** to export your analysis.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License
This project is licensed under the MIT License.
