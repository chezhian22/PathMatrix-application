from flask import Blueprint, request, jsonify, g
from app import db
from middleware.auth_middleware import jwt_required

student_bp = Blueprint("student", __name__)

@student_bp.route("/profile", methods=["GET"])
@jwt_required
def get_profile():
    profile = db.student_profiles.find_one({"user_id": g.user_id})
    scores = db.academic_scores.find_one({"user_id": g.user_id})

    if profile:
        profile["_id"] = str(profile["_id"])
    if scores:
        scores["_id"] = str(scores["_id"])

    return jsonify({
        "profile": profile or {},
        "academic_scores": scores or {}
    }), 200


@student_bp.route("/profile", methods=["PUT"])
@jwt_required
def update_profile():
    data = request.get_json()
    allowed_fields = ["full_name", "phone", "date_of_birth", "gender", "address", "interests", "skills", "extracurricular"]
    update_data = {k: v for k, v in data.items() if k in allowed_fields}

    if not update_data:
        return jsonify({"error": "No valid fields to update"}), 400

    db.student_profiles.update_one(
        {"user_id": g.user_id},
        {"$set": update_data},
        upsert=True
    )
    return jsonify({"message": "Profile updated successfully"}), 200


@student_bp.route("/academic-scores", methods=["PUT"])
@jwt_required
def update_academic_scores():
    data = request.get_json()
    tenth = data.get("tenth")
    twelfth = data.get("twelfth")

    if tenth is None and twelfth is None:
        return jsonify({"error": "No academic scores provided"}), 400

    update_data = {}
    if tenth is not None:
        update_data["tenth"] = tenth
    if twelfth is not None:
        update_data["twelfth"] = twelfth

    db.academic_scores.update_one(
        {"user_id": g.user_id},
        {"$set": update_data},
        upsert=True
    )
    return jsonify({"message": "Academic scores updated successfully"}), 200
