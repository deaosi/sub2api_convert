@echo off
chcp 65001 >nul
echo ========================================
echo   反代账号 -> sub2api 转换工具
echo ========================================
echo.

cd /d "%~dp0"

echo [1/2] 检查 Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js，请先安装: https://nodejs.org
    echo        安装时选择 "LTS" 版本即可
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do echo [OK] %%i
for /f "tokens=*" %%i in ('npm -v') do echo [OK] npm %%i
echo.

echo [2/2] 安装依赖 (首次运行需要)...
if not exist "node_modules" (
    npm install
    if %errorlevel% neq 0 (
        echo.
        echo [错误] 依赖安装失败，请检查网络连接
        pause
        exit /b 1
    )
) else (
    echo [跳过] 依赖已安装
)
echo.

echo ========================================
echo   正在启动服务...
echo   端口: 6400
echo   地址: http://localhost:6400
echo   按 Ctrl+C 停止服务
echo ========================================
echo.

node app.js
