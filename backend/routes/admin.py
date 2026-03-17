from bson import ObjectId
from flask import Blueprint, request, jsonify, g
from app import db
from middleware.auth_middleware import admin_required

admin_bp = Blueprint("admin", __name__)

def serialize_doc(doc):
    if doc:
        doc["_id"] = str(doc["_id"])
        for k, v in doc.items():
            if hasattr(v, "isoformat"):
                doc[k] = v.isoformat()
    return doc


@admin_bp.route("/students", methods=["GET"])
@admin_required
def get_students():
    search = request.args.get("search", "").strip()
    query = {}
    if search:
        query = {
            "$or": [
                {"username": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}}
            ]
        }

    users = list(db.users.find(query, {"password_hash": 0, "reset_token": 0}))
    result = []
    for user in users:
        user = serialize_doc(user)
        profile = db.student_profiles.find_one({"user_id": user["_id"]})
        aptitude = db.aptitude_tests.find_one({"user_id": user["_id"]})
        result.append({
            "id": user["_id"],
            "username": user.get("username"),
            "email": user.get("email"),
            "role": user.get("role"),
            "created_at": user.get("created_at"),
            "full_name": profile.get("full_name", "") if profile else "",
            "test_taken": aptitude is not None
        })

    return jsonify({"students": result}), 200


@admin_bp.route("/students/<student_id>", methods=["GET"])
@admin_required
def get_student(student_id):
    try:
        user = db.users.find_one({"_id": ObjectId(student_id)}, {"password_hash": 0, "reset_token": 0})
    except Exception:
        return jsonify({"error": "Invalid student ID"}), 400

    if not user:
        return jsonify({"error": "Student not found"}), 404

    user = serialize_doc(user)
    uid = user["_id"]

    profile = serialize_doc(db.student_profiles.find_one({"user_id": uid}))
    scores = serialize_doc(db.academic_scores.find_one({"user_id": uid}))
    aptitude = serialize_doc(db.aptitude_tests.find_one({"user_id": uid}))
    recs_doc = db.career_recommendations.find_one({"user_id": uid})
    recs = recs_doc.get("recommendations", []) if recs_doc else []

    return jsonify({
        "user": user,
        "profile": profile or {},
        "academic_scores": scores or {},
        "aptitude": aptitude or {},
        "recommendations": recs
    }), 200


@admin_bp.route("/students/<student_id>", methods=["DELETE"])
@admin_required
def delete_student(student_id):
    try:
        oid = ObjectId(student_id)
    except Exception:
        return jsonify({"error": "Invalid student ID"}), 400

    user = db.users.find_one({"_id": oid})
    if not user:
        return jsonify({"error": "Student not found"}), 404

    uid = str(user["_id"])
    db.users.delete_one({"_id": oid})
    for collection in ["student_profiles", "academic_scores", "aptitude_tests",
                        "career_recommendations", "career_roadmaps", "chat_history", "feedback"]:
        db[collection].delete_many({"user_id": uid})

    return jsonify({"message": "Student deleted successfully"}), 200


@admin_bp.route("/analytics", methods=["GET"])
@admin_required
def get_analytics():
    total_users = db.users.count_documents({"role": "student"})
    total_tests = db.aptitude_tests.count_documents({})

    pipeline = [
        {"$unwind": "$recommendations"},
        {"$group": {"_id": "$recommendations.career", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ]
    top_careers_raw = list(db.career_recommendations.aggregate(pipeline))
    top_careers = [{"career": item["_id"], "count": item["count"]} for item in top_careers_raw]

    return jsonify({
        "total_users": total_users,
        "total_tests": total_tests,
        "top_careers": top_careers
    }), 200


@admin_bp.route("/feedback", methods=["GET"])
@admin_required
def get_all_feedback():
    docs = list(db.feedback.find())
    result = []
    for doc in docs:
        doc = serialize_doc(doc)
        user = db.users.find_one({"_id": ObjectId(doc["user_id"])}, {"username": 1, "email": 1}) if doc.get("user_id") else None
        profile = db.student_profiles.find_one({"user_id": doc["user_id"]}) if doc.get("user_id") else None
        result.append({
            **doc,
            "student_name": (profile.get("full_name") if profile else None) or (user.get("username") if user else "Unknown"),
            "student_email": user.get("email") if user else ""
        })
    return jsonify({"feedback": result}), 200
