@echo off
setlocal
pushd "%~dp0"
if not exist .check mkdir .check
set "TEMP=%CD%\.check"
set "TMP=%TEMP%"
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
"%CSC%" /nologo /codepage:65001 /out:.check\StoryChecks.exe UnityProject\Assets\Story.cs Tests\StoryChecks.cs || exit /b 1
.check\StoryChecks.exe || exit /b 1
if not exist .check\lib\net45\UnityEngine.CoreModule.dll (
  echo Unity reference DLLs absent: skipped API compatibility check.
  exit /b 0
)
"%CSC%" /nologo /codepage:65001 /target:library /out:.check\Journey.dll /lib:.check\lib\net45 /reference:UnityEngine.CoreModule.dll,UnityEngine.IMGUIModule.dll,UnityEngine.TextRenderingModule.dll,UnityEngine.AIModule.dll,UnityEngine.PhysicsModule.dll,UnityEngine.AudioModule.dll,UnityEngine.JSONSerializeModule.dll,UnityEngine.InputLegacyModule.dll,UnityEngine.SharedInternalsModule.dll UnityProject\Assets\*.cs || exit /b 1
echo PASS: Unity API compatibility compile
popd
