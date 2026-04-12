import joblib
import numpy as np

model = joblib.load("models/price_model.pkl")
encoder = joblib.load("models/crop_encoder.pkl")

def predict_price(crop: str, month: int):

    crop_encoded = encoder.transform([crop])[0]

    X = np.array([[crop_encoded, month]])

    prediction = model.predict(X)

    return float(prediction[0])