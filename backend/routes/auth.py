import jwt
import bcrypt
import secrets
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from app import db
from config import Config
from services.email_service import send_welcome_email, send_reset_email

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    username = data.get("username", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    full_name = data.get("full_name", "").strip()
    phone = data.get("phone", "")
    date_of_birth = data.get("date_of_birth", "")
    gender = data.get("gender", "")
    address = data.get("address", "")
    interests = data.get("interests", [])
    skills = data.get("skills", [])
    extracurricular = data.get("extracurricular", "")
    tenth = data.get("tenth", {})
    twelfth = data.get("twelfth", {})

    if not username or not email or not password:
        return jsonify({"error": "Username, email, and password are required"}), 400

    if db.users.find_one({"email": email}):
        return jsonify({"error": "Email already registered"}), 409

    if db.users.find_one({"username": username}):
        return jsonify({"error": "Username already taken"}), 409

    password_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    now = datetime.utcnow()

    user_result = db.users.insert_one({
        "username": username,
        "email": email,
        "password_hash": password_hash,
        "role": "student",
        "created_at": now
    })
    user_id = str(user_result.inserted_id)

    db.student_profiles.insert_one({
        "user_id": user_id,
        "full_name": full_name,
        "phone": phone,
        "date_of_birth": date_of_birth,
        "gender": gender,
        "address": address,
        "interests": interests,
        "skills": skills,
        "extracurricular": extracurricular
    })

    if tenth or twelfth:
        db.academic_scores.insert_one({
            "user_id": user_id,
            "tenth": tenth,
            "twelfth": twelfth
        })

    send_welcome_email(email, full_name or username)

    return jsonify({"message": "Account created successfully"}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    user = db.users.find_one({"username": username})
    if not user:
        user = db.users.find_one({"email": username.lower()})

    if not user or not bcrypt.checkpw(password.encode(), user["password_hash"].encode()):
        return jsonify({"error": "Invalid credentials"}), 401

    token = jwt.encode(
        {
            "user_id": str(user["_id"]),
            "role": user["role"],
            "exp": datetime.utcnow() + timedelta(days=7)
        },
        Config.SECRET_KEY,
        algorithm="HS256"
    )

    return jsonify({"token": token, "role": user["role"]}), 200


@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json()
    email = data.get("email", "").strip().lower()

    if not email:
        return jsonify({"error": "Email is required"}), 400

    user = db.users.find_one({"email": email})
    if not user:
        return jsonify({"message": "If this email exists, a reset link has been sent"}), 200

    reset_token = secrets.token_urlsafe(32)
    db.users.update_one(
        {"email": email},
        {"$set": {"reset_token": reset_token, "reset_token_exp": datetime.utcnow() + timedelta(hours=1)}}
    )

    reset_link = f"http://localhost:5173/reset-password?token={reset_token}"
    send_reset_email(email, reset_link)

    return jsonify({"message": "If this email exists, a reset link has been sent"}), 200
