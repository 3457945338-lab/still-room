@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installing local preview dependencies...
  call npm install
)
start "" http://localhost:4178/
node server.js
