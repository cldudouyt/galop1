import os, shutil, sys
C = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(C))
N = os.path.join(REPO, "sources", "sites", "public")
os.makedirs(os.path.join(N, "assets"), exist_ok=True)
NEW_RIDE = "ride-scene-cl1fx13l.js"
def wr(p, text): open(os.path.join(N,p), "w", encoding="utf-8").write(text)
def sub(s,a,b,n=1):
    if s.count(a)!=n: raise ValueError("3D source mismatch: " + a)
    return s.replace(a,b)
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

