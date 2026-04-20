#!/usr/bin/env python3
import json
import time
import requests
import random
import math
from datetime import datetime

SERVER_URL = "47.114.115.78:3002"
USERNAME = "admin"
PASSWORD = "temp2024"

def login():
    while True:
        try:
            resp = requests.post(f"http://{SERVER_URL}/api/login", json={"username": USERNAME, "password": PASSWORD}, timeout=10)
            data = resp.json()
            if data.get("token"):
                return data["token"]
            raise Exception(data.get("error", "Login failed"))
        except Exception as e:
            print(f"Login failed: {e}, retrying in 10s...")
            time.sleep(10)

def upload_wave(data, token):
    while True:
        try:
            resp = requests.post(f"http://{SERVER_URL}/api/upload-wave", 
                                 json={"temps": data},
                                 headers={"Authorization": f"Bearer {token}"},
                                 timeout=30)
            if resp.status_code == 200:
                return resp.json()
            raise Exception(resp.text)
        except Exception as e:
            print(f"Upload failed: {e}, retrying in 10s...")
            time.sleep(10)

def generate_wave(num_points=5000):
    temps = []
    base_amplitude = 5
    base_freq = 0.02
    base_temp = 25
    
    for i in range(num_points):
        sine = math.sin(i * base_freq) * base_amplitude
        noise = (random.random() - 0.5) * 0.5
        temp = base_temp + sine + noise
        temps.append(round(temp, 2))
    
    return temps

def main():
    print(f"Starting wave sender...")
    print(f"Server: {SERVER_URL}")
    
    token = login()
    print("Login successful")
    
    while True:
        print("Generating 5000 points wave data...")
        temps = generate_wave(5000)
        print(f"Generated: min={min(temps):.2f}, max={max(temps):.2f}")
        
        print("Uploading wave data...")
        result = upload_wave(temps, token)
        print(f"Uploaded: {result['count']} points")
        
        time.sleep(10)

if __name__ == "__main__":
    main()