from fastapi import APIRouter
from app.services.price_predictor import predict_price

router = APIRouter(prefix="/price", tags=["Market Price"])


@router.get("/predict")
def price_prediction(crop: str, month: int):

    price = predict_price(crop, month)

    return {
        "crop": crop,
        "month": month,
        "predicted_price": price
    }