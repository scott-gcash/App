@echo off
echo Starting AI Payment Soundbox System...
echo.

echo Starting backend server...
start "Backend Server" cmd /k "npm run server"

timeout /t 3 /nobreak >nul

echo Starting frontend client...
start "Frontend Client" cmd /k "cd frontend && npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause >nul
