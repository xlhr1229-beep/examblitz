@echo off
chcp 65001 >nul
echo Starting ExamBlitz (期末速通仪)...
python "%~dp0server.py"
pause
