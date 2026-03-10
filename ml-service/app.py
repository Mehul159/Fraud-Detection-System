from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import os
import numpy as np
import pandas as pd

app = FastAPI(title="Fraud Prediction Service")

# Load model
MODEL_DIR = os.path.join(os.path.dirname(__file__), "model")
MODEL_PATH = os.path.join(MODEL_DIR, "fraud_model.pkl")
FEATURES_PATH = os.path.join(MODEL_DIR, "features.pkl")

if not os.path.exists(MODEL_PATH):
    raise RuntimeError(f"Model file not found at {MODEL_PATH}. Run train_model.py first.")

model = joblib.load(MODEL_PATH)
feature_names = joblib.load(FEATURES_PATH)

class TransactionData(BaseModel):
    amount: float
    amount_deviation: float
    transactions_last_hour: int
    location_distance: float
    device_change: int
    merchant_risk: float
    hour: int

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/predict")
async def predict_fraud(data: TransactionData):
    try:
        # Prepare features in correct order
        input_data = pd.DataFrame([{
            'amount': data.amount,
            'amount_deviation': data.amount_deviation,
            'transactions_last_hour': data.transactions_last_hour,
            'location_distance': data.location_distance,
            'device_change': data.device_change,
            'merchant_risk': data.merchant_risk,
            'hour': data.hour
        }])
        
        # Ensure correct column order
        input_data = input_data[feature_names]
        
        # Predict probability
        probabilities = model.predict_proba(input_data)
        fraud_probability = float(probabilities[0][1])  # Probability of class 1 (fraud)
        
        is_fraud = bool(model.predict(input_data)[0])
        
        return {
            "fraud_probability": round(fraud_probability, 4),
            "is_fraud": is_fraud,
            "risk_level": "high" if fraud_probability > 0.8 else ("medium" if fraud_probability > 0.5 else "low")
        }
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
