@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\restore-dream-skin.ps1" -RestoreBaseTheme -PromptRestart
pause
