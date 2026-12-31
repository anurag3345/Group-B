"""Run: python check_gemini.py   -> tests your key, lists usable models, and tests the one in .env"""
import os, requests, core
key = os.getenv("GEMINI_API_KEY"); model = os.getenv("GEMINI_MODEL", "gemini-3.8-flash"); H = {"x-goog-api-key": key or ""}
if not key: raise SystemExit("No GEMINI_API_KEY found in backend/.env")
r = requests.get(f"https://generativelanguage.googleapis.com/v1beta/models?pageSize=100", headers=H, timeout=30)
if r.status_code != 200: raise SystemExit(f"Key problem: {r.status_code} {r.text[:200]}")
names = [m["name"].split("/")[1] for m in r.json().get("models", []) if "generateContent" in m.get("supportedGenerationMethods", [])]
print("Models your key can use:", [n for n in names if "flash" in n])
print("Your .env model:", model, "->", "AVAILABLE" if model in names else "NOT AVAILABLE - pick one from the list above")
t = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", headers=H, json={"contents": [{"parts": [{"text": "Say OK"}]}]}, timeout=30)
print("Test call:", t.status_code, t.text[:150])
