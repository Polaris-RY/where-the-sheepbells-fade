@echo off
setlocal
set "ROOT=%~dp0"
set "EDITOR=%~1"
if not defined EDITOR set "EDITOR=%UNITY_EDITOR%"
if not defined EDITOR set "EDITOR=E:\Unity\Hub\Editor\6000.0.38f1\Editor\Unity.exe"
if not exist "%EDITOR%" (
  echo Unity Editor not found. Drag Unity.exe onto this script, or run:
  echo OpenUnity.cmd "E:\path\to\Editor\Unity.exe"
  pause
  exit /b 1
)
set "TEMP=%ROOT%.unity-cache\temp"
set "TMP=%TEMP%"
set "UPM_CACHE_ROOT=%ROOT%.unity-cache\packages"
if not exist "%TEMP%" mkdir "%TEMP%"
if not exist "%UPM_CACHE_ROOT%" mkdir "%UPM_CACHE_ROOT%"
start "" "%EDITOR%" -projectPath "%ROOT%UnityProject" -logFile "%ROOT%.unity-cache\Editor.log"
