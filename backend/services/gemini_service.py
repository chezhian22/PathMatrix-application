import json
from google import genai
from config import Config

client = genai.Client(api_key=Config.GEMINI_API_KEY)
MODEL = "gemini-2.5-flash-lite"

def get_career_recommendations(student_data):
    try:
        tenth = student_data.get("tenth", {})
        twelfth = student_data.get("twelfth", {})
        aptitude = student_data.get("aptitude", {})
        interests = ", ".join(student_data.get("interests", []))
        skills = ", ".join(student_data.get("skills", []))

        prompt = f"""You are an expert career counsellor for students.
Based on the student profile below, recommend the top 5 most suitable careers.

Student Profile:
- 10th Marks: {json.dumps(tenth)}
- 12th Marks: {json.dumps(twelfth)}
- Aptitude Scores: Logical {aptitude.get('logical_score', 0)}, Numerical {aptitude.get('numerical_score', 0)}, Analytical {aptitude.get('analytical_score', 0)}, Interest {aptitude.get('interest_score', 0)}, Overall {aptitude.get('overall_score', 0)}
- Interests: {interests}
- Skills: {skills}

Rules:
- Recommend careers that match the student's academic strength, aptitude, and interests
- Be specific and realistic
- Return ONLY a valid JSON array, no extra text

Return format:
[
  {{
    "career": "Career Name",
    "suitability_score": 90,
    "reason": "2 sentence explanation based on student data"
  }}
]"""

        response = client.models.generate_content(model=MODEL, contents=prompt)
        text = response.text.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        print(f"Gemini career recommendation error: {e}")
        return []


def get_career_roadmap(career_name, student_profile):
    try:
        interests = ", ".join(student_profile.get("interests", []))
        skills = ", ".join(student_profile.get("skills", []))

        prompt = f"""You are a career mentor.
Generate a detailed step-by-step roadmap for a student who wants to become a {career_name}.

Student Background:
- Interests: {interests}
- Current Skills: {skills}

Rules:
- Steps should be practical and progressive
- Courses and books should be real and available
- Return ONLY valid JSON, no extra text

Return format:
{{
  "steps": ["Step 1 description", "Step 2 description"],
  "courses": ["Course Name - Platform"],
  "books": ["Book Title - Author"],
  "skills_required": ["skill1", "skill2"]
}}"""

        response = client.models.generate_content(model=MODEL, contents=prompt)
        text = response.text.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        print(f"Gemini roadmap error: {e}")
        return {}


def get_chatbot_response(user_message, student_context):
    try:
        prompt = f"""You are PATHMATRIX, a friendly AI career counsellor for students.
Only answer career-related questions. Keep answers short and helpful (max 4 sentences).
If the question is not career-related, politely redirect.

Student Context:
- Name: {student_context.get('name', 'Student')}
- Interests: {', '.join(student_context.get('interests', []))}
- Skills: {', '.join(student_context.get('skills', []))}
- Top Recommended Career: {student_context.get('top_career', 'Not determined yet')}

Student Message: {user_message}"""

        response = client.models.generate_content(model=MODEL, contents=prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Gemini chatbot error: {e}")
        return "I'm sorry, I couldn't process your request. Please try again."
