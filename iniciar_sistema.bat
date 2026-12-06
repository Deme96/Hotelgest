@echo off
title Gestão Hotelar - Sistema de Gestão Hoteleira
echo ===================================================
echo   Gestão Hotelar - Sistema de Gestão Hoteleira
echo ===================================================
echo.
echo.
echo Iniciando o sistema Gestão Hotelar na porta 8081...
echo Por favor, mantenha esta janela aberta enquanto usa o sistema.
echo.

:: Abre o navegador padrão no endereço do sistema após 3 segundos
start /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:8081"

:: Inicia o servidor local
IF NOT EXIST "node_modules" (
  npm install
)
npm start

