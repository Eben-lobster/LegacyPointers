#!/usr/bin/env bash
set -e

if ! command -v node &>/dev/null; then
    echo "Node.js is not installed. Download it from https://nodejs.org"
    exit 1
fi

if [ ! -d "server/node_modules" ]; then
    echo "Installing dependencies..."
    npm install --prefix server
fi

echo "Starting LegacyPointers..."
node server/index.js
