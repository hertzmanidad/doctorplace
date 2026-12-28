git add -A
git commit --allow-empty -m "sync(an01): sovereign atomic update"
git fetch origin main
git merge -X ours origin/main --no-edit
git push --force-with-lease origin ai/work:main
git branch -f main ai/work
