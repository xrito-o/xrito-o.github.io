@echo off
set "commit_message=%~1"
if "%commit_message%"=="" set "commit_message=Update deployment"

if not exist .git (
    git init
)

for /f "delims=" %%i in ('git config user.name') do set "git_user_name=%%i"
for /f "delims=" %%i in ('git config user.email') do set "git_user_email=%%i"
if "%git_user_name%"=="" (
    echo Git author name is not configured for this repository.
    echo Set it with: git config user.name "Your Name"
    exit /b 1
)
if "%git_user_email%"=="" (
    echo Git author email is not configured for this repository.
    echo Set it with: git config user.email "you@example.com"
    exit /b 1
)

git add .
git diff --cached --quiet
if errorlevel 1 (
    git commit -m "%commit_message%"
    if errorlevel 1 exit /b 1
) else (
    echo No changes to commit.
)
git push origin main
if errorlevel 1 exit /b 1

echo Changes have been pushed to the main branch.
pause
