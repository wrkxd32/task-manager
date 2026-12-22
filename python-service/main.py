from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from analyzer import analyze

app = FastAPI(title="AI Task Analyzer", version="1.0.0")


class AnalyzeRequest(BaseModel):
    text: str


class AnalyzeResponse(BaseModel):
    priority: str
    category: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze_text(payload: AnalyzeRequest):
    if not payload.text or not payload.text.strip():
        raise HTTPException(status_code=400, detail="text не может быть пустым")

    try:
        return analyze(payload.text)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Ошибка анализа: {exc}")
