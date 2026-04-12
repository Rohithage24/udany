import tensorflow as tf
import numpy as np
from PIL import Image
import json
import os
from io import BytesIO

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_PATH = os.path.join(BASE_DIR, "models", "disease_model.h5")
LABELS_PATH = os.path.join(BASE_DIR, "models", "class_labels.json")
INFO_PATH = os.path.join(BASE_DIR, "models", "disease_info.json")

model = tf.keras.models.load_model(MODEL_PATH, compile=False)

with open(LABELS_PATH, "r") as f:
    class_labels = json.load(f)

with open(INFO_PATH, "r") as f:
    disease_info = json.load(f)


def preprocess_image(image_bytes):
    img = Image.open(BytesIO(image_bytes)).convert("RGB")
    img = img.resize((224, 224))
    img = np.array(img) / 255.0
    img = np.expand_dims(img, axis=0)
    return img


def predict_disease(image_bytes):   # ✅ now expects bytes

    img = preprocess_image(image_bytes)

    preds = model.predict(img)
    predicted_index = int(np.argmax(preds))
    confidence = float(np.max(preds))

    predicted_class = class_labels[predicted_index]
    info = disease_info.get(predicted_class, {})

    return {
        "crop": info.get("crop", "Unknown"),
        "disease": info.get("disease", predicted_class),
        "confidence": confidence,
        "treatment": info.get("treatment", "No data"),
        "precaution": info.get("precautions", "No data")
    }