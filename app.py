from flask import Flask, render_template, request, jsonify
import json
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import nltk

app = Flask(__name__)

# Load FAQ data
with open("faqs.json", "r", encoding="utf-8") as file:
    faqs = json.load(file)

# Get questions
questions = [faq["question"] for faq in faqs]

# Convert FAQ questions into TF-IDF vectors
vectorizer = TfidfVectorizer(
    lowercase=True,
    stop_words="english"
)

question_vectors = vectorizer.fit_transform(questions)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/ask", methods=["POST"])
def ask():

    data = request.get_json()

    user_question = data.get("question", "").strip()

    if not user_question:
        return jsonify({
            "answer": "Please enter a question."
        })

    # Convert user question into vector
    user_vector = vectorizer.transform([user_question])

    # Calculate similarity
    similarities = cosine_similarity(
        user_vector,
        question_vectors
    )[0]

    # Find highest similarity
    best_match_index = similarities.argmax()
    best_score = similarities[best_match_index]

    print("Question:", user_question)
    print("Best match:", questions[best_match_index])
    print("Similarity:", best_score)

    # Use a lower threshold for FAQ matching
    if best_score >= 0.15:
        answer = faqs[best_match_index]["answer"]
    else:
        answer = (
            "Sorry, I couldn't find a relevant answer. "
            "Please try asking the question differently."
        )

    return jsonify({
        "answer": answer
    })


if __name__ == "__main__":
    app.run(debug=True)