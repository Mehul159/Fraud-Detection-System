import pandas as pd
import numpy as np
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score
from imblearn.over_sampling import SMOTE
from xgboost import XGBClassifier


# -----------------------------
# Synthetic Dataset Generator
# -----------------------------
def generate_synthetic_data(n_samples=30000):

    np.random.seed(42)

    # User behaviour
    user_avg_amount = np.random.uniform(50, 500, n_samples)

    # Transaction amount
    amount = np.random.uniform(10, 5000, n_samples)

    # How abnormal this amount is
    amount_deviation = amount / user_avg_amount

    # Transactions velocity
    transactions_last_hour = np.random.randint(1, 30, n_samples)

    # Distance from last location (km)
    location_distance = np.random.exponential(scale=30, size=n_samples)

    # Device change
    device_change = np.random.choice([0,1], size=n_samples, p=[0.9,0.1])

    # Merchant risk score
    merchant_risk = np.random.uniform(0,1,n_samples)

    # Hour of transaction
    hour = np.random.randint(0,24,n_samples)

    night = ((hour < 6) | (hour > 22)).astype(int)

    # Fraud probability score
    fraud_score = (
        (amount_deviation > 5) * 0.3 +
        (transactions_last_hour > 10) * 0.2 +
        (location_distance > 100) * 0.2 +
        device_change * 0.2 +
        merchant_risk * 0.2 +
        night * 0.1
    )

    is_fraud = (fraud_score > 0.6).astype(int)

    df = pd.DataFrame({
        "amount": amount,
        "amount_deviation": amount_deviation,
        "transactions_last_hour": transactions_last_hour,
        "location_distance": location_distance,
        "device_change": device_change,
        "merchant_risk": merchant_risk,
        "hour": hour,
        "is_fraud": is_fraud
    })

    return df


# -----------------------------
# Train Model
# -----------------------------
def train():

    print("Generating dataset...")

    df = generate_synthetic_data()

    X = df.drop("is_fraud", axis=1)
    y = df["is_fraud"]

    print("Splitting dataset...")

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    print("Handling class imbalance with SMOTE...")

    smote = SMOTE(random_state=42)

    X_train_resampled, y_train_resampled = smote.fit_resample(
        X_train,
        y_train
    )

    print("Training XGBoost model...")

    model = XGBClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.1,
        subsample=0.8,
        colsample_bytree=0.8,
        eval_metric="logloss",
        random_state=42
    )

    model.fit(X_train_resampled, y_train_resampled)

    print("Evaluating model...")

    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:,1]

    print("\nClassification Report:\n")
    print(classification_report(y_test, y_pred))

    roc = roc_auc_score(y_test, y_prob)

    print(f"ROC AUC Score: {roc:.4f}")

    # Save model
    os.makedirs("model", exist_ok=True)

    joblib.dump(model, "model/fraud_model.pkl")
    joblib.dump(list(X.columns), "model/features.pkl")

    print("\nModel saved to model/fraud_model.pkl")


# -----------------------------
# Run Training
# -----------------------------
if __name__ == "__main__":
    train()
