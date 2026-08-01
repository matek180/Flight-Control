#!/usr/bin/env bash
# ============================================================
#  Cockpit Pre-Flight — local test server (Mac / Linux)
#  Run:  ./start-cockpit.sh
#  (first time only:  chmod +x start-cockpit.sh)
#  Serves this folder on http://localhost:8000 and opens the
#  game in your browser. Press Ctrl+C to stop the server.
# ============================================================

# Move to the folder this script lives in
cd "$(dirname "$0")" || exit 1
PORT=8000
URL="http://localhost:${PORT}/index.html"

echo
echo " ============================================"
echo "  COCKPIT PRE-FLIGHT - local test server"
echo "  Serving this folder at http://localhost:${PORT}"
echo "  Press Ctrl+C to stop."
echo " ============================================"
echo

# Open the browser after a short delay (background subshell)
( sleep 2
  if command -v open >/dev/null 2>&1; then open "$URL"          # macOS
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" # Linux
  fi
) &

# Try Python 3, then python, then Node's npx serve
if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  exec python -m http.server "$PORT"
elif command -v npx >/dev/null 2>&1; then
  exec npx --yes serve -l "$PORT"
else
  echo "ERROR: Could not find Python or Node.js."
  echo "Install Python 3 (https://www.python.org/downloads/) and run this again."
  exit 1
fi
