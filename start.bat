@echo off
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not installed. Download it from https://nodejs.org
    pause
    exit /b 1
)

if not exist "server\node_modules" (
    echo Installing dependencies...
    cd server && npm install && cd ..
)

echo Starting LegacyPointers...
node server\index.js
