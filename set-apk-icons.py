#!/usr/bin/env python3
"""Run this after `npx cap sync android` to restore the LawgBook launcher icons and google-services.json."""
from PIL import Image
import os, sys, shutil

script_dir = os.path.dirname(os.path.abspath(__file__))
logo_path  = os.path.join(script_dir, "public/assets/lawgbook-logo.png")
res_dir    = os.path.join(script_dir, "android/app/src/main/res")
android_app_dir = os.path.join(script_dir, "android/app")

if not os.path.exists(logo_path):
    print(f"ERROR: logo not found at {logo_path}")
    sys.exit(1)

# ── Copy google-services.json ──────────────────────────────────────────────────
gs_src = os.path.join(script_dir, "google-services.json")
gs_dst = os.path.join(android_app_dir, "google-services.json")
if os.path.exists(gs_src):
    shutil.copy2(gs_src, gs_dst)
    print("✓ google-services.json copied to android/app/")
else:
    print("WARNING: google-services.json not found in frontend/ — Google Sign-In may not work on APK")

# ── Generate launcher icons ────────────────────────────────────────────────────
logo = Image.open(logo_path).convert("RGBA")

configs = [
    ("mipmap-mdpi",    48,  52),
    ("mipmap-hdpi",    72,  78),
    ("mipmap-xhdpi",   96,  108),
    ("mipmap-xxhdpi",  144, 162),
    ("mipmap-xxxhdpi", 192, 216),
]

for folder, icon_size, fg_size in configs:
    path = os.path.join(res_dir, folder)
    if not os.path.exists(path):
        print(f"SKIP: {path} not found — run `npx cap sync android` first")
        continue

    def make_icon(size):
        canvas = Image.new("RGBA", (size, size), (255, 255, 255, 255))
        pad = int(size * 0.1)
        inner = size - pad * 2
        resized = logo.resize((inner, inner), Image.LANCZOS)
        canvas.paste(resized, (pad, pad), resized)
        return canvas.convert("RGB")

    icon = make_icon(icon_size)
    icon.save(os.path.join(path, "ic_launcher.png"))
    icon.save(os.path.join(path, "ic_launcher_round.png"))

    fg = make_icon(fg_size)
    fg.save(os.path.join(path, "ic_launcher_foreground.png"))

    print(f"✓ {folder}: launcher {icon_size}px, foreground {fg_size}px")

print("\nDone. Now run: cd android && ./gradlew assembleDebug")
