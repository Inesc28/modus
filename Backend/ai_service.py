import os
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

load_dotenv()

router = APIRouter(prefix="/api/ai", tags=["IA Cognitiva"])


class StudyMethodResponse(BaseModel):
    is_hybrid: bool = Field(
        description="True si combina dos técnicas (ej. teoría + práctica/código/cálculo), False si es un solo método."
    )
    name: str = Field(
        description="Nombre corto del método o combinación híbrida (ej. 'Pomodoro + Síntesis Feynman' o 'Active Recall')."
    )
    tagline: str = Field(
        description="Subtítulo breve de 4 a 7 palabras resumiendo el enfoque."
    )
    description: str = Field(
        description="Explicación personalizada de 2 a 3 líneas justificando por qué este método o combinación funciona para esa asignatura específica y esa tarea."
    )
    steps: list[str] = Field(
        description="Exactamente 4 pasos accionables, concretos y adaptados a la materia para ejecutar la sesión de estudio."
    )

class RecommendationRequest(BaseModel):
    subject_name: str
    subject_type: str  
    task_title: str

@router.post("/recommend-method", response_model=StudyMethodResponse)
def recommend_study_method(payload: RecommendationRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Falta configurar GEMINI_API_KEY en el servidor.")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    Eres el motor de calibración cognitiva de Modus, un gestor académico universitario.
    Analiza la siguiente asignatura y tarea pendiente:
    - Asignatura: "{payload.subject_name}"
    - Clasificación base: "{payload.subject_type}"
    - Tarea prioritaria: "{payload.task_title}"

    Instrucciones:
    1. Evalúa el nombre real de la asignatura, no solo su clasificación base. Muchas materias universitarias (como programación, redes, física, algoritmos, arquitectura o ingeniería de software) exigen comprender teoría abstracta Y resolver problemas o programar.
    2. Si la materia o tarea requiere ambos frentes, recomienda un MÉTODO HÍBRIDO (ej. 'Active Recall + Pomodoro Técnico', 'Síntesis Feynman + Resolución Deliberada', 'Mapas Conceptuales + Práctica en Laboratorio') y marca is_hybrid = true.
    3. Si la tarea es puramente conceptual o puramente mecánica, recomienda un método único especializado y marca is_hybrid = false.
    4. Redacta los 4 pasos de forma práctica y directa para un estudiante universitario, mencionando elementos propios del contexto de la materia cuando aplique.
    """

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=StudyMethodResponse,
                temperature=0.4,
            ),
        )

        return response.parsed
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Error al consultar Gemini: {str(e)}")