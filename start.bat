@echo off
rem Double-click to run Review Free on this computer.
setlocal
title Review Free
cd /d "%~dp0"

rem Find Node.js: the installed one, or a portable copy in your user folder under "tools".
where node >nul 2>nul
if not errorlevel 1 goto have_node
for /d %%D in ("%USERPROFILE%\tools\node-*") do if exist "%%D\node.exe" set "NODE_DIR=%%D"
if not defined NODE_DIR goto no_node
set "PATH=%NODE_DIR%;%PATH%"

:have_node
if exist "node_modules\next\package.json" goto run
echo Installing packages. This is needed once and can take a few minutes...
call npm install
if errorlevel 1 goto failed

:run
echo.
echo   Review Free: http://localhost:9002
echo.
echo   WARNING: this uses the LIVE database. Anything you create, edit,
echo   delete or submit here also changes the real website.
echo.
echo   The browser opens when the site is ready.
echo   To stop, close this window or press Ctrl+C.
echo.

rem Open the browser once the server answers. Set NO_BROWSER=1 to skip this.
if not defined NO_BROWSER start "" /b powershell -NoProfile -Command "for ($i = 0; $i -lt 90; $i++) { try { (New-Object Net.Sockets.TcpClient('localhost', 9002)).Close(); Start-Process 'http://localhost:9002'; break } catch { Start-Sleep -Seconds 1 } }"

call npm run dev
if errorlevel 1 goto failed
goto end

:no_node
echo Node.js was not found. Install it from https://nodejs.org and run this again.
pause
exit /b 1

:failed
echo.
echo Review Free stopped with an error. See the messages above.
echo If it mentions port 9002 in use, the site may already be running in another window.
pause
exit /b 1

:end
endlocal
