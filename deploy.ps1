git add -A
git commit --allow-empty -m "sync(an01): sovereign atomic update"
git push --force-with-lease origin ai/work:main
git branch -f main ai/work
