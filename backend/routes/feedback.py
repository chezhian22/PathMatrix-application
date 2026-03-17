from datetime import datetime
from flask import Blueprint, request, jsonify, g
from app import db
from middleware.auth_middleware import jwt_required

feedback_bp = Blueprint("feedback", __name__)

@feedback_bp.route("/submit", methods=["POST"])
@jwt_required
def submit_feedback():
    data = request.get_json()
    rating = data.get("rating")
    is_useful = data.get("is_useful")
    recommendation_helpful = data.get("recommendation_helpful")
    suggestions = data.get("suggestions", "")

    if rating is None or not (1 <= int(rating) <= 5):
        return jsonify({"error": "Rating must be between 1 and 5"}), 400

    db.feedback.insert_one({
        "user_id": g.user_id,
        "rating": int(rating),
        "is_useful": is_useful,
        "recommendation_helpful": recommendation_helpful,
        "suggestions": suggestions,
        "submitted_at": datetime.utcnow()
    })

    return jsonify({"message": "Feedback submitted successfully"}), 201


@feedback_bp.route("/my-feedback", methods=["GET"])
@jwt_required
def my_feedback():
    docs = list(db.feedback.find({"user_id": g.user_id}))
    for doc in docs:
        doc["_id"] = str(doc["_id"])
        if doc.get("submitted_at"):
            doc["submitted_at"] = doc["submitted_at"].isoformat()
    return jsonify({"feedback": docs}), 200
