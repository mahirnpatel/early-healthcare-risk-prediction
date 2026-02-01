from pathlib import Path
import joblib
import numpy as np
import torch
import torch.nn as nn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ---------------------------
# 1) Load model bundle
# ---------------------------
BUNDLE_PATH = Path(__file__).resolve().parent / "cardio_nn_bundle.pkl"
bundle = joblib.load(BUNDLE_PATH)

state_dict = bundle["state_dict"]
scaler = bundle["scaler"]
feature_cols = bundle["feature_cols"]

# ---------------------------
# 2) Define the same model as in the notebook
# ---------------------------
class CardioNet(nn.Module):
    def __init__(self, input_dim: int):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, 64),
            nn.ReLU(),
            nn.Linear(64, 32),
            nn.ReLU(),
            nn.Linear(32, 1),
            nn.Sigmoid(),
        )

    def forward(self, x):
        return self.net(x)

device = torch.device("cpu")
model = CardioNet(input_dim=len(feature_cols)).to(device)
model.load_state_dict(state_dict)
model.eval()

# ---------------------------
# 3) FastAPI app + CORS + input schema
# ---------------------------
app = FastAPI(title="Cardio Risk Predictor")

# Allow requests from your local HTML file / other origins during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # for local dev; can restrict later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CardioInput(BaseModel):
    age: int        # age in days (as in dataset)
    gender: int     # 1 = female, 2 = male
    height: float   # in cm
    weight: float   # in kg
    ap_hi: int      # systolic BP
    ap_lo: int      # diastolic BP
    cholesterol: int
    gluc: int
    smoke: int
    alco: int
    active: int


@app.get("/")
def root():
    return {"message": "Cardio risk model API is running."}


@app.post("/predict")
def predict_cardio(input_data: CardioInput):
    # Keep the same order as feature_cols we used in training
    row = [
        input_data.age,
        input_data.gender,
        input_data.height,
        input_data.weight,
        input_data.ap_hi,
        input_data.ap_lo,
        input_data.cholesterol,
        input_data.gluc,
        input_data.smoke,
        input_data.alco,
        input_data.active,
    ]

    # Shape (1, 11)
    X = np.array([row], dtype=np.float32)

    # Apply the same scaler as in training
    X_scaled = scaler.transform(X)

    # To tensor
    x_tensor = torch.tensor(X_scaled, dtype=torch.float32).to(device)

    # Forward pass
    with torch.no_grad():
        prob = float(model(x_tensor).item())

    # Binary label
    label = int(prob >= 0.5)

    # Human-readable risk bucket
    if prob >= 0.7:
        risk_label = "High cardiovascular risk"
    elif prob >= 0.4:
        risk_label = "Moderate cardiovascular risk"
    else:
        risk_label = "Low cardiovascular risk"

    # Return keys that frontend expects + backward-compatible ones
    return {
        "probability": prob,
        "risk_label": risk_label,
        "cardio_label": label,
        "risk_probability": prob,
    }