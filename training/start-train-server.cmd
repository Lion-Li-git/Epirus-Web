@echo off
cd /d "%~dp0.."
node training\server\train-server.mjs %*
if errorlevel 1 (
  echo.
  echo [Epirus] 训练服务异常退出，请查看上方错误信息。
  pause
)
