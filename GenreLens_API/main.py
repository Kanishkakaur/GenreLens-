"""
Book Theme Percentage Predictor — FastAPI service

Endpoints:
  POST /predict/text   -> predict theme percentages from raw summary text
  POST /predict/file   -> upload a PDF/EPUB/TXT e-book, get theme percentages
  GET  /health         -> simple health check
"""

import os
import re
import shutil
import tempfile

import joblib
import numpy as np
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import nltk
from nltk.corpus import stopwords

import pdfplumber
from ebooklib import epub
import ebooklib
from bs4 import BeautifulSoup

from app.auth import router as auth_router
from app.dependencies import get_current_user

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Book Theme Percentage Predictor",
    description="Predicts action/romance/fantasy/etc. percentage breakdown from book text",
    version="1.0.0",
)

# Allow requests from any frontend during development (tighten this in production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")

# Download nltk stopwords once on startup if missing
try:
    stop_words = set(stopwords.words("english"))
except LookupError:
    nltk.download("stopwords")
    stop_words = set(stopwords.words("english"))

# Load model artifacts (exported from your Kaggle notebook)
try:
    model = joblib.load(os.path.join(MODEL_DIR, "theme_model.pkl"))
    vectorizer = joblib.load(os.path.join(MODEL_DIR, "tfidf_vectorizer.pkl"))
    label_names = joblib.load(os.path.join(MODEL_DIR, "label_names.pkl"))
except FileNotFoundError as e:
    raise RuntimeError(
        "Model files not found in /models. Download theme_model.pkl, "
        "tfidf_vectorizer.pkl, and label_names.pkl from your Kaggle notebook's "
        "Output panel and place them in book_theme_api/models/"
    ) from e


# ---------------------------------------------------------------------------
# Text processing helpers (must match training-time preprocessing exactly)
# ---------------------------------------------------------------------------

def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    words = [w for w in text.split() if w not in stop_words]
    return " ".join(words)


def chunk_text(text: str, words_per_chunk: int = 500, overlap: int = 50):
    words = text.split()
    chunks = []
    step = words_per_chunk - overlap
    for i in range(0, len(words), step):
        chunk = words[i:i + words_per_chunk]
        if len(chunk) < 50:
            continue
        chunks.append(" ".join(chunk))
    return chunks


def extract_text_from_pdf(filepath: str) -> str:
    text = ""
    with pdfplumber.open(filepath) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text


def extract_text_from_epub(filepath: str) -> str:
    book = epub.read_epub(filepath)
    text = ""
    for item in book.get_items():
        if item.get_type() == ebooklib.ITEM_DOCUMENT:
            soup = BeautifulSoup(item.get_content(), "html.parser")
            text += soup.get_text() + "\n"
    return text


def extract_book_text(filepath: str) -> str:
    lower = filepath.lower()
    if lower.endswith(".pdf"):
        return extract_text_from_pdf(filepath)
    elif lower.endswith(".epub"):
        return extract_text_from_epub(filepath)
    elif lower.endswith(".txt"):
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()
    else:
        raise ValueError("Unsupported file format. Use .pdf, .epub, or .txt")


def predict_percentages_from_text(text: str) -> dict:
    """Single-text prediction (used for short summaries)."""
    cleaned = clean_text(text)
    if not cleaned.strip():
        raise ValueError("Text is empty after cleaning.")
    vec = vectorizer.transform([cleaned])
    probs = model.predict_proba(vec)[0]
    probs = np.clip(probs, 1e-6, None)
    percentages = probs / probs.sum() * 100
    result = dict(zip(label_names, percentages.tolist()))
    return dict(sorted(result.items(), key=lambda x: -x[1]))


def predict_percentages_from_book(filepath: str, words_per_chunk: int = 500, overlap: int = 50) -> dict:
    """Chunk-and-average prediction for full-length e-books."""
    raw_text = extract_book_text(filepath)
    chunks = chunk_text(raw_text, words_per_chunk, overlap)

    if not chunks:
        raise ValueError("No usable text could be extracted from this file.")

    all_probs = []
    for chunk in chunks:
        cleaned = clean_text(chunk)
        if not cleaned.strip():
            continue
        vec = vectorizer.transform([cleaned])
        probs = model.predict_proba(vec)[0]
        all_probs.append(probs)

    if not all_probs:
        raise ValueError("No valid text chunks after cleaning.")

    avg_probs = np.mean(np.array(all_probs), axis=0)
    avg_probs = np.clip(avg_probs, 1e-6, None)
    percentages = avg_probs / avg_probs.sum() * 100

    result = dict(zip(label_names, percentages.tolist()))
    return {
        "chunks_processed": len(chunks),
        "percentages": dict(sorted(result.items(), key=lambda x: -x[1])),
    }


# ---------------------------------------------------------------------------
# Request/response schemas
# ---------------------------------------------------------------------------

class TextRequest(BaseModel):
    text: str


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health")
def health_check():
    return {"status": "ok", "categories": list(label_names)}


@app.post("/predict/text")
def predict_text(request: TextRequest, current_user: dict = Depends(get_current_user)):
    """Predict theme percentages from a short summary or paragraph of text.

    Requires a valid JWT (Authorization: Bearer <token>) from /auth/login.
    """
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text field cannot be empty.")

    try:
        result = predict_percentages_from_text(request.text)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {"percentages": result}


@app.post("/predict/file")
async def predict_file(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    """Upload a full e-book (PDF/EPUB/TXT) and get a theme percentage breakdown.

    Requires a valid JWT (Authorization: Bearer <token>) from /auth/login.
    """
    allowed_extensions = (".pdf", ".epub", ".txt")
    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {allowed_extensions}",
        )

    # Save upload to a temp file so extraction libraries can read it from disk
    suffix = os.path.splitext(file.filename)[1]
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        result = predict_percentages_from_book(tmp_path)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        os.remove(tmp_path)

    return {"filename": file.filename, **result}

