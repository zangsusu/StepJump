@echo off
chcp 65001 >nul
echo.
echo  ================================
echo    StepJump 跳台阶 - 本地服务器
echo  ================================
echo.
echo  正在启动服务器并打开浏览器...
echo.
start "" http://localhost:8080
python -m http.server 8080
