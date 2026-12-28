python engine/ui_version_lock.py
python engine/frontier_horizons.py
python engine/global_beacon_publisher.py
python engine/harmony_welcomer.py
python engine/invariant_watchdog.py
python engine/estelar_harmony.py
python engine/harmonic_concordance.py
python engine/clubserestar_root.py
git add -A
git commit --allow-empty -m "sync(an01): anti-regression UI lock and cache busting"
git fetch origin main
git merge -s ours origin/main --no-edit
git push origin ai/work:main
git branch -f main ai/work
