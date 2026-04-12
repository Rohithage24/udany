import pandas as pd
import numpy as np
import os

crop_profiles = {
    'Wheat': {'season_number': 2, 'N': (100, 150), 'P': (50, 70), 'K': (40, 60), 'temp': (15, 25), 'humidity': (50, 70), 'ph': (5.5, 7.5), 'rainfall': (300, 400)},
    'Cotton': {'season_number': 1, 'N': (100, 120), 'P': (40, 60), 'K': (40, 60), 'temp': (21, 30), 'humidity': (50, 70), 'ph': (5.8, 8.0), 'rainfall': (700, 1200)},
    'Jawar': {'season_number': 1, 'N': (80, 100), 'P': (30, 40), 'K': (30, 40), 'temp': (26, 30), 'humidity': (40, 60), 'ph': (5.5, 8.5), 'rainfall': (400, 500)},
    'Soyabean': {'season_number': 1, 'N': (20, 40), 'P': (60, 80), 'K': (20, 40), 'temp': (25, 32), 'humidity': (60, 75), 'ph': (6.0, 7.5), 'rainfall': (600, 750)},
    'Sugarcane': {'season_number': 4, 'N': (200, 250), 'P': (80, 100), 'K': (100, 120), 'temp': (27, 32), 'humidity': (70, 85), 'ph': (6.5, 7.5), 'rainfall': (1500, 2500)},
    'Tur': {'season_number': 1, 'N': (15, 30), 'P': (40, 60), 'K': (15, 30), 'temp': (25, 35), 'humidity': (50, 60), 'ph': (6.5, 7.5), 'rainfall': (600, 900)}
}

data = []
for crop, ranges in crop_profiles.items():
    for _ in range(300): # Boosted to 300 rows per crop for better accuracy!
        row = {
            'N': np.random.uniform(ranges['N'][0], ranges['N'][1]),
            'P': np.random.uniform(ranges['P'][0], ranges['P'][1]),
            'K': np.random.uniform(ranges['K'][0], ranges['K'][1]),
            'ph': np.random.uniform(ranges['ph'][0], ranges['ph'][1]),
            'ec': np.random.uniform(0.1, 1.5),
            'oc': np.random.uniform(0.3, 1.0),
            'S': np.random.uniform(10.0, 30.0),
            'Zn': np.random.uniform(0.5, 2.5),
            'Fe': np.random.uniform(4.0, 15.0),
            'Mn': np.random.uniform(2.0, 10.0),
            'Cu': np.random.uniform(0.2, 1.5),
            'B': np.random.uniform(0.1, 1.0),
            'temperature': np.random.uniform(ranges['temp'][0], ranges['temp'][1]),
            'humidity': np.random.uniform(ranges['humidity'][0], ranges['humidity'][1]),
            'rainfall': np.random.uniform(ranges['rainfall'][0], ranges['rainfall'][1]),
            'season_number': ranges['season_number'],
            'label': crop
        }
        data.append(row)

df = pd.DataFrame(data)
os.makedirs('data', exist_ok=True)
df.to_csv('data/custom_crop_dataset.csv', index=False)
print("16-Feature Dataset created successfully!")