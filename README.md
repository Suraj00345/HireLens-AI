# HireLens AI 🚀

### AI-Powered Resume Analyzer & Interview Preparation Platform

HireLens AI is an AI-powered career assistant that helps job seekers improve their resumes, evaluate their ATS compatibility, identify skill gaps, and prepare for technical interviews.

Built with the MERN stack and Google's Gemini AI, HireLens AI provides personalized resume feedback and interview preparation based on a candidate's resume and target job role.

---

## ✨ Features

### 🔐 Authentication

- User registration and login
- Secure password hashing with bcrypt
- JWT-based authentication
- Protected API routes

### 📄 AI Resume Analyzer

- Upload resumes in PDF format
- Extract resume text automatically
- Analyze resumes against a target job role and job description
- Generate an ATS compatibility score
- Identify matched and missing skills
- Get strengths, weaknesses, and improvement suggestions
- View section-wise resume scores

### ✍️ AI Resume Improver

- Generate an improved professional summary
- Get section-wise resume improvement suggestions
- Identify important keywords to include
- Receive actionable recommendations to improve resume quality

### 🎯 AI Interview Preparation

- Generate personalized interview questions
- Get AI-suggested answers
- Questions categorized by difficulty:
  - Easy
  - Medium
  - Hard
- Submit answers for AI evaluation
- Receive scores, feedback, and ideal answers

### 💬 AI Career Assistant

- Chat with an AI assistant about your resume
- Ask questions related to skills, experience, and career preparation
- Receive contextual responses based on your resume
- View and clear previous conversations

### 📊 Dashboard & History

- View resume analysis statistics
- Track previous resume analyses
- Access detailed analysis reports
- Delete previous analyses

---

## 🛠️ Tech Stack

### Frontend

- React.js
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- Axios
- React Router DOM
- Lucide React

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Multer
- PDF Parser
- express-rate-limit

### AI Integration

- Google Gemini API
- `@google/genai`

---

## 📁 Project Structure

```text
HireLens-AI/
│
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── ui/
│   │   │   └── ProtectedRoute.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ResumeAnalyzer.tsx
│   │   │   ├── AnalysisResult.tsx
│   │   │   ├── ResumeImprover.tsx
│   │   │   ├── InterviewPreparation.tsx
│   │   │   ├── ChatAssistant.tsx
│   │   │   ├── History.tsx
│   │   │   └── Profile.tsx
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts
│   │   │   └── gemini.ts
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── ResumeAnalysis.ts
│   │   │   ├── InterviewQuestion.ts
│   │   │   └── Chat.ts
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   │   ├── resumeParser.ts
│   │   │   └── geminiService.ts
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── uploads/
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/hirelens-ai.git

cd hirelens-ai
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the server directory:

```env
PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/hirelens_ai

JWT_SECRET=your_long_random_secret_key

GEMINI_API_KEY=your_gemini_api_key

CLIENT_URL=http://localhost:5173
```

Start the backend development server:

```bash
npm run dev
```

Backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal and navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:5173
```

---

## 🔗 API Endpoints

All protected endpoints require a JWT token:

```http
Authorization: Bearer <your_token>
```

### Authentication

| Method | Endpoint             | Description         |
| ------ | -------------------- | ------------------- |
| POST   | `/api/auth/register` | Register a new user |
| POST   | `/api/auth/login`    | Login user          |
| GET    | `/api/auth/me`       | Get logged-in user  |

### Resume Analysis

| Method | Endpoint                  | Description             |
| ------ | ------------------------- | ----------------------- |
| POST   | `/api/resume/analyze`     | Analyze uploaded resume |
| GET    | `/api/resume/history`     | Get analysis history    |
| GET    | `/api/resume/:id`         | Get analysis details    |
| DELETE | `/api/resume/:id`         | Delete an analysis      |
| POST   | `/api/resume/improve/:id` | Improve resume using AI |

**Resume upload:** Use `multipart/form-data` with the file field named `resume`. Include `jobRole` and optionally `jobDescription`.

### AI Chat

| Method | Endpoint                | Description          |
| ------ | ----------------------- | -------------------- |
| POST   | `/api/chat/message`     | Send a message to AI |
| GET    | `/api/chat/:analysisId` | Get chat history     |
| DELETE | `/api/chat/:analysisId` | Clear chat history   |

### Interview Preparation

| Method | Endpoint                                     | Description                   |
| ------ | -------------------------------------------- | ----------------------------- |
| POST   | `/api/interview/:analysisId/generate`        | Generate interview questions  |
| GET    | `/api/interview/:analysisId/questions`       | Get interview questions       |
| POST   | `/api/interview/question/:questionId/answer` | Submit and evaluate an answer |

---

## 🎨 UI Theme

HireLens AI uses a clean, modern design with an earthy color palette:

- **Forest Green:** `#173D32`
- **Cream:** `#F2EDE2`
- **Brown:** `#72533D`
- **Sand:** `#E5D7C2`

The interface is designed to feel professional, minimal, and comfortable to use.

---

## 🔒 Security & Performance

- JWT-based authentication
- Password hashing using bcrypt
- Protected routes and ownership checks
- PDF file type and size validation
- API rate limiting
- Environment variables for sensitive credentials
- Input validation and error handling

---

## 🚀 Future Improvements

- Resume templates and downloadable PDF resumes
- LinkedIn profile analysis
- Job recommendation system
- Skill-based learning roadmap
- Mock interview sessions with voice interaction
- Resume version comparison
- Application tracking dashboard

---

## 👨‍💻 Author

**Suraj Kumar Manna**

Full Stack Developer | MERN Stack | AI Enthusiast

---

## ⭐ Support

If you find HireLens AI useful, consider giving this repository a ⭐ on GitHub.

**HireLens AI — Build a Better Resume. Prepare Smarter. Get Hired.**
