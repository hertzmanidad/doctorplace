$ErrorActionPreference = "SilentlyContinue"
Set-Location "C:\Users\jose_\Documents\AN_01\doctorplace"

git fetch origin main
$cambiosLocales = git status --porcelain

if ($cambiosLocales) {
    $oracleOut = & "C:\Users\jose_\AppData\Local\Programs\Python\Launcher\py.exe" "$env:USERPROFILE\oracle.py" 2>&1
    if ($LASTEXITCODE -eq 0) {
        git add -A
        git commit -m "chore(auto-sync): actualizacion verificada SAT_100%"
        git checkout main
        git pull origin main --no-edit
        git merge ai/work -X theirs --no-ff -m "sync: codigo local + cerebro cloud 24/7"
        git push origin main
        git checkout ai/work
        git merge main --no-edit
        git push origin ai/work
    }
} else {
    git checkout main
    git pull origin main --no-edit
    git checkout ai/work
    git merge main --no-edit
    git push origin ai/work
}