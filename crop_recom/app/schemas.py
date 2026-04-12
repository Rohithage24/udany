from pydantic import BaseModel
from typing import Optional

class CropInput(BaseModel):
    # Macronutrients
    N: float | str; N_unit: Optional[str] = "kg/ha"
    P: float | str; P_unit: Optional[str] = "kg/ha"
    K: float | str; K_unit: Optional[str] = "kg/ha"
    ph: float | str
    
    # EC & OC
    ec: float | str = 0.0; ec_unit: Optional[str] = "ds/m"
    oc: float | str = 0.0; oc_unit: Optional[str] = "%"
    
    # Sulphur & Micronutrients
    S: float | str = 0.0; S_unit: Optional[str] = "ppm"
    Zn: float | str = 0.0; Zn_unit: Optional[str] = "ppm"
    Fe: float | str = 0.0; Fe_unit: Optional[str] = "ppm"
    Mn: float | str = 0.0; Mn_unit: Optional[str] = "ppm"
    Cu: float | str = 0.0; Cu_unit: Optional[str] = "ppm"
    B: float | str = 0.0; B_unit: Optional[str] = "ppm"
    
    # Environment
    temperature: float
    humidity: float
    rainfall: float
    season: str


# --- FERTILIZER SCHEMA ---
class FertilizerInput(BaseModel):
    # Passed in from the Crop Recommendation model output
    crop: str

    # Current soil N, P, K values (from OCR model) — with optional unit support
    current_N: float | str = 0.0; N_unit: Optional[str] = "kg/ha"
    current_P: float | str = 0.0; P_unit: Optional[str] = "kg/ha"
    current_K: float | str = 0.0; K_unit: Optional[str] = "kg/ha"
