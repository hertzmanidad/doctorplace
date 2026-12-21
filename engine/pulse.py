name: pulse
on:
  schedule:
    - cron: "0 */6 * * *"
  workflow_dispatch:

jobs:
  pulse:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"

      - name: install
        run: pip install -r engine/requirements.txt

      - name: download crsqlite
        run: curl -L -o engine/crsqlite.so https://github.com/vlcn-io/cr-sqlite/releases/download/v0.16.3/crsqlite.so

      - name: pulse
        working-directory: engine
        run: python pulse.py
        env:
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
          FILEBASE_IPFS_TOKEN: ${{ secrets.FILEBASE_IPFS_TOKEN }}
          IPNS_KEY: ${{ secrets.IPNS_KEY }}

      - name: mirror brain.json
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add -f brain.json engine/brain.json
          git diff --cached --quiet || git commit -m "chore: pulse state mirror [skip ci]"
          git push origin HEAD:main || true

      - uses: actions/upload-artifact@v4
        with:
          name: brain-db-${{ github.run_number }}
          path: |
            engine/brain.db
            engine/brain.json
            brain.json
          retention-days: 30
