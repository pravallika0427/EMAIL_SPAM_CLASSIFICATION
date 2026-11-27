# 🛡️ SpamGuard AI – Intelligent Email Spam Classification

An AI-powered email security platform that detects spam and legitimate emails using Machine Learning. SpamGuard AI uses a Linear Support Vector Machine (SVM) with Word and Character TF-IDF feature extraction to classify email messages.

---

## 🚀 Project Overview

SpamGuard AI is designed to identify unwanted and potentially harmful email messages. It analyzes email content, extracts important textual features, and predicts whether an email belongs to the Spam or Ham (Legitimate) category.

The project combines a Machine Learning model with a modern web interface to provide an interactive email classification experience.

## ✨ Key Features

- **Email Spam Detection:** Classifies emails as Spam or Ham.
- **Machine Learning:** Uses a Linear Support Vector Machine classifier.
- **TF-IDF Feature Extraction:** Combines word-level and character-level features.
- **URL Threat Scanner:** Provides a separate interface for scanning suspicious URLs.
- **Email History:** Maintains previously analyzed email records.
- **Analytics Dashboard:** Displays email classification statistics and visualizations.
- **Model Performance:** Presents model evaluation metrics and confusion matrix.
- **Modern UI:** Professional dark-themed interface with interactive components.

## 🧠 Machine Learning Model

The project uses a supervised machine learning approach.

| Component | Description |
|---|---|
| Algorithm | Linear Support Vector Machine |
| Feature Extraction | Word TF-IDF + Character TF-IDF |
| Classification | Binary Classification |
| Classes | Spam and Ham |
| Train-Test Split | 80% Training / 20% Testing |
| Test Accuracy | 98.40% |

### Model Evaluation

The model achieved the following results on the held-out test dataset:

| Metric | Score |
|---|---:|
| Overall Accuracy | 98.40% |
| Ham Precision | 98.20% |
| Spam Precision | 98.87% |
| Ham Recall | 99.51% |
| Spam Recall | 95.88% |
| Ham F1-Score | 98.85% |
| Spam F1-Score | 97.35% |

*Note: These are the reported evaluation results from the model's test dataset. Performance on new emails may vary.*

## 🛠️ Technologies Used

### Machine Learning & Backend
- Python
- Flask
- Scikit-learn
- Pandas
- NumPy
- TF-IDF Vectorization
- Linear SVM

### Frontend
- React.js
- Vite
- HTML5
- CSS3
- JavaScript
- Recharts

### Development Tools
- Visual Studio Code
- Jupyter Notebook
- Git
- GitHub

## 📂 Project Structure

```text
EMAIL_SPAM_CLASSIFICATION/
│
├── backend/
│   ├── app.py
│   ├── test_model.py
│   ├── spamguard_svm.pkl
│   ├── word_vectorizer.pkl
│   └── char_vectorizer.pkl
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Charts.jsx
│   │   ├── MLModels.jsx
│   │   ├── MLModels.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Python 3.12
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/pravallika0427/EMAIL_SPAM_CLASSIFICATION.git
```

```bash
cd EMAIL_SPAM_CLASSIFICATION
```

### 2. Set Up the Backend

Open a terminal:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required Python dependencies used by the backend:

```bash
pip install flask flask-cors pandas numpy scikit-learn beautifulsoup4
```

Start the Flask server:

```bash
python app.py
```

The backend should run at:

`http://127.0.0.1:5000`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

## 🔄 How It Works

1. **Email Input:** The user enters an email message.
2. **Preprocessing:** The text is cleaned and normalized.
3. **Feature Extraction:** Word and character TF-IDF features are generated.
4. **Classification:** The Linear SVM model analyzes the extracted features.
5. **Prediction:** The system returns Spam or Ham.

## 🎯 Project Objectives

- Detect unwanted email messages using Machine Learning.
- Explore text preprocessing and feature extraction techniques.
- Apply supervised learning for binary email classification.
- Build an interactive web application for email security.
- Demonstrate the practical application of Machine Learning in cybersecurity.

## 🔮 Future Enhancements

- Real-time email security integration.
- Improved phishing URL detection.
- Explainable AI for classification decisions.
- Advanced threat intelligence integration.
- Continuous model improvement using new datasets.

## 👩‍💻 Developer

**Pravalika**

B.Tech – Computer Science and Engineering (Cybersecurity)

Project: SpamGuard AI – Email Spam Classification using Machine Learning

## 📜 License

This project is intended for educational and academic purposes.
