import pathlib,json
from PIL import Image,ImageChops
root=pathlib.Path("captured")
pairs=[]
for a in root.rglob("*-off.png"):
 b=a.with_name(a.name.replace("-off.png","-on.png"))
 if not b.exists(): raise RuntimeError(str(b))
 x=Image.open(a).convert("RGB");y=Image.open(b).convert("RGB")
 d=ImageChops.difference(x,y);h=d.convert("L").histogram()
 changed=100*(1-h[0]/(x.width*x.height))
 pairs.append({"name":a.stem,"percent":round(changed,6),"bbox":d.getbbox()})
assert len(pairs)==432,len(pairs)
print("FINAL_PIXEL_RECONCILIATION "+json.dumps({"pairs":len(pairs),"identical":sum(p["bbox"] is None for p in pairs),"under_0_01pct":sum(p["percent"]<=.01 for p in pairs),"under_0_1pct":sum(p["percent"]<=.1 for p in pairs),"over_1pct":sum(p["percent"]>1 for p in pairs),"largest":sorted(pairs,key=lambda p:-p["percent"])[:20]}))
pathlib.Path("qa-output").mkdir(exist_ok=True)
pathlib.Path("qa-output/pixel-reconciliation.json").write_text(json.dumps(pairs,indent=2))
