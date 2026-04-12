import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split

# load dataset
df = pd.read_csv("dataset/crop_price_dataset.csv")

# convert date → month
df["month"] = pd.to_datetime(df["month"])
df["month_num"] = df["month"].dt.month

# select needed columns
df = df[["commodity_name", "month_num", "avg_modal_price"]]

# encode crop names
encoder = LabelEncoder()
df["crop_encoded"] = encoder.fit_transform(df["commodity_name"])

X = df[["crop_encoded", "month_num"]]
y = df["avg_modal_price"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = RandomForestRegressor(n_estimators=200)
model.fit(X_train, y_train)

joblib.dump(model, "models/price_model.pkl")
joblib.dump(encoder, "models/crop_encoder.pkl")

print("Price model trained successfully")