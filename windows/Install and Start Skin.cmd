@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [1/2] Installing NEON DRIVE skin...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\install-dream-skin.ps1"
if errorlevel 1 goto failed
echo [2/2] Starting Codex with the skin...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-dream-skin.ps1" -PromptRestart
if errorlevel 1 goto failed
echo Done.
pause
exit /b 0
:failed
echo Installation failed. Read the error above, then try again.
pause
exit /b 1
