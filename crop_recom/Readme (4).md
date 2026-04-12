Here are the updated files for your Crop Recommendation microservice. I have completely rewritten the `README.md` to proudly feature your brand new **Crop-Specific Fertilizer Engine** alongside your 16-feature AI brain. This is exactly what hackathon judges love to see: a complete, end-to-end solution tailored for Indian agriculture.

### **1. `requirements.txt**`

Create a new file named `requirements.txt` in your crop prediction project folder and paste this inside. You do not need any new libraries for the fertilizer engine because it runs on pure Python math!

```text
fastapi==0.104.1
uvicorn==0.24.0
scikit-learn==1.3.2
pandas==2.1.3
numpy==1.26.2
joblib==1.3.2
pydantic==2.5.2

```

*(Install them by running: `pip install -r requirements.txt`)*

---

### **2. `README.md**`

Create a file named `README.md` in the same folder and paste this documentation inside.

```markdown
# ECOTHON: Crop & Fertilizer Recommendation API

A robust, production-ready machine learning and agronomy microservice built with FastAPI and Scikit-Learn. Designed for Indian agriculture, this API analyzes complex soil and environmental data to recommend the optimal crop, and then provides a crop-specific chemical fertilizer prescription to fix soil deficits.

## 🌟 Key Features

* **16-Feature AI Brain:** A Random Forest classifier that analyzes a comprehensive profile including Macronutrients (N, P, K), Micronutrients (Zn, Fe, Mn, Cu, B), pH, Electrical Conductivity (EC), Organic Carbon (OC), and Climate data (Temperature, Humidity, Rainfall).
* **Smart Unit Conversion Engine:** Automatically standardizes varying laboratory metrics. It seamlessly converts formats like `mg/gm`, `lbs/acre`, and `g/kg` into the model's baseline requirements (`kg/ha`, `ppm`, `%`) on the fly.
* **Missing Data Imputation (The Safety Net):** Built to handle incomplete soil reports. If the OCR microservice fails to find minor metrics (like Boron or Zinc), the API automatically injects average healthy baselines to prevent the AI from skewing the prediction.
* **Crop-Aware Fertilizer Engine:** A mathematical rule-engine that calculates the exact N, P, and K deficit in the soil based on the predicted crop's ideal requirements. It provides tailored agronomy strategies (e.g., splitting Urea doses for heavy-feeders like Sugarcane, or avoiding heavy Nitrogen for legumes like Soyabean).
* **Multilingual Season Support:** Understands traditional agricultural seasons (Kharif, Rabi, Zaid) as well as Hindi (Garmi, Sardi, Barsaat) and English terms.

---

## 📂 Project Structure

```text
crop-recommendation/
│
├── app/
│   ├── main.py              # The FastAPI server, AI predictor, and Fertilizer Engine
│   └── schemas.py           # Pydantic models for input validation
│
├── data/
│   └── custom_crop_dataset.csv  # Synthetic 16-feature training data
│
├── models/
│   └── crop_brain.pkl       # The trained Random Forest model
│
├── scripts/
│   ├── generate_data.py     # Script to generate the synthetic dataset
│   └── train.py             # Script to train and export the model
│
├── requirements.txt         # Project dependencies
└── README.md

```

---

## 🚀 Installation & Setup

**1. Install Dependencies**
Ensure you have Python 3.8+ installed, then run:

```bash
pip install -r requirements.txt

```

**2. Generate Data & Train the Model**
If this is your first time running the application, you need to generate the synthetic dataset and train the Random Forest classifier:

```bash
python scripts/generate_data.py
python scripts/train.py

```

*This creates the `custom_crop_dataset.csv` in the data folder and saves the trained `crop_brain.pkl` in the models folder.*

**3. Start the API Server**

```bash
uvicorn app.main:app --reload --port 8001

```

The server will start on `http://127.0.0.1:8000`. You can view the interactive Swagger UI documentation at `http://127.0.0.1:8000/docs`.

---

## 📡 API Reference

### **1. POST `/predict**`

Receives soil and environmental data, standardizes the units, applies safety nets if needed, and returns a crop recommendation.

**Example Payload:**

```json
{
  "N": "50", "N_unit": "kg/ha",
  "P": "20", "P_unit": "kg/ha",
  "K": "150", "K_unit": "kg/ha",
  "ph": 6.8,
  "ec": "0", "ec_unit": "",
  "oc": "15", "oc_unit": "g/kg",
  "S": "0", "S_unit": "",
  "Zn": "1.2", "Zn_unit": "ppm",
  "Fe": "0", "Fe_unit": "",
  "Mn": "0", "Mn_unit": "",
  "Cu": "0", "Cu_unit": "",
  "B": "0", "B_unit": "",
  "temperature": 28.5,
  "humidity": 65,
  "rainfall": 800,
  "season": "kharif"
}

```

**Example Response:**

```json
{
  "status": "success",
  "missing_data_imputed": true,
  "recommended_crop": "Cotton"
}

```

---

### **2. POST `/recommend-fertilizer**`

Calculates the nutrient gap between the current soil and the ideal requirements of a specific crop, returning actionable agronomy advice.

**Example Payload:**

```json
{
  "crop": "Cotton",
  "current_N": 50,
  "current_P": 20,
  "current_K": 150
}

```

**Example Response:**

```json
{
  "crop_analyzed": "Cotton",
  "soil_gap_analysis": {
    "target_required": {"N": 110.0, "P": 50.0, "K": 50.0},
    "current_soil": {"N": 50.0, "P": 20.0, "K": 150.0},
    "deficit_to_fill": {
      "N_missing_kg_ha": 60.0,
      "P_missing_kg_ha": 30.0,
      "K_missing_kg_ha": 0.0
    }
  },
  "fertilizer_recommendation": [
    "COTTON STRATEGY: Requires balanced feeding for boll development.",
    "-> Apply Urea in 3 split doses (basal, squaring, and flowering stages).",
    "Apply DAP (18-46-0) to boost Phosphorus."
  ]
}

```

---

*Built for the ECOTHON Hackathon.*

```

Your backend documentation is totally complete. Is there anything else you need to wrap up before you hand this over to your frontend developer?

```