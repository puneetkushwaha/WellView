🩺 WellView — AI-Powered Digital Health Twin
📖 Project Description

WellView is an AI-powered digital health twin designed to help users understand, track, and improve their overall health and wellness.
It decodes medical reports, monitors mood and lifestyle patterns, and predicts potential health risks using advanced AI models integrated with Google Vertex AI and Gemini API.

The platform bridges the gap between medical data and personal wellness by providing personalized insights through an intuitive dashboard and a smart AI assistant.

🚨 Problem Statement

Most people have access to health data but lack actionable insights.
While wearable apps track calories, heart rate, or steps, they ignore emotional stability, mood variations, and deeper health predictions.

Existing healthcare apps are reactive—they respond to problems after they occur instead of predicting them early.
There is a need for an AI-driven solution that can decode medical data, analyze trends, and guide users proactively toward better health.

💡 Solution Approach

WellView acts as a personalized AI health companion that combines AI-driven analytics and human-centric design to provide a complete wellness view.

🧠 Medical Report Analysis:

Upload reports (PDF/image)

OCR extracts data and AI models interpret results (e.g., blood levels, metrics).

📊 Health Dashboard:

Displays decoded results, trends, and health summaries.

💬 AI Health Assistant:

Built using Vertex AI and Gemini API to provide smart, context-aware health recommendations.

🌙 Mood & Wellness Tracking:

Users can record daily mood and energy levels to identify emotional health patterns.

🔮 Predictive Analytics:

AI predicts potential health risks and offers preventive recommendations.

🧰 Technology Stack
Frontend:

Next.js (App Router)

React

Chakra UI / Material UI

Backend:

FastAPI (Python)

Uvicorn (Server runtime)

AI & Cloud:

Google Vertex AI

Gemini API

LangChain

OpenCV (for image-based report decoding)

Database & Auth:

Supabase (PostgreSQL + Authentication)

Others:

Pydantic (Data validation)

Python-Multipart (File uploads)

⚙️ Setup & Installation
Frontend Setup:
cd frontend
npm install
npm run dev


Frontend will start at: http://localhost:3000

Backend Setup:
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload


Backend will start at: http://127.0.0.1:8000

🚀 How to Run the Project

Clone this repository:

git clone https://github.com/yourusername/WellView.git
cd WellView


Start the backend server (FastAPI).

Start the frontend (Next.js).

Upload a medical report → Get decoded results → Interact with the AI health assistant.

👨‍💻 Team Members
Name	Role
Puneet Kushwaha	Full Stack Developer, AI Integration Lead
Chirag Singh	Backend Developer
Latesh Kumar	Frontend Developer
Amit Chaudhary	UI/UX Designer
Anita Mandal	Research & AI Model Evaluation
Prem Rawat	Cloud & Data Management
🧩 Future Scope

Integration with wearable devices (Fitbit, Google Fit).

Emotion detection using webcam and speech analysis.

Personal health goal recommendations.

Multi-language support (English + Hindi).