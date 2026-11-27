from flask import Flask, request, jsonify
from flask_cors import CORS

import joblib
import os
import re

from bs4 import BeautifulSoup
from scipy.sparse import hstack


# ==========================================
# 1. INITIALIZE FLASK APPLICATION
# ==========================================

app = Flask(__name__)

CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


# ==========================================
# 2. LOAD TRAINED ML MODEL
# ==========================================

print("Loading SpamGuard AI model...")

model = joblib.load(
    os.path.join(BASE_DIR, "spamguard_svm.pkl")
)

word_vectorizer = joblib.load(
    os.path.join(BASE_DIR, "word_vectorizer.pkl")
)

char_vectorizer = joblib.load(
    os.path.join(BASE_DIR, "char_vectorizer.pkl")
)

print("SpamGuard AI Model Loaded Successfully!")

print("Model Classes:", model.classes_)

print("Expected Features:", model.n_features_in_)


# ==========================================
# 3. EMAIL PREPROCESSING FUNCTION
# ==========================================

def clean_email(text):

    # Convert text into string
    text = str(text)

    # Convert to lowercase
    text = text.lower()

    # Replace URLs
    text = re.sub(
        r'https?://\S+|www\.\S+',
        ' URLTOKEN ',
        text
    )

    # Replace email addresses
    text = re.sub(
        r'\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b',
        ' EMAILTOKEN ',
        text
    )

    # Remove HTML tags
    text = BeautifulSoup(
        text,
        "html.parser"
    ).get_text(" ")

    # Remove unnecessary control characters
    text = re.sub(
        r'[\r\n\t]+',
        ' ',
        text
    )

    # Normalize multiple spaces
    text = re.sub(
        r'\s+',
        ' ',
        text
    )

    return text.strip()


# ==========================================
# 4. HOME ROUTE
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({

        "message": "SpamGuard AI Backend is Running!",

        "status": "active",

        "model": "Linear SVM",

        "features": "Word TF-IDF + Character TF-IDF"

    })


# ==========================================
# 5. EMAIL SPAM PREDICTION ROUTE
# ==========================================

@app.route("/predict", methods=["POST"])
def predict():

    try:

        # Get JSON data from React
        data = request.get_json(silent=True)

        if not isinstance(data, dict):

            return jsonify({

                "error": "Invalid request data",

                "status": "failed"

            }), 400

        # Get email message
        email = data.get("email", "")

        if not isinstance(email, str):

            return jsonify({

                "error": "Email must be text",

                "status": "failed"

            }), 400

        email = email.strip()

        # Check empty email
        if not email:

            return jsonify({

                "error": "Please enter an email message",

                "status": "failed"

            }), 400


        # ==================================
        # 6. PREPROCESS EMAIL
        # ==================================

        cleaned_email = clean_email(email)


        # ==================================
        # 7. WORD-LEVEL TF-IDF FEATURES
        # ==================================

        word_features = word_vectorizer.transform(
            [cleaned_email]
        )


        # ==================================
        # 8. CHARACTER-LEVEL TF-IDF FEATURES
        # ==================================

        char_features = char_vectorizer.transform(
            [cleaned_email]
        )


        # ==================================
        # 9. COMBINE BOTH FEATURE SETS
        # ==================================

        email_vector = hstack([

            word_features,

            char_features

        ])


        # ==================================
        # 10. CHECK FEATURE DIMENSIONS
        # ==================================

        expected_features = model.n_features_in_

        actual_features = email_vector.shape[1]

        if actual_features != expected_features:

            raise ValueError(

                f"Feature mismatch: Model expects "
                f"{expected_features}, but received "
                f"{actual_features}"

            )


        # ==================================
        # 11. PREDICT EMAIL CATEGORY
        # ==================================

        prediction = model.predict(email_vector)[0]
        score = model.decision_function(email_vector)[0]

        print("\n========== EMAIL ANALYSIS ==========")
        print("Original Email:", email)
        print("Cleaned Email:", cleaned_email)
        print("Prediction:", prediction)
        print("Decision Score:", score)
        print("====================================")

        prediction = str(prediction).lower()


        # ==================================
        # 12. DETERMINE EMAIL STATUS
        # ==================================

        if prediction == "spam":

            result = "Spam"

            title = "Spam Email Detected!"

        else:

            result = "Ham"

            title = "Legitimate Email Detected!"


        # ==================================
        # 13. RETURN PREDICTION TO REACT
        # ==================================

        return jsonify({

            "email": email,

            "prediction": result,

            "status": "success",

            "message": "Email analyzed successfully",

            "title": title,

            "model": "Linear SVM"

        })


    except Exception as e:

        print("Prediction Error:", str(e))

        return jsonify({

            "error": str(e),

            "status": "failed"

        }), 500


# ==========================================
# 14. RUN FLASK SERVER
# ==========================================

if __name__ == "__main__":

    app.run(

        host="127.0.0.1",

        port=5000,

        debug=True

    )