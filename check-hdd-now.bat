@echo off
chcp 65001 >nul
echo [Shine's / BHJEON AI Blog] Windows HDD 잔여 용량 수동 점검을 시작합니다...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\collect-hdd-usage.ps1" -Source manual
if %ERRORLEVEL% NEQ 0 (
  echo [오류] 점검 중 문제가 발생했습니다.
  pause
  exit /b %ERRORLEVEL%
)
echo.
echo 점검이 완료되었습니다.
pause
