"""Build Cloudflare from the reconciled React sources and existing Quaternius rig."""
from pathlib import Path
import subprocess, shutil
root=Path(__file__).resolve().parents[2]
subprocess.run(["python3", str(root/"tools/cloudflare/build-3d.py")], check=True)
subprocess.run(["npm", "run", "verify"], cwd=root/"sources/sites", check=True)
out=root/"dist"
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(root/"sources/sites/dist", out)
(out/"_headers").write_text("/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/sw.js\n  Cache-Control: no-cache\n/offline-assets.js\n  Cache-Control: no-cache\n/release.json\n  Cache-Control: no-cache\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n")
