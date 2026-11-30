#!/usr/bin/env bash
# Secours : déploie dist/ sur le Worker Cloudflare de production, sans passer par GitLab CI.
# Le déploiement normal se fait par la chaîne GitLab (.gitlab-ci.yml, bouton manuel sur main).
#
#   CONFIRM=production tools/cloudflare/deploy.sh   → production (Worker galop1), après feu vert du propriétaire
#
# Prérequis : CF_ACCOUNT_ID, et une authentification à l'API Cloudflare (en-tête Authorization
# injecté par l'environnement, ou CF_API_TOKEN). Aucun secret n'est stocké dans le dépôt.
# Ne touche jamais aux données des utilisateurs : seuls les fichiers du site sont remplacés.
set -euo pipefail
cd "$(dirname "$0")/../.."
WORKER=galop1
[ "${CONFIRM:-}" = "production" ] || { echo "Refusé : la production demande CONFIRM=production (validation explicite du propriétaire)."; exit 1; }
: "${CF_ACCOUNT_ID:?CF_ACCOUNT_ID manquant}"
API="https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID"
AUTH=(); [ -n "${CF_API_TOKEN:-}" ] && AUTH=(-H "Authorization: Bearer $CF_API_TOKEN")
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT

[ -d dist ] || { echo "dist/ absent : lancer d'abord python3 tools/cloudflare/build.py"; exit 1; }
python3 -I tools/cloudflare/manifest.py dist > "$WORK/manifest.json"

# 1. Session d'envoi : Cloudflare indique quels fichiers il n'a pas encore
curl -sf -X POST "$API/workers/scripts/$WORKER/assets-upload-session" "${AUTH[@]}" -H "Content-Type: application/json" --data @"$WORK/manifest.json" > "$WORK/session.json"
JWT=$(python3 -I -c "import json,sys;print(json.load(open(sys.argv[1]))['result']['jwt'])" "$WORK/session.json")

# 2. Envoi des fichiers manquants, par lots (point d'envoi direct de Cloudflare)
python3 -I - "$WORK" <<'EOF' > "$WORK/upload.sh"
import json, base64, sys, os
W = sys.argv[1]
d = json.load(open(f"{W}/session.json"))["result"]; m = json.load(open(f"{W}/manifest.json"))["manifest"]
inv = {v["hash"]: k for k, v in m.items()}
T = {"js": "application/javascript", "css": "text/css", "html": "text/html", "glb": "model/gltf-binary", "png": "image/png", "webp": "image/webp", "webmanifest": "application/manifest+json"}
print("set -e")
for i, b in enumerate(d.get("buckets") or []):
    args = []
    for h in b:
        p = inv[h]; open(f"{W}/{h}", "w").write(base64.b64encode(open("dist" + p, "rb").read()).decode())
        args.append(f'-F "{h}=<{W}/{h};type={T.get(p.rsplit(".", 1)[1], "application/octet-stream")}"')
    print(f'curl -sf -X POST "https://api.workers.cloudflare.com/assets/public/upload?base64=true" -H "Authorization: Bearer $JWT" {" ".join(args)} > {W}/up{i}.json')
EOF
JWT="$JWT" bash "$WORK/upload.sh"
DONE=$(python3 -I -c "
import json,glob,sys
j=None
for f in sorted(glob.glob(sys.argv[1]+'/up*.json')): j=(json.load(open(f)).get('result') or {}).get('jwt') or j
print(j or sys.argv[2])" "$WORK" "$JWT")

# 3. Nouvelle version du Worker (fichiers statiques, en-têtes de cache, application monopage)
python3 -I - "$WORK" "$DONE" <<'EOF'
import json, sys
W, jwt = sys.argv[1], sys.argv[2]
headers = "/\n  Cache-Control: no-cache, no-store, must-revalidate\n/index.html\n  Cache-Control: no-cache, no-store, must-revalidate\n/sw.js\n  Cache-Control: no-cache, no-store, must-revalidate\n/offline-assets.js\n  Cache-Control: no-cache, no-store, must-revalidate\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n"
json.dump({"compatibility_date": "2026-11-27", "assets": {"jwt": jwt, "config": {"not_found_handling": "single-page-application", "_headers": headers}}, "observability": {"enabled": True}}, open(f"{W}/meta.json", "w"))
EOF
curl -sf -X PUT "$API/workers/scripts/$WORKER" "${AUTH[@]}" -F "metadata=<$WORK/meta.json;type=application/json" | python3 -I -c "import json,sys;d=json.load(sys.stdin);print('Déployé :', d['success'], d.get('errors'))"
echo "Vérifier ensuite le contenu réellement servi (index-*.js attendu : $(ls dist/assets | grep -o 'index-[a-z0-9]*\.js'))."
