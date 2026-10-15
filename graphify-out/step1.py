import os, sys, subprocess

try:
    import graphify
    print("graphify already installed")
except ImportError:
    print("Installing graphifyy...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "graphifyy"])
    import graphify
    print("Installed graphify successfully")

os.makedirs("graphify-out", exist_ok=True)
with open("graphify-out/.graphify_python", "w", encoding="utf-8") as f:
    f.write(sys.executable)

with open("graphify-out/.graphify_root", "w", encoding="utf-8") as f:
    f.write(os.path.abspath("."))

print(f"Configured interpreter: {sys.executable}")
