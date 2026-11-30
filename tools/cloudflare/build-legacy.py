import os, shutil, sys
# Construit la version déployable à partir de la version de base (ChatGPT, compilée) + nos correctifs.
# Usage : python3 tools/cloudflare/build.py   → résultat dans dist/
C = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(C))
O, N = os.path.join(REPO, "production", "2026-11-28_v527fe2ee_chatgpt"), os.path.join(REPO, "dist")
shutil.rmtree(N, ignore_errors=True); shutil.copytree(O, N)

OLD_JS, OLD_CSS, OLD_RIDE = "index-90XwT15N.js", "index-0rT9yhL_.css", "ride-scene-Ddt01KKK.js"
NEW_JS, NEW_CSS, NEW_RIDE = "index-cl1fx13l.js", "index-cl1fx13l.css", "ride-scene-cl1fx13l.js"
CACHE_OLD, CACHE_NEW = "galop-1-c41a2edf2ec94326", "galop-1-cl1fx13l"

def rd(p): return open(os.path.join(N, p), encoding="utf-8").read()
def wr(p, s): open(os.path.join(N, p), "w", encoding="utf-8").write(s)
def sub(s, a, b, n=1):
    c = s.count(a)
    if c != n: sys.exit(f"attendu {n} occurrence(s), trouvé {c} : {a[:80]!r}")
    return s.replace(a, b)

# --- JavaScript principal ---
js = rd("assets/" + OLD_JS)
# 1. Fiche « À pied » (après la sécurité)
APIED = ('["apied","À pied",["Avant de partir, j\'attends l\'accord du moniteur.",'
         '"Je me place à hauteur de l\'épaule de mon poney, en gardant de la place entre nous.",'
         '"Le reste de la longe est replié dans ma main, jamais enroulé autour des doigts.",'
         '"Je regarde où je vais : au pas, en ligne droite puis en courbes larges, des deux côtés.",'
         '"Pour m\'arrêter, je ralentis et j\'arrête mes pieds. J\'attends qu\'il soit calme pour repartir.",'
         '"Je le préviens de ma voix. S\'il s\'agite ou s\'il manque de place, je fais une pause et j\'appelle le moniteur."]],')
js = sub(js, '["acheval","À cheval",["Je monte à gauche', APIED + '["acheval","À cheval",["Je monte à gauche')
# 2. Titres des fiches : h3 -> h2 (ordre des titres)
js = sub(js, 're.jsx("h3",{children:f}),re.jsx("ul"', 're.jsx("h2",{children:f}),re.jsx("ul"')
# 3. Titre principal (h1) sur les leçons, entraînements et examen
js = sub(js, '<span class="theme-name">${k(i)}</span>', '<h1 class="theme-name">${k(i)}</h1>')
# 4. Étiquettes du nœud de sécurité lisibles sur téléphone
js = sub(js, 'const b=($,O,S,j="middle")=>`<text class="part-label" x="${$}" y="${O}" text-anchor="${j}" style="font-size:14px;stroke-width:4px">${S}</text>`',
         'const b=($,O,S,j="middle")=>(j==="start"&&$+S.length*13>296&&($=296,j="end"),`<text class="part-label" x="${$}" y="${O}" text-anchor="${j}" style="font-size:24px;stroke-width:6px">${S}</text>`)')
# 5. Titre de la mission : niveau 2 (ordre des titres dans Jeux)
js = sub(js, '<div><h3>${l3}</h3>', '<div><h3 aria-level="2">${l3}</h3>')
# 6. Dessins des pages « S'arrêter ensemble » et « Faire de la place »
js = sub(js, 'title:"S\'arrêter ensemble",text:', 'title:"S\'arrêter ensemble",visual:gxStopArt,text:')
js = sub(js, 'title:"Faire de la place",text:', 'title:"Faire de la place",visual:gxRoomArt,text:')
# 7. Check-list du jour J et examen pratique : actions
js = sub(js, 'else if(o==="guide")U3();', 'else if(o==="jj-open")jjOpen();else if(o==="jj-tick")jjTick(u.dataset.k);else if(o==="px-start")pxStart();else if(o==="px-pick")pxPick(u.dataset.v);else if(o==="px-next")pxNext();else if(o==="guide")U3();')
# 8. Accès : carte Examen du parcours, page « Comment ça se passe ? », onglet Jeux
js = sub(js, '\'<button class="btn" data-act="guide">Comment ça se passe ?</button>\'', '\'<button class="btn" data-act="guide">Comment ça se passe ?</button><button class="btn" data-act="jj-open">Le jour J</button><button class="btn" data-act="px-start">Examen pratique</button>\'')
js = sub(js, '<h3>${k(i.name)}</h3><p>${k(i.desc)}</p>', '<h3>${k(i.name)}</h3><p>${k(i.desc)}</p>${i.exam&&jjDays()!==null&&jjDays()>=0?`<p class="jj-mini">Mon examen : ${k(jjLabel())}</p>`:""}')
js = sub(js, '<div class="row-end"><button class="btn" data-act="obj">Mes objectifs</button>', '<div class="row-end"><button class="btn" data-act="obj">Mes objectifs</button><button class="btn" data-act="jj-open">Ma check-list du jour J</button><button class="btn" data-act="px-start">Examen pratique</button>')
js = sub(js, '${ln("mistakes",Oe("etrille")', '${ln("px-start",Oe("selle"),"Examen pratique",z.pxBest?`Record : ${z.pxBest} / 7`:"7 épreuves comme au club","#216347")}\n      ${ln("mistakes",Oe("etrille")')
# 9. Import : validation des champs ajoutés (record de l'examen pratique, check-list du jour J)
js = sub(js, 'for(const r of["stickers","dailyHistory","mistakes"])', 'if(u.pxBest!==void 0&&!(Number.isSafeInteger(u.pxBest)&&u.pxBest>=0&&u.pxBest<=7)||u.jourj!==void 0&&(!u.jourj||typeof u.jourj!="object"||Array.isArray(u.jourj)||typeof u.jourj.date!="string"||!/^(\\d{4}-\\d{2}-\\d{2})?$/.test(u.jourj.date)||!u.jourj.ok||typeof u.jourj.ok!="object"||Object.entries(u.jourj.ok).some(([a,b])=>!/^[a-z]-[a-z]{2,12}$/.test(a)||typeof b!="boolean")))throw new Error("Progression invalide.");for(const r of["stickers","dailyHistory","mistakes"])')
js = js + open(os.path.join(C, "addon.js"), encoding="utf-8").read()
js = sub(js, OLD_RIDE, NEW_RIDE)
wr("assets/" + NEW_JS, js); os.remove(os.path.join(N, "assets", OLD_JS))

# Nouvelle balade 3D : three.js r160 + GLTFLoader + poney Quaternius (CC0) avec IK des jambes
os.remove(os.path.join(N, "assets", OLD_RIDE))
CONV = os.path.join(REPO, "tools", "3d")
LIB = os.path.join(REPO, "tools", "vendor", "three-r160")
X3D = {"three": "three-r160-cl4.js", "gltf": "gltf-loader-cl4.js", "bgu": "bgu-cl4.js", "rig": "horse-rig-cl10.js", "glb": "poney-cl4.glb", "look": "horse-look-cl5.js", "room": "room-env-cl5.js", "tack": "tack3d-cl8.js"}
shutil.copy(os.path.join(LIB, "build", "three.module.min.js"), os.path.join(N, "assets", X3D["three"]))
g = open(os.path.join(LIB, "examples/jsm/loaders/GLTFLoader.js"), encoding="utf-8").read()
g = sub(g, "from 'three';", "from './" + X3D["three"] + "';"); g = sub(g, "from '../utils/BufferGeometryUtils.js';", "from './" + X3D["bgu"] + "';")
wr("assets/" + X3D["gltf"], g)
wr("assets/" + X3D["bgu"], sub(open(os.path.join(LIB, "examples/jsm/utils/BufferGeometryUtils.js"), encoding="utf-8").read(), "from 'three';", "from './" + X3D["three"] + "';"))
shutil.copy(os.path.join(CONV, "horse-rig.js"), os.path.join(N, "assets", X3D["rig"]))
shutil.copy(os.path.join(CONV, "horse.glb"), os.path.join(N, "assets", X3D["glb"]))
wr("assets/" + X3D["look"], sub(open(os.path.join(CONV, "horse-look.js"), encoding="utf-8").read(), "./__BGU__", "./" + X3D["bgu"]))
shutil.copy(os.path.join(CONV, "tack3d.js"), os.path.join(N, "assets", X3D["tack"]))
wr("assets/" + X3D["room"], sub(open(os.path.join(LIB, "examples/jsm/environments/RoomEnvironment.js"), encoding="utf-8").read(), "from 'three';", "from './" + X3D["three"] + "';"))
r3 = open(os.path.join(CONV, "ride3d.js"), encoding="utf-8").read()
for k, ph in (("three", "__THREE__"), ("gltf", "__GLTF__"), ("rig", "__RIG__"), ("glb", "__GLB__"), ("look", "__LOOK__"), ("room", "__ROOM__"), ("tack", "__TACK__")): r3 = sub(r3, ph, X3D[k])
wr("assets/" + NEW_RIDE, r3)

# --- CSS ---
css = rd("assets/" + OLD_CSS) + """
h1.theme-name{margin:0;line-height:1.3}
.stage>.theme-name{color:color-mix(in srgb,var(--tc,var(--muted)) 58%,var(--ink))}
.exam>.stop-card>p,.stop.exam .stop-card p{color:var(--ink)}
.revision-sheet h2{font-size:1.3rem;margin:0}
.mission-tools .chip.tool{min-width:0;overflow:hidden}
.mission-tools .chip.tool>span{display:block;width:100%;min-width:0}
.mission-tools .chip.tool .tool-art{width:100%;max-width:110px;margin-inline:auto}
.mission-tools .chip.tool{overflow-wrap:break-word;hyphens:manual}
@media (max-width:359px){.mission-tools{grid-template-columns:1fr}.mission-tools .chip.tool{flex-direction:row;justify-content:flex-start;text-align:left;gap:12px;min-height:64px;padding:8px 12px}.mission-tools .chip.tool>span:first-child{width:76px;flex:none}.mission-tools .chip.tool>span:last-child{width:auto;flex:1}}
.px-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.px-grid .chip.tool{position:relative;width:100%;min-width:0;min-height:64px;justify-content:center;overflow:hidden}
.px-grid .chip.tool>span{display:block;width:100%;min-width:0}
.px-grid .chip.tool .tool-art{width:100%;max-width:110px;margin-inline:auto}
.px-grid.txt .chip.tool{font-size:1rem;min-height:84px}
.px-grid .chip.tool.px-done{border-color:var(--good);background:var(--good-bg);opacity:1;color:var(--ink)}
.px-grid .chip.tool>.px-num{position:absolute;top:6px;left:6px;width:28px;height:28px;border-radius:50%;background:var(--good);color:#fff;display:grid;place-items:center;font-weight:800}
.px-shake{animation:px-shake .4s}
@keyframes px-shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@media(prefers-reduced-motion:reduce){.px-shake{animation:none}}
.px-fb{padding:14px 16px;border-radius:16px;margin-top:14px;font-size:1.05rem}
.px-fb p{margin:6px 0 0}
.px-fb.ok{background:var(--good-bg);border:2px solid var(--good)}
.px-fb.ko{background:var(--bad-bg);border:2px solid var(--bad)}
.px-results{list-style:none;padding:0;display:grid;gap:6px}
.px-results li{padding:10px 14px;border-radius:12px;font-weight:700;border:2px solid var(--line)}
.px-results li.ok{background:var(--good-bg);border-color:var(--good)}
.px-results li.ko{background:var(--bad-bg);border-color:var(--bad)}
.jj-date{display:grid;gap:8px;padding:14px;border:2px solid var(--line);border-radius:16px;background:var(--surface-2);margin-bottom:14px}
.jj-date input{font:inherit;font-size:1.1rem;padding:10px 12px;border:2px solid var(--line);border-radius:12px;max-width:240px;background:var(--surface);color:var(--ink)}
.jj-count{font:700 1.25rem var(--f-display);color:var(--brand);margin:0}
.stop-card p.jj-mini{color:var(--brand);font-weight:700}
"""
wr("assets/" + NEW_CSS, css); os.remove(os.path.join(N, "assets", OLD_CSS))

# --- HTML ---
html = sub(sub(rd("index.html"), OLD_JS, NEW_JS), OLD_CSS, NEW_CSS)
wr("index.html", html)

# --- Service worker : hors connexion réparé ---
LIST_OLD = '["/.assetsignore","/assets/index-0rT9yhL_.css","/assets/index-90XwT15N.js","/assets/ride-scene-Ddt01KKK.js","/icons/galop-192.png","/icons/galop-512.png","/images/pansage-detail.webp","/images/pansage-epaule.webp","/index.html","/manifest.webmanifest","/wrangler.json"]'
LIST_NEW = f'["/","/assets/{NEW_CSS}","/assets/{NEW_JS}","/assets/{NEW_RIDE}","/assets/three-r160-cl4.js","/assets/gltf-loader-cl4.js","/assets/bgu-cl4.js","/assets/horse-rig-cl10.js","/assets/poney-cl4.glb","/assets/horse-look-cl5.js","/assets/room-env-cl5.js","/assets/tack3d-cl8.js","/icons/galop-192.png","/icons/galop-512.png","/images/pansage-detail.webp","/images/pansage-epaule.webp","/manifest.webmanifest"]'
for f in ("sw.js", "offline-assets.js"):
    s = sub(sub(rd(f), LIST_OLD, LIST_NEW), CACHE_OLD, CACHE_NEW)
    if f == "sw.js":
        s = sub(s, 'await cache.match("/index.html") || await caches.match("/index.html")', 'await cache.match("/") || await caches.match("/")')
    wr(f, s)
print("ok", sorted(os.path.relpath(os.path.join(d, x), N) for d, _, fs in os.walk(N) for x in fs))

# En-têtes HTTP lus par Cloudflare (wrangler) : page, service worker et précache jamais mis en cache ;
# fichiers de assets/ immuables (leur nom change à chaque modification).
open(os.path.join(N, "_headers"), "w", encoding="utf-8").write(
    "/\n  Cache-Control: no-cache, no-store, must-revalidate\n"
    "/index.html\n  Cache-Control: no-cache, no-store, must-revalidate\n"
    "/sw.js\n  Cache-Control: no-cache, no-store, must-revalidate\n"
    "/offline-assets.js\n  Cache-Control: no-cache, no-store, must-revalidate\n"
    "/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n")

