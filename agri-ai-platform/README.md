
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
Model 2 — Crop Price Prediction API
Endpoint
GET http://127.0.0.1:8000/price/predict
Model 2 — Crop Price Prediction API
Endpoint
GET http://127.0.0.1:8000/price/predict
Final API Links for Full-Stack Developer

Send them these three links:

Backend Base
http://127.0.0.1:8000
Disease Model
POST http://127.0.0.1:8000/disease/predict
Price Prediction Model
GET http://127.0.0.1:8000/price/predict?crop=wheat&month=5
API Docs
http://127.0.0.1:8000/docs