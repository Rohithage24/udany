from fastapi import APIRouter, UploadFile, File
from app.services.disease_predictor import predict_disease

router = APIRouter()

@router.post("/disease/predict")
async def detect_disease(file: UploadFile = File(...)):
    
    image_bytes = await file.read()   # ✅ FIX HERE

    result = predict_disease(image_bytes)

    return result