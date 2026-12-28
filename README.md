# Cyberattack Dashboard

Serve this directory with any static web server. For local use, run `python3 -m http.server 8000` and open http://localhost:8000/.

The dashboard reads the [public feed](https://daily-cyberattack-brief.verdantserval1.chatgpt.site/feed.json) on load and refreshes every minute while visible. An internet connection is required. The repository contains only the frontend. Feed storage, incident records and publishing remain external.
