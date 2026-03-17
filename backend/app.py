from flask import Flask
from flask_cors import CORS
from pymongo import MongoClient
from config import Config

client = MongoClient(Config.MONGO_URI)
db = client.get_database("pathmatrix")

def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = Config.SECRET_KEY

    CORS(app, resources={r"/*": {"origins": "*"}})

    from routes.auth import auth_bp
    from routes.student import student_bp
    from routes.aptitude import aptitude_bp
    from routes.careers import careers_bp
    from routes.chatbot import chatbot_bp
    from routes.feedback import feedback_bp
    from routes.admin import admin_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(student_bp, url_prefix="/student")
    app.register_blueprint(aptitude_bp, url_prefix="/aptitude")
    app.register_blueprint(careers_bp, url_prefix="/careers")
    app.register_blueprint(chatbot_bp, url_prefix="/chatbot")
    app.register_blueprint(feedback_bp, url_prefix="/feedback")
    app.register_blueprint(admin_bp, url_prefix="/admin")

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
