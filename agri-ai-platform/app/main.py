from fastapi import FastAPI
from app.api.disease_routes import router as disease_router
from app.api.price_routes import router as price_router

app = FastAPI(title="Agri AI Platform")

app.include_router(disease_router)
app.include_router(price_router)


@app.get("/")
def root():
    return {"message": "Agri AI Platform API Running"}