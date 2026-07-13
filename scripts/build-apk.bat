@echo off
set ANDROID_HOME=C:\Users\w\AppData\Local\Android\Sdk
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot
set ADB=C:\Users\w\AppData\Local\Android\Sdk\platform-tools\adb.exe
cd /d d:\work\ai\wushi\app\android

echo ========================================
echo   构建 Android APK (arm64-v8a)
echo ========================================
echo.

C:\gradle-8.10.2\bin\gradle.bat assembleDebug --no-daemon -PreactNativeArchitectures=arm64-v8a

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   构建成功！
    echo   正在安装到真机...
    echo ========================================
    %ADB% install -r app\build\outputs\apk\debug\app-debug.apk
    echo.
    echo APK 安装完成！
) else (
    echo.
    echo ========================================
    echo   构建失败，请检查上方错误信息
    echo ========================================
)

pause
