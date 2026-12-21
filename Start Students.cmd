@echo off
cd /d "%~dp0"
set "PORT=4178"
echo Open http://127.0.0.1:4178/student.html in your browser.
echo Keep this window open while you use the student site.
node student-server.mjs
if errorlevel 1 pause
