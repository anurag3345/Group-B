"""Vercel entry point: serves the FastAPI app in ../backend for every /api/* request."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from app import app  # noqa: E402,F401
