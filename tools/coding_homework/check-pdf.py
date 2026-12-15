import json, pathlib, re, subprocess, sys

root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else "review-output")
books=json.loads((root/"page-map.json").read_text())
report=[]
for b in books:
    pdf=root/b["file"].replace(".html",".pdf")
    info=subprocess.check_output(["pdfinfo",str(pdf)],text=True)
    count=int(re.search(r"^Pages:\s+(\d+)",info,re.M).group(1))
    size=re.search(r"^Page size:\s+([\d.]+) x ([\d.]+) pts",info,re.M)
    a4=bool(size and abs(float(size[1])-595.28)<2 and abs(float(size[2])-841.89)<2)
    bad=[]
    for i in range(1,count+1):
        text=subprocess.check_output(["pdftotext","-f",str(i),"-l",str(i),"-layout",str(pdf),"-"],text=True)
        if not re.search(r"\b"+str(i)+r"\s*/\s*52\b",text):bad.append(i)
    report.append({"year":b["year"],"pages":count,"a4":a4,"missing_or_incorrect_footer":bad})
(root/"pdf-audit.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report,indent=2))
if any(b["pages"]!=52 or not b["a4"] or b["missing_or_incorrect_footer"] for b in report):sys.exit(1)
