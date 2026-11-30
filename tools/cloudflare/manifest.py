import sys, os, json, base64
sys.path.insert(0, os.path.dirname(__file__)); from blake3 import blake3
root = sys.argv[1]; man = {}
for dp, _, fs in os.walk(root):
    for f in fs:
        if f in ("_headers", "_redirects", ".assetsignore"): continue   # fichiers de configuration, pas des pages
        p = os.path.join(dp, f); rel = "/" + os.path.relpath(p, root)
        data = open(p, "rb").read(); ext = os.path.splitext(f)[1][1:]
        man[rel] = {"hash": blake3((base64.b64encode(data).decode() + ext).encode())[:32], "size": len(data)}
print(json.dumps({"manifest": man}))
