@echo off
setlocal
cd /d "%~dp0"

if not exist node_modules (
  echo Instalando dependencias...
  npm install
)

echo Iniciando servidor de administracion...
start "" node server.js

echo Servidor de administracion disponible en http://localhost:3001
