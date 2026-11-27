import joblib
import os
from scipy.sparse import hstack

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load all three files
model = joblib.load(os.path.join(BASE_DIR, "spamguard_svm.pkl"))

word_vectorizer = joblib.load(
    os.path.join(BASE_DIR, "word_vectorizer.pkl")
)

char_vectorizer = joblib.load(
    os.path.join(BASE_DIR, "char_vectorizer.pkl")
)

# Test emails
emails = [
    "Congratulations! You won a free prize. Click here to claim your reward now!",

    "Dear team, tomorrow we have a project review meeting at 10 AM. Please bring your reports. Thank you."
]

# Convert emails into combined features
word_features = word_vectorizer.transform(emails)
char_features = char_vectorizer.transform(emails)

combined_features = hstack([
    word_features,
    char_features
])

print("Word features:", word_features.shape)
print("Character features:", char_features.shape)
print("Combined features:", combined_features.shape)
print("Model expected features:", model.n_features_in_)

# Predict
predictions = model.predict(combined_features)

print("\nPREDICTION RESULTS")

for email, prediction in zip(emails, predictions):
    print("\nEmail:", email)
    print("Prediction:", prediction)