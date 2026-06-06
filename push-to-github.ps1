# Sunofind - push to GitHub (simple helper)
# Double-click this file or run: powershell -ExecutionPolicy Bypass -File push-to-github.ps1

Write-Host ""
Write-Host "=== Sunofind - Push to GitHub ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: GitHub username
$username = Read-Host "Enter your GitHub username (e.g. johnsmith)"

if ([string]::IsNullOrWhiteSpace($username)) {
    Write-Host "No username entered. Exiting." -ForegroundColor Red
    exit 1
}

$username = $username.Trim()
$repoUrl = "https://github.com/$username/sunofind.git"

Write-Host ""
Write-Host "Step 1: Create the repo on GitHub" -ForegroundColor Yellow
Write-Host "  A browser tab will open. Click the green 'Create repository' button." -ForegroundColor Gray
Write-Host "  Do NOT add README, .gitignore, or license (leave all unchecked)." -ForegroundColor Gray
Write-Host ""
Read-Host "Press Enter to open GitHub in your browser"

Start-Process "https://github.com/new?name=sunofind&description=Music+recognition+app"

Write-Host ""
Write-Host "After you clicked 'Create repository' on GitHub..." -ForegroundColor Yellow
Read-Host "Press Enter to push your code"

Set-Location $PSScriptRoot

# Fix remote URL
git remote remove origin 2>$null
git remote add origin $repoUrl

Write-Host ""
Write-Host "Pushing to $repoUrl ..." -ForegroundColor Cyan
Write-Host "(If a browser or login window opens, sign in to GitHub and allow access.)" -ForegroundColor Gray
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Success! Your app is live at:" -ForegroundColor Green
    Write-Host "  https://github.com/$username/sunofind" -ForegroundColor Green
    Write-Host ""
    Start-Process "https://github.com/$username/sunofind"
} else {
    Write-Host ""
    Write-Host "Push failed. Common fixes:" -ForegroundColor Red
    Write-Host "  1. Make sure you created the repo on GitHub (Step 1)" -ForegroundColor Gray
    Write-Host "  2. Sign in when Git asks for credentials" -ForegroundColor Gray
    Write-Host "  3. Use a Personal Access Token as password: https://github.com/settings/tokens" -ForegroundColor Gray
    Write-Host ""
}

Read-Host "Press Enter to close"
