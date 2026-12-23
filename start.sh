#!/bin/sh
cd "$(dirname "$0")" || exit 1
printf 'Open http://localhost:8000/ in your browser. Press Ctrl+C to stop.\n'
exec python3 -m http.server 8000 --bind 127.0.0.1
