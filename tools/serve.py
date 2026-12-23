"""Serve the game on this computer, always from the files as they are now.

Run by START_WINDOWS.bat and start.sh. A plain `python -m http.server` sends no
caching rules, so browsers may keep playing an old version after an update.
"""
import argparse
import os
import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class GameHandler(SimpleHTTPRequestHandler):
    # Windows can have .js registered as plain text, which browsers refuse to run.
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".css": "text/css",
        ".json": "application/json",
        ".svg": "image/svg+xml",
        ".webm": "video/webm",
        ".webp": "image/webp",
        ".woff2": "font/woff2",
    }

    def do_GET(self):
        if self.path.split("?")[0] == "/start":
            # Drop files kept from before this server existed. Only the cache is
            # named: "storage" would delete the player's saves.
            self.send_response(302)
            self.send_header("Clear-Site-Data", '"cache"')
            self.send_header("Location", "/")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class GameServer(ThreadingHTTPServer):
    # On Windows, address reuse would let two servers share one port unnoticed.
    allow_reuse_address = os.name != "nt"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("port", nargs="?", type=int, default=8000)
    parser.add_argument("--open", action="store_true", help="open the game in the browser")
    args = parser.parse_args()
    address = f"http://localhost:{args.port}/"
    try:
        server = GameServer(("127.0.0.1", args.port), partial(GameHandler, directory=str(ROOT)))
    except OSError as error:
        sys.exit(
            f"Could not start on port {args.port}: {error}\n"
            "The game may already be running in another window. Close that window and try again."
        )
    print(f"Open {address}start in a browser if the game does not open automatically.")
    print("Keep this window open while you play. Press Ctrl+C here to stop the server.", flush=True)
    has_screen = os.name == "nt" or sys.platform == "darwin" or os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY")
    if args.open and has_screen:
        webbrowser.open(address + "start")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
