import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib
import os

print("Loading dataset...")
df = pd.read_csv('data/custom_crop_dataset.csv')

# Exact 16 Features in perfect order
X = df[['N', 'P', 'K', 'ph', 'ec', 'oc', 'S', 'Zn', 'Fe', 'Mn', 'Cu', 'B', 'temperature', 'humidity', 'rainfall', 'season_number']]
y = df['label']

print("Training 16-Feature Random Forest Model...")
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X, y)

print("Saving trained model...")
os.makedirs('models', exist_ok=True)
joblib.dump(model, 'models/crop_brain.pkl')
print("Model saved successfully as models/crop_brain.pkl!")