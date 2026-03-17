from datetime import datetime
from flask import Blueprint, request, jsonify, g
from app import db
from middleware.auth_middleware import jwt_required
from services.gemini_service import get_career_recommendations

aptitude_bp = Blueprint("aptitude", __name__)

QUESTIONS = [
    # Mathematics (5 questions)
    {
        "id": 1, "category": "Mathematics",
        "question": "What is the value of 15% of 240?",
        "options": {"A": "32", "B": "36", "C": "38", "D": "40"},
        "correct_answer": "B", "score_weight": 2
    },
    {
        "id": 2, "category": "Mathematics",
        "question": "If a train travels 360 km in 4 hours, what is its speed in km/h?",
        "options": {"A": "80", "B": "90", "C": "95", "D": "100"},
        "correct_answer": "B", "score_weight": 2
    },
    {
        "id": 3, "category": "Mathematics",
        "question": "What is the square root of 144?",
        "options": {"A": "11", "B": "12", "C": "13", "D": "14"},
        "correct_answer": "B", "score_weight": 1
    },
    {
        "id": 4, "category": "Mathematics",
        "question": "If x + 5 = 12, what is x?",
        "options": {"A": "5", "B": "6", "C": "7", "D": "8"},
        "correct_answer": "C", "score_weight": 1
    },
    {
        "id": 5, "category": "Mathematics",
        "question": "A rectangle has length 8 cm and width 5 cm. What is its area?",
        "options": {"A": "30 cm²", "B": "35 cm²", "C": "40 cm²", "D": "45 cm²"},
        "correct_answer": "C", "score_weight": 2
    },
    # Logical Reasoning (5 questions)
    {
        "id": 6, "category": "Logical Reasoning",
        "question": "All cats are animals. All animals have cells. Therefore:",
        "options": {"A": "All cats have cells", "B": "Some cats have cells", "C": "No cats have cells", "D": "Cannot determine"},
        "correct_answer": "A", "score_weight": 3
    },
    {
        "id": 7, "category": "Logical Reasoning",
        "question": "What comes next in the sequence: 2, 4, 8, 16, ?",
        "options": {"A": "24", "B": "28", "C": "32", "D": "36"},
        "correct_answer": "C", "score_weight": 2
    },
    {
        "id": 8, "category": "Logical Reasoning",
        "question": "If BOOK is coded as CPPL, how is GOOD coded?",
        "options": {"A": "HPPE", "B": "HPOE", "C": "HNPE", "D": "HPPE"},
        "correct_answer": "A", "score_weight": 3
    },
    {
        "id": 9, "category": "Logical Reasoning",
        "question": "Which number is the odd one out: 2, 3, 5, 7, 9, 11?",
        "options": {"A": "2", "B": "5", "C": "9", "D": "11"},
        "correct_answer": "C", "score_weight": 2
    },
    {
        "id": 10, "category": "Logical Reasoning",
        "question": "If Monday is 2 days after Saturday, what day is 3 days before Wednesday?",
        "options": {"A": "Monday", "B": "Sunday", "C": "Saturday", "D": "Friday"},
        "correct_answer": "B", "score_weight": 2
    },
    # General Knowledge (5 questions)
    {
        "id": 11, "category": "General Knowledge",
        "question": "What is the largest planet in our solar system?",
        "options": {"A": "Saturn", "B": "Neptune", "C": "Jupiter", "D": "Uranus"},
        "correct_answer": "C", "score_weight": 1
    },
    {
        "id": 12, "category": "General Knowledge",
        "question": "Who is known as the father of computers?",
        "options": {"A": "Alan Turing", "B": "Charles Babbage", "C": "Bill Gates", "D": "Steve Jobs"},
        "correct_answer": "B", "score_weight": 1
    },
    {
        "id": 13, "category": "General Knowledge",
        "question": "Which programming language is primarily used for data science?",
        "options": {"A": "Java", "B": "C++", "C": "Python", "D": "Ruby"},
        "correct_answer": "C", "score_weight": 2
    },
    {
        "id": 14, "category": "General Knowledge",
        "question": "What does DNA stand for?",
        "options": {"A": "Deoxyribonucleic Acid", "B": "Dynamic Nucleic Acid", "C": "Deoxynitric Acid", "D": "Dual Nucleic Array"},
        "correct_answer": "A", "score_weight": 1
    },
    {
        "id": 15, "category": "General Knowledge",
        "question": "Which organization is responsible for the World Wide Web?",
        "options": {"A": "NASA", "B": "IEEE", "C": "W3C", "D": "ISO"},
        "correct_answer": "C", "score_weight": 2
    },
    # Interest (5 questions)
    {
        "id": 16, "category": "Interest",
        "question": "Which activity do you enjoy the most?",
        "options": {"A": "Solving puzzles and coding", "B": "Drawing and designing", "C": "Helping and teaching others", "D": "Analyzing data and research"},
        "correct_answer": "A", "score_weight": 3
    },
    {
        "id": 17, "category": "Interest",
        "question": "Which subject do you find most engaging?",
        "options": {"A": "Mathematics and Science", "B": "Arts and Literature", "C": "Social Studies and History", "D": "Commerce and Economics"},
        "correct_answer": "A", "score_weight": 3
    },
    {
        "id": 18, "category": "Interest",
        "question": "In your free time, you prefer to:",
        "options": {"A": "Build or fix things", "B": "Read books or write stories", "C": "Volunteer or help communities", "D": "Play sports or explore outdoors"},
        "correct_answer": "A", "score_weight": 2
    },
    {
        "id": 19, "category": "Interest",
        "question": "Which type of work environment appeals to you most?",
        "options": {"A": "Tech startup with innovation", "B": "Hospital or school", "C": "Law firm or government office", "D": "Studio or creative agency"},
        "correct_answer": "A", "score_weight": 2
    },
    {
        "id": 20, "category": "Interest",
        "question": "What motivates you most in a career?",
        "options": {"A": "Problem-solving and innovation", "B": "Creativity and expression", "C": "Making a social impact", "D": "Financial rewards and stability"},
        "correct_answer": "A", "score_weight": 3
    },
    # Skills (5 questions)
    {
        "id": 21, "category": "Skills",
        "question": "How comfortable are you with computers and technology?",
        "options": {"A": "Very comfortable, I learn quickly", "B": "Comfortable with basics", "C": "Somewhat comfortable", "D": "Not comfortable at all"},
        "correct_answer": "A", "score_weight": 3
    },
    {
        "id": 22, "category": "Skills",
        "question": "How would you rate your communication skills?",
        "options": {"A": "Excellent — I speak and write clearly", "B": "Good — I manage well", "C": "Average", "D": "Needs improvement"},
        "correct_answer": "A", "score_weight": 2
    },
    {
        "id": 23, "category": "Skills",
        "question": "How do you approach a complex problem?",
        "options": {"A": "Break it into smaller parts and solve step by step", "B": "Ask for help immediately", "C": "Try random solutions", "D": "Avoid it if possible"},
        "correct_answer": "A", "score_weight": 3
    },
    {
        "id": 24, "category": "Skills",
        "question": "How well do you work in a team?",
        "options": {"A": "Excellent team player and leader", "B": "Good team member", "C": "Prefer working alone", "D": "Struggle in team settings"},
        "correct_answer": "A", "score_weight": 2
    },
    {
        "id": 25, "category": "Skills",
        "question": "How quickly do you learn new tools or software?",
        "options": {"A": "Very fast — I explore on my own", "B": "With some guidance", "C": "Slowly but steadily", "D": "I find it very difficult"},
        "correct_answer": "A", "score_weight": 3
    }
]

@aptitude_bp.route("/questions", methods=["GET"])
@jwt_required
def get_questions():
    return jsonify({"questions": QUESTIONS}), 200


@aptitude_bp.route("/submit", methods=["POST"])
@jwt_required
def submit_test():
    data = request.get_json()
    answers = data.get("answers", {})  # {question_id: selected_option}

    logical_score = 0
    numerical_score = 0
    analytical_score = 0
    interest_score = 0
    skills_score = 0
    total_weight = 0

    for q in QUESTIONS:
        qid = str(q["id"])
        selected = answers.get(qid)
        weight = q["score_weight"]
        total_weight += weight

        if selected == q["correct_answer"]:
            if q["category"] == "Logical Reasoning":
                logical_score += weight * 10
            elif q["category"] == "Mathematics":
                numerical_score += weight * 10
            elif q["category"] == "General Knowledge":
                analytical_score += weight * 10
            elif q["category"] == "Interest":
                interest_score += weight * 10
            elif q["category"] == "Skills":
                skills_score += weight * 10

    max_cat = 5 * 3 * 10  # max 5 questions * max weight 3 * 10
    def normalize(score):
        return min(round((score / max_cat) * 100), 100)

    logical_score = normalize(logical_score)
    numerical_score = normalize(numerical_score)
    analytical_score = normalize(analytical_score)
    interest_score = normalize(interest_score)
    overall_score = round((logical_score + numerical_score + analytical_score + interest_score + normalize(skills_score)) / 5)

    now = datetime.utcnow()
    db.aptitude_tests.update_one(
        {"user_id": g.user_id},
        {"$set": {
            "user_id": g.user_id,
            "logical_score": logical_score,
            "numerical_score": numerical_score,
            "analytical_score": analytical_score,
            "interest_score": interest_score,
            "overall_score": overall_score,
            "completed_at": now
        }},
        upsert=True
    )

    # Auto-generate career recommendations
    profile = db.student_profiles.find_one({"user_id": g.user_id}) or {}
    scores_doc = db.academic_scores.find_one({"user_id": g.user_id}) or {}

    student_data = {
        "tenth": scores_doc.get("tenth", {}),
        "twelfth": scores_doc.get("twelfth", {}),
        "aptitude": {
            "logical_score": logical_score,
            "numerical_score": numerical_score,
            "analytical_score": analytical_score,
            "interest_score": interest_score,
            "overall_score": overall_score
        },
        "interests": profile.get("interests", []),
        "skills": profile.get("skills", [])
    }

    recommendations = get_career_recommendations(student_data)
    if recommendations:
        db.career_recommendations.update_one(
            {"user_id": g.user_id},
            {"$set": {
                "user_id": g.user_id,
                "recommendations": recommendations,
                "generated_at": now
            }},
            upsert=True
        )

    return jsonify({
        "scores": {
            "logical_score": logical_score,
            "numerical_score": numerical_score,
            "analytical_score": analytical_score,
            "interest_score": interest_score,
            "overall_score": overall_score
        }
    }), 200
