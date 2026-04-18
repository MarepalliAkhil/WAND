import requests
import json

try:
    r = requests.get("http://127.0.0.1:5000/api/spells")
    print(f"Status: {r.status_code}")
    print(f"Count: {len(r.json())}")
    print(f"Sample: {r.json()[0] if r.json() else 'None'}")
except Exception as e:
    print(f"Error: {e}")
