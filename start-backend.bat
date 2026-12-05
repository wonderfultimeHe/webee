@echo off
chcp 65001 >nul
rem 姓名：何良辰 ^| 学号：24001010908 ^| 时间：2026-11-19 ^| 大模型：GPT-6（Codex）
setlocal
pushd "%~dp0backend" || (
    echo 无法进入 backend 目录。
    pause
    exit /b 1
)
call npm.cmd start
set "hlc_exit=%errorlevel%"
popd
pause
exit /b %hlc_exit%
