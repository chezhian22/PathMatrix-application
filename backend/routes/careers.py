from datetime import datetime
from flask import Blueprint, request, jsonify, g
from app import db
from middleware.auth_middleware import jwt_required
from services.gemini_service import get_career_roadmap

careers_bp = Blueprint("careers", __name__)

@careers_bp.route("/recommendations", methods=["GET"])
@jwt_required
def get_recommendations():
    doc = db.career_recommendations.find_one({"user_id": g.user_id})
    if not doc:
        return jsonify({"recommendations": [], "generated_at": None}), 200

    return jsonify({
        "recommendations": doc.get("recommendations", []),
        "generated_at": doc.get("generated_at", "").isoformat() if doc.get("generated_at") else None
    }), 200


@careers_bp.route("/roadmap", methods=["POST"])
@jwt_required
def get_roadmap():
    data = request.get_json()
    career_name = data.get("career_name", "").strip()

    if not career_name:
        return jsonify({"error": "career_name is required"}), 400

    # Check if roadmap already exists
    existing = db.career_roadmaps.find_one({"user_id": g.user_id, "career_name": career_name})
    if existing:
        existing["_id"] = str(existing["_id"])
        return jsonify(existing), 200

    profile = db.student_profiles.find_one({"user_id": g.user_id}) or {}
    roadmap = get_career_roadmap(career_name, profile)

    if not roadmap:
        return jsonify({"error": "Failed to generate roadmap"}), 500

    doc = {
        "user_id": g.user_id,
        "career_name": career_name,
        "roadmap": roadmap,
        "created_at": datetime.utcnow()
    }
    result = db.career_roadmaps.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    doc["created_at"] = doc["created_at"].isoformat()

    return jsonify(doc), 200
