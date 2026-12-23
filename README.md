# Lab 1: Login load test (k6)

## Install k6
- Windows: winget install k6 --source winget
- macOS:   brew install k6
- Linux:   https://grafana.com/docs/k6/latest/set-up/install-k6/

## Run (from this folder, with an API up on localhost:8080)
macOS / Linux:

    K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=report.html k6 run login-load-test.js

Windows PowerShell:

    $env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="report.html"; k6 run login-load-test.js

Another server: add  -e BASE_URL=http://host:port
Quick 1-user check first: add  --vus 1 --iterations 1

users.csv holds made-up accounts. Replace it with your course file (header: username,password).

## No banking API? Use the practice server (needs Python 3)
In a second terminal, leave this running:

    python mock_api.py

On macOS / Linux use python3.
