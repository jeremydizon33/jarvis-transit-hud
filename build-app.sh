#!/bin/bash
set -e

cd "$(dirname "$0")"

echo "▸ Building web export..."
npx expo export --platform web --output-dir dist

echo "▸ Packaging Electron app..."
npx electron-builder --mac --dir

echo "▸ Installing to ~/Applications..."
rm -rf ~/Applications/JARVIS\ Transit.app
cp -R release/mac-arm64/JARVIS\ Transit.app ~/Applications/

echo "✓ Done. Launch 'JARVIS Transit' from Spotlight."
