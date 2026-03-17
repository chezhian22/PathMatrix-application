from datetime import datetime
from flask import Blueprint, request, jsonify, g
from app import db
from middleware.auth_middleware import jwt_required
from services.gemini_service import get_chatbot_response

chatbot_bp = Blueprint("chatbot", __name__)

@chatbot_bp.route("/message", methods=["POST"])
@jwt_required
def send_message():
    data = request.get_json()
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"error": "Message is required"}), 400

    profile = db.student_profiles.find_one({"user_id": g.user_id}) or {}
    recommendations_doc = db.career_recommendations.find_one({"user_id": g.user_id}) or {}
    recs = recommendations_doc.get("recommendations", [])
    top_career = recs[0]["career"] if recs else "Not determined yet"

    student_context = {
        "name": profile.get("full_name", "Student"),
        "interests": profile.get("interests", []),
        "skills": profile.get("skills", []),
        "top_career": top_career
    }

    bot_response = get_chatbot_response(user_message, student_context)
    now = datetime.utcnow()

    user_msg = {"role": "user", "text": user_message, "timestamp": now}
    bot_msg = {"role": "bot", "text": bot_response, "timestamp": now}

    db.chat_history.update_one(
        {"user_id": g.user_id},
        {"$push": {"messages": {"$each": [user_msg, bot_msg]}}},
        upsert=True
    )

    return jsonify({"response": bot_response}), 200


@chatbot_bp.route("/history", methods=["GET"])
@jwt_required
def get_history():
    doc = db.chat_history.find_one({"user_id": g.user_id})
    if not doc:
        return jsonify({"messages": []}), 200

    messages = []
    for m in doc.get("messages", []):
        messages.append({
            "role": m["role"],
            "text": m["text"],
            "timestamp": m["timestamp"].isoformat() if hasattr(m.get("timestamp"), "isoformat") else str(m.get("timestamp", ""))
        })

    return jsonify({"messages": messages}), 200
