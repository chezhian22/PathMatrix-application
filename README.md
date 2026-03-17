# PATHMATRIX – AI Career Guidance App

An AI-powered career counselling platform for students. It analyses academic scores, aptitude test results, interests, and skills to recommend suitable career paths using Google Gemini AI.

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React.js, Tailwind CSS, Chart.js, react-i18next |
| Backend   | Python Flask                                    |
| Database  | MongoDB (PyMongo / Flask-PyMongo)               |
| AI        | Google Gemini API (gemini-1.5-flash)            |
| Auth      | JWT (PyJWT)                                     |

## Project Structure

```
pathmatrix/
├── frontend/
│   ├── public/locales/         # i18n translation files (en, ta, te, ml, de)
│   ├── src/
│   │   ├── components/         # Navbar, ProtectedRoute
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/              # All page components
│   │   ├── services/api.js     # Axios API service
│   │   ├── i18n.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── package.json
│
└── backend/
    ├── routes/                 # auth, student, aptitude, careers, chatbot, feedback, admin
    ├── services/               # gemini_service.py, email_service.py
    ├── middleware/             # auth_middleware.py (JWT)
    ├── app.py
    ├── config.py
    ├── requirements.txt
    └── .env
```

## MongoDB Collections

- `users` — Authentication and role management
- `student_profiles` — Personal info, interests, skills
- `academic_scores` — 10th and 12th grade marks
- `aptitude_tests` — Test scores per category
- `career_recommendations` — AI-generated recommendations
- `career_roadmaps` — Career-specific roadmaps
- `chat_history` — Chatbot conversation history
- `feedback` — Student feedback and ratings

## Setup — Backend

```bash
# 1. Navigate to backend
cd backend

# 2. Activate virtual environment
# Windows
..\venv\Scripts\activate
# macOS/Linux
source ../venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment variables
# Edit .env with your actual values:
#   MONGO_URI=mongodb://localhost:27017/pathmatrix
#   SECRET_KEY=your_secret_key_here
#   GEMINI_API_KEY=your_gemini_api_key_here
#   SMTP_HOST=smtp.gmail.com
#   SMTP_PORT=587
#   SMTP_USER=your_email@gmail.com
#   SMTP_PASSWORD=your_gmail_app_password

# 5. Run Flask server
python app.py
# Server starts at http://localhost:5000
```

## Setup — Frontend

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Configure environment variables
# Edit .env:
#   VITE_API_BASE_URL=http://localhost:5000

# 4. Start development server
npm run dev
# App runs at http://localhost:5173
```

## MongoDB Setup

1. Install MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   - Windows: `net start MongoDB`
   - macOS: `brew services start mongodb/brew/mongodb-community`
   - Linux: `sudo systemctl start mongod`
3. Collections are created automatically on first use — no manual setup needed.

## Creating an Admin Account

Register a student account normally, then update the role directly in MongoDB:

```js
// In MongoDB shell or Compass
db.users.updateOne(
  { username: "your_username" },
  { $set: { role: "admin" } }
)
```

## Environment Variables Reference

### Backend `.env`
| Variable       | Description                        |
|----------------|------------------------------------|
| MONGO_URI      | MongoDB connection string          |
| SECRET_KEY     | JWT signing secret                 |
| GEMINI_API_KEY | Google Gemini API key              |
| SMTP_HOST      | SMTP server host                   |
| SMTP_PORT      | SMTP server port (587 for TLS)     |
| SMTP_USER      | Sender email address               |
| SMTP_PASSWORD  | Gmail App Password                 |

### Frontend `.env`
| Variable          | Description          |
|-------------------|----------------------|
| VITE_API_BASE_URL | Backend API base URL |

## Features

- **Multi-step Registration** — Personal details, academic marks, interests & skills
- **Aptitude Test** — 25 questions across 5 categories with auto-scoring
- **AI Career Recommendations** — Gemini-powered top 5 career suggestions
- **Career Roadmaps** — Step-by-step roadmaps with courses, books, and skills
- **AI Chatbot** — Career counsellor with student context awareness
- **Feedback System** — Star rating with helpful/useful toggles
- **Admin Dashboard** — Student management, analytics, feedback review
- **Dark Mode** — System-aware with manual toggle
- **Multi-language** — English, Tamil, Telugu, Malayalam, German
