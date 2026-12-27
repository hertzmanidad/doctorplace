$ErrorActionPreference = "Stop"
$py = @(".\.venv\Scripts\python.exe",".\venv\Scripts\python.exe",(Get-Command py -ErrorAction SilentlyContinue).Source,(Get-Command python -ErrorAction SilentlyContinue).Source) | Where-Object { $_ -and (Test-Path $_ -ErrorAction SilentlyContinue) -and ($_ -notmatch "WindowsApps") } | Select-Object -First 1

Write-Host "1. Verificando codigo con el oraculo formal (oracle.py)..." -ForegroundColor Cyan
& $py "$env:USERPROFILE\oracle.py"

Write-Host "2. Guardando cambios locales de codigo en ai/work..." -ForegroundColor Cyan
git add -A
if (git status --porcelain) {
    git commit -m "chore(sync): actualizacion de codigo local"
}

Write-Host "3. Descargando conocimiento aprendido 24/7 desde origin/main..." -ForegroundColor Cyan
git fetch origin
git checkout main
git pull origin main --no-edit

Write-Host "4. Fusionando mejoras de codigo con la nube sin conflictos..." -ForegroundColor Cyan
git merge ai/work -X theirs --no-ff -m "sync: codigo local + conocimiento cloud 24/7"
git push origin main

Write-Host "5. Actualizando rama local ai/work con el ultimo cerebro..." -ForegroundColor Cyan
git checkout ai/work
git merge main --no-edit
git push origin ai/work

Write-Host "SINCRONIZACION PERFECTA! Local y GitHub estan al 100%." -ForegroundColor Green