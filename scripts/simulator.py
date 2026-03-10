import requests
import random
import time
import datetime

BASE_URL = "http://localhost:5000"

def simulate_transaction(user_id, token):
    headers = {"Authorization": f"Bearer {token}"}
    
    # Random patterns
    is_suspicious = random.random() < 0.1  # 10% chance of suspicious pattern
    
    amount = random.uniform(10, 500)
    location = "New York, US"
    device_id = "device_123"
    
    if is_suspicious:
        amount = random.uniform(2000, 5000)
        location = "Unknown Location"
        device_id = "suspicious_device_999"

    payload = {
        "amount": round(amount, 2),
        "location": location,
        "device_id": device_id
    }
    
    try:
        response = requests.post(f"{BASE_URL}/transactions", json=payload, headers=headers)
        if response.status_code == 201:
            data = response.json()
            print(f"[TX] Success: Amount {amount:.2f}, Fraud Score: {data.get('fraud_score', 'N/A')}, Status: {data.get('status')}")
        else:
            print(f"[TX] Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"[TX] Error: {str(e)}")

def run_simulator():
    # 1. Login/Register a test user
    test_user = {
        "name": "Test User",
        "email": f"test_{int(time.time())}@example.com",
        "password": "password123"
    }
    
    print("Registering test user...")
    reg_res = requests.post(f"{BASE_URL}/auth/register", json=test_user)
    if reg_res.status_code != 201:
        print(f"Registration failed: {reg_res.status_code} - {reg_res.text}")

    print("Logging in...")
    login_res = requests.post(f"{BASE_URL}/auth/login", json={
        "email": test_user["email"],
        "password": test_user["password"]
    })
    
    if login_res.status_code == 200:
        token = login_res.json()["token"]
        user_id = login_res.json()["user"]["id"]
        
        print(f"Starting simulation for User {user_id}...")
        for i in range(20):
            simulate_transaction(user_id, token)
            time.sleep(1)
    else:
        print(f"Login failed: {login_res.status_code} - {login_res.text}")
        print("Simulation aborted.")

if __name__ == "__main__":
    run_simulator()
