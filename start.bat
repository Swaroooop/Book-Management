@echo off
REM Book Management App - Quick Start Script for Windows
REM This script helps you get the application running quickly

echo 🚀 Starting Book Management Application Setup...
echo.

REM Check if Docker is running
echo [INFO] Checking if Docker is running...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running. Please start Docker Desktop and try again.
    pause
    exit /b 1
)
echo [SUCCESS] Docker is running
echo.

REM Check if Node.js is installed
echo [INFO] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js (v18 or higher) and try again.
    pause
    exit /b 1
)
echo [SUCCESS] Node.js is installed
echo.

REM Start database
echo [INFO] Starting Yugabyte database...
cd backend
docker-compose up -d
echo [INFO] Waiting for database to be ready...
timeout /t 10 /nobreak >nul
echo [SUCCESS] Database is ready
cd ..
echo.

REM Setup backend
echo [INFO] Setting up backend...
cd backend
echo [INFO] Installing backend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies
    pause
    exit /b 1
)

REM Copy environment file
if not exist .env (
    echo [INFO] Creating backend environment file...
    copy env.example .env
)

REM Setup database
echo [INFO] Setting up database...
call npm run setup-db
if %errorlevel% neq 0 (
    echo [ERROR] Failed to setup database
    pause
    exit /b 1
)

REM Seed database
echo [INFO] Seeding database with sample data...
call npm run seed
echo [SUCCESS] Backend setup complete
cd ..
echo.

REM Setup frontend
echo [INFO] Setting up frontend...
cd frontend
echo [INFO] Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install frontend dependencies
    pause
    exit /b 1
)

REM Copy environment file
if not exist .env.local (
    echo [INFO] Creating frontend environment file...
    copy env.example .env.local
)

echo [SUCCESS] Frontend setup complete
cd ..
echo.

REM Start services
echo [INFO] Starting services...
echo [INFO] Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"
cd ..

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

echo [INFO] Starting frontend server...
cd frontend
start "Frontend Server" cmd /k "npm run dev"
cd ..

echo.
echo 🎉 Application is now running!
echo.
echo 📚 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:5000
echo 🗄️  Database UI: http://localhost:7000
echo.
echo Press any key to exit...
pause >nul
