from fastapi import FastAPI
from .schemas import CropInput, FertilizerInput
import joblib
import numpy as np
import os

app = FastAPI(title="Crop & Fertilizer Recommendation API")

# Load the trained model
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "crop_brain.pkl")
model = joblib.load(MODEL_PATH)


# ─────────────────────────────────────────────
# IDEAL NUTRIENT TARGETS  (averages from generate_data.py)
# Format: 'crop': { N, P, K ideal midpoints in kg/ha }
# ─────────────────────────────────────────────
IDEAL_CROP_REQUIREMENTS = {
    'wheat':     {'N': 125.0, 'P': 60.0,  'K': 50.0},
    'cotton':    {'N': 110.0, 'P': 50.0,  'K': 50.0},
    'jawar':     {'N':  90.0, 'P': 35.0,  'K': 35.0},
    'soyabean':  {'N':  30.0, 'P': 70.0,  'K': 30.0},  # Legume: low N, high P
    'sugarcane': {'N': 225.0, 'P': 90.0,  'K': 110.0},
    'tur':       {'N':  22.5, 'P': 50.0,  'K': 22.5},  # Legume: low N, moderate P
}


def standardize_value(value_str, unit, target_type):
    try:
        val = float(value_str)
    except (ValueError, TypeError):
        return 0.0

    if not unit:
        return val
    unit = unit.lower().strip()

    if target_type == "macro":           # Target unit: kg/ha
        if unit in ["lb/acre", "lbs/acre", "lb/ac", "lbs"]: return val * 1.12
        if unit in ["ppm", "mg/kg"]:                         return val * 2.24
        return val

    elif target_type == "ec":            # Target unit: dS/m
        if unit in ["ms/cm", "milli-siemens"]: return val
        return val

    elif target_type == "oc":            # Target unit: %
        if unit == "g/kg": return val / 10.0
        return val

    elif target_type == "micro":         # Target unit: ppm
        if unit == "mg/kg":  return val
        if unit == "kg/ha":  return val / 2.24
        return val

    return val


# ═════════════════════════════════════════════
#  ENDPOINT 1 — Crop Recommendation
# ═════════════════════════════════════════════
@app.post("/predict")
def predict_crop(data: CropInput):

    # 1. Standardize Units
    clean_N  = standardize_value(data.N,  data.N_unit,  "macro")
    clean_P  = standardize_value(data.P,  data.P_unit,  "macro")
    clean_K  = standardize_value(data.K,  data.K_unit,  "macro")
    try:
        clean_ph = float(data.ph)
    except ValueError:
        clean_ph = 7.0

    clean_ec = standardize_value(data.ec, data.ec_unit, "ec")
    clean_oc = standardize_value(data.oc, data.oc_unit, "oc")
    clean_S  = standardize_value(data.S,  data.S_unit,  "micro")
    clean_Zn = standardize_value(data.Zn, data.Zn_unit, "micro")
    clean_Fe = standardize_value(data.Fe, data.Fe_unit, "micro")
    clean_Mn = standardize_value(data.Mn, data.Mn_unit, "micro")
    clean_Cu = standardize_value(data.Cu, data.Cu_unit, "micro")
    clean_B  = standardize_value(data.B,  data.B_unit,  "micro")

    # 2. Safety Net Imputation for missing micronutrients
    used_safety_net = False
    if clean_ec == 0.0: clean_ec = 0.80; used_safety_net = True
    if clean_oc == 0.0: clean_oc = 0.65; used_safety_net = True
    if clean_S  == 0.0: clean_S  = 20.0; used_safety_net = True
    if clean_Zn == 0.0: clean_Zn = 1.50; used_safety_net = True
    if clean_Fe == 0.0: clean_Fe = 9.50; used_safety_net = True
    if clean_Mn == 0.0: clean_Mn = 6.00; used_safety_net = True
    if clean_Cu == 0.0: clean_Cu = 0.85; used_safety_net = True
    if clean_B  == 0.0: clean_B  = 0.55; used_safety_net = True

    # 3. Season → number
    season_mapping = {
        "kharif": 1, "monsoon": 1, "rainy": 1,  "varsha": 1,
        "rabi":   2, "winter":  2, "sardi": 2,
        "zaid":   3, "summer":  3, "garmi": 3,
        "all-year": 4, "annual": 4, "barahmasi": 4,
    }
    season_num = season_mapping.get(data.season.lower().strip(), 1)

    # 4. Predict
    features = np.array([[
        clean_N, clean_P, clean_K, clean_ph,
        clean_ec, clean_oc, clean_S, clean_Zn, clean_Fe, clean_Mn, clean_Cu, clean_B,
        data.temperature, data.humidity, data.rainfall, season_num
    ]])
    prediction = model.predict(features)

    return {
        "status": "success",
        "missing_data_imputed": used_safety_net,
        "recommended_crop": prediction[0],
    }


# ═════════════════════════════════════════════
#  ENDPOINT 2 — Fertilizer Recommendation
# ═════════════════════════════════════════════
@app.post("/recommend-fertilizer")
def recommend_fertilizer(data: FertilizerInput):
    crop_key = data.crop.lower().strip()

    # ── 1. Standardize incoming N / P / K units to kg/ha ──────────────────────
    current_N = standardize_value(data.current_N, data.N_unit, "macro")
    current_P = standardize_value(data.current_P, data.P_unit, "macro")
    current_K = standardize_value(data.current_K, data.K_unit, "macro")

    # ── 2. Fetch ideal targets (fallback → generic average) ───────────────────
    targets = IDEAL_CROP_REQUIREMENTS.get(crop_key, {'N': 100.0, 'P': 50.0, 'K': 50.0})

    # ── 3. Calculate deficits ──────────────────────────────────────────────────
    # deficit = how many kg/ha must still be added; 0 means already adequate
    deficit_N = max(0.0, targets['N'] - current_N)
    deficit_P = max(0.0, targets['P'] - current_P)
    deficit_K = max(0.0, targets['K'] - current_K)

    recommendations = []

    # ── 4. CROP-SPECIFIC AGRONOMY RULES ───────────────────────────────────────

    # ── Perfect soil ──────────────────────────────────────────────────────────
    if deficit_N == 0 and deficit_P == 0 and deficit_K == 0:
        recommendations.append(
            f"✅ Soil is perfectly balanced for {data.crop.capitalize()}! "
            "Apply Farm Yard Manure (FYM) @ 10 t/ha to maintain organic health."
        )

    # ── SUGARCANE ─────────────────────────────────────────────────────────────
    elif crop_key == 'sugarcane':
        recommendations.append(
            "🌿 SUGARCANE STRATEGY — Heavy-feeding cash crop. "
            f"Targets: N={targets['N']} | P={targets['P']} | K={targets['K']} kg/ha"
        )
        if deficit_N > 0:
            recommendations.append(
                f"  • Nitrogen deficit: {round(deficit_N, 1)} kg/ha. "
                "Split Urea (46-0-0) into 4 doses — at planting, 45 days, 90 days, and 120 days. "
                "Applying all at once causes leaching and burns roots."
            )
        if deficit_P > 0:
            recommendations.append(
                f"  • Phosphorus deficit: {round(deficit_P, 1)} kg/ha. "
                "Apply all required DAP (18-46-0) as a single basal dose at planting for strong root development."
            )
        if deficit_K > 0:
            recommendations.append(
                f"  • Potassium deficit: {round(deficit_K, 1)} kg/ha. "
                "Apply MOP (0-0-60) in 2 splits (planting + 90 days) to improve juice quality and stalk girth."
            )

    # ── SOYABEAN ──────────────────────────────────────────────────────────────
    elif crop_key == 'soyabean':
        recommendations.append(
            "🌱 SOYABEAN STRATEGY — Nitrogen-fixing legume. "
            f"Targets: N={targets['N']} | P={targets['P']} | K={targets['K']} kg/ha"
        )
        if deficit_N > 0:
            recommendations.append(
                f"  • Nitrogen deficit: {round(deficit_N, 1)} kg/ha. "
                "Apply only a small STARTER dose of Urea (≤ 20 kg/ha). "
                "Soyabean fixes its own nitrogen via root nodules — excess Urea will suppress this and reduce yield."
            )
        if deficit_P > 0:
            recommendations.append(
                f"  • Phosphorus deficit: {round(deficit_P, 1)} kg/ha. "
                "CRITICAL: Apply Single Super Phosphate (SSP 0-16-0) as basal dose. "
                "Phosphorus directly powers the root nodules that fix nitrogen."
            )
        if deficit_K > 0:
            recommendations.append(
                f"  • Potassium deficit: {round(deficit_K, 1)} kg/ha. "
                "Apply MOP (0-0-60) as a basal dose to improve pod filling and disease resistance."
            )

    # ── TUR (Pigeon Pea) ──────────────────────────────────────────────────────
    elif crop_key == 'tur':
        recommendations.append(
            "🌱 TUR (PIGEON PEA) STRATEGY — Nitrogen-fixing legume. "
            f"Targets: N={targets['N']} | P={targets['P']} | K={targets['K']} kg/ha"
        )
        if deficit_N > 0:
            recommendations.append(
                f"  • Nitrogen deficit: {round(deficit_N, 1)} kg/ha. "
                "Apply a very small starter dose of Urea only (≤ 15 kg/ha). "
                "Like Soyabean, Tur fixes its own N — over-application will reduce nodule activity."
            )
        if deficit_P > 0:
            recommendations.append(
                f"  • Phosphorus deficit: {round(deficit_P, 1)} kg/ha. "
                "Apply SSP (Single Super Phosphate) at sowing as a full basal dose."
            )
        if deficit_K > 0:
            recommendations.append(
                f"  • Potassium deficit: {round(deficit_K, 1)} kg/ha. "
                "Apply MOP (0-0-60) before sowing to improve stem strength and drought tolerance."
            )

    # ── COTTON ────────────────────────────────────────────────────────────────
    elif crop_key == 'cotton':
        recommendations.append(
            "🌿 COTTON STRATEGY — Balanced feeder, sensitive to Potassium. "
            f"Targets: N={targets['N']} | P={targets['P']} | K={targets['K']} kg/ha"
        )
        if deficit_N > 0:
            recommendations.append(
                f"  • Nitrogen deficit: {round(deficit_N, 1)} kg/ha. "
                "Split Urea (46-0-0) into 3 doses: basal + squaring stage + flowering stage. "
                "Use Neem-coated Urea to slow release and reduce loss."
            )
        if deficit_P > 0:
            recommendations.append(
                f"  • Phosphorus deficit: {round(deficit_P, 1)} kg/ha. "
                "Apply DAP (18-46-0) as a full basal dose before sowing."
            )
        if deficit_K > 0:
            recommendations.append(
                f"  • Potassium deficit: {round(deficit_K, 1)} kg/ha. "
                "⚠️ IMPORTANT: Apply MOP (0-0-60) at squaring stage. "
                "Low Potassium in cotton causes leaf reddening (red leaf spot) and poor boll weight."
            )

    # ── WHEAT ─────────────────────────────────────────────────────────────────
    elif crop_key == 'wheat':
        recommendations.append(
            "🌾 WHEAT STRATEGY — Standard grain crop, responds well to split N. "
            f"Targets: N={targets['N']} | P={targets['P']} | K={targets['K']} kg/ha"
        )
        if deficit_P > 0:
            recommendations.append(
                f"  • Phosphorus deficit: {round(deficit_P, 1)} kg/ha. "
                "Apply all required DAP (18-46-0) BEFORE sowing as a full basal dose. "
                "Wheat roots require phosphorus early for tillering — late application is ineffective."
            )
        if deficit_N > 0:
            recommendations.append(
                f"  • Nitrogen deficit: {round(deficit_N, 1)} kg/ha. "
                "Split Urea (46-0-0) into 2 doses: half at sowing + half at first irrigation (CRI stage, ~21 days)."
            )
        if deficit_K > 0:
            recommendations.append(
                f"  • Potassium deficit: {round(deficit_K, 1)} kg/ha. "
                "Apply MOP (0-0-60) as a basal dose before sowing to strengthen the stem and reduce lodging."
            )

    # ── JAWAR ─────────────────────────────────────────────────────────────────
    elif crop_key == 'jawar':
        recommendations.append(
            "🌾 JAWAR (SORGHUM) STRATEGY — Moderate feeder, drought tolerant. "
            f"Targets: N={targets['N']} | P={targets['P']} | K={targets['K']} kg/ha"
        )
        if deficit_N > 0:
            recommendations.append(
                f"  • Nitrogen deficit: {round(deficit_N, 1)} kg/ha. "
                "Apply Urea in 2 splits: half as basal dose + half at knee-height stage (30–35 days)."
            )
        if deficit_P > 0:
            recommendations.append(
                f"  • Phosphorus deficit: {round(deficit_P, 1)} kg/ha. "
                "Apply SSP or DAP as full basal dose at the time of sowing."
            )
        if deficit_K > 0:
            recommendations.append(
                f"  • Potassium deficit: {round(deficit_K, 1)} kg/ha. "
                "Apply MOP (0-0-60) as basal dose. Jawar is relatively potassium-efficient, "
                "so small doses are usually sufficient."
            )

    # ── GENERIC FALLBACK (unknown/future crop) ────────────────────────────────
    else:
        recommendations.append(
            f"ℹ️ GENERIC STRATEGY for {data.crop.capitalize()} — using standard NPK guidelines. "
            f"Targets: N={targets['N']} | P={targets['P']} | K={targets['K']} kg/ha"
        )
        if deficit_N > 20:
            recommendations.append(
                f"  • Nitrogen deficit: {round(deficit_N, 1)} kg/ha. Apply Urea (46-0-0)."
            )
        if deficit_P > 20:
            recommendations.append(
                f"  • Phosphorus deficit: {round(deficit_P, 1)} kg/ha. Apply DAP (18-46-0)."
            )
        if deficit_K > 20:
            recommendations.append(
                f"  • Potassium deficit: {round(deficit_K, 1)} kg/ha. Apply MOP (0-0-60)."
            )
        if deficit_N <= 20 and deficit_P <= 20 and deficit_K <= 20:
            recommendations.append(
                "  • All nutrient levels are close to adequate. "
                "Apply a light dose of balanced NPK (19-19-19) and organic compost."
            )

    # ── 5. Build the full response ─────────────────────────────────────────────
    return {
        "crop_analyzed": data.crop,
        "soil_gap_analysis": {
            "recommended_nutrient_targets_kg_ha": targets,
            "current_soil_nutrients_kg_ha": {
                "N": round(current_N, 2),
                "P": round(current_P, 2),
                "K": round(current_K, 2),
            },
            "deficit_to_fill_kg_ha": {
                "N_missing": round(deficit_N, 2),
                "P_missing": round(deficit_P, 2),
                "K_missing": round(deficit_K, 2),
            },
            "nutrient_status": {
                "N": "✅ Adequate" if deficit_N == 0 else f"⚠️ Low by {round(deficit_N, 1)} kg/ha",
                "P": "✅ Adequate" if deficit_P == 0 else f"⚠️ Low by {round(deficit_P, 1)} kg/ha",
                "K": "✅ Adequate" if deficit_K == 0 else f"⚠️ Low by {round(deficit_K, 1)} kg/ha",
            }
        },
        "fertilizer_recommendation": recommendations,
    }
