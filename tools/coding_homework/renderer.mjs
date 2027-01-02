import {loadPythonHomeworkModels,pythonSyntax,pythonCheatColumns,pythonPrintCode,pythonTrace} from "./python-paper.mjs";
import {academicYear,periods,scheduleChallenges,weekLabel} from "./calendar.mjs";
import {qrSVG} from "./qr.mjs";
import {randomPaperTestInstruction,randomPaperTestLabel} from "./random-paper-tests.mjs";
import {loadCodingLab} from "../../data/database/coding_lab/loader.mjs";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CSS="@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#ddd;font:12pt/1.3 Arial,sans-serif;color:#111}h1,h2,h3,p{margin:0 0 2mm}h1{font-size:32pt}h2{font-size:19pt}h3{font-size:13pt}.page{width:210mm;height:297mm;padding:12mm 13mm 11mm;background:white;margin:6mm auto;display:flex;flex-direction:column;gap:3mm;break-after:page}.page:last-child{break-after:auto}.head,.foot{display:flex;justify-content:space-between;font-size:9pt}.foot{border-top:1px solid #999;padding-top:2mm;margin-top:auto}.body{flex:1;min-height:0;display:flex;flex-direction:column;gap:3mm}.title{border-bottom:1px solid;padding-bottom:2mm}.sub,.small{font-size:10pt}.cols{display:grid;grid-template-columns:52mm 1fr;gap:4mm;min-height:0}.design{flex:1;border-top:1px solid;padding-top:3mm}.side{border-right:1px solid #999;padding-right:3mm;font-size:10pt}.plan{display:flex;flex-direction:column;min-height:0}.space{flex:1;border:1px solid #aaa;min-height:80mm}.ipo-group{margin:0 0 3mm}.ipo-group p{margin:0}.ipo-line{height:7.5mm;border-bottom:1px dotted #222;background:none}.flow{width:100%;max-height:155mm}.tool{white-space:pre-wrap;font-size:10pt}.no-tool{display:block}.req{margin:0;padding-left:5mm}.schedule{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.week{border:1px solid #999;padding:3mm}.week ul{padding-left:5mm;margin:1mm 0}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #aaa;vertical-align:top;padding:1mm;overflow-wrap:anywhere}.code td{height:5mm;font:10pt/1.1 Consolas,monospace;white-space:pre-wrap;padding:0 1mm}.code.dense td{height:4.5mm}.code td:first-child{width:9mm;text-align:center;color:#555}.tests{font-size:10pt}.tests td{height:11mm;white-space:pre-wrap}.tests th{text-align:left;background:#eee}.tests th:first-child{width:42%}.tests th:nth-child(2){width:20%}.cover{margin-top:40mm}.entry{padding:7mm 0;border-bottom:1px solid}.page[data-kind=code] .body{gap:2mm}@media print{body{background:white}.page{margin:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}}";
const PRINT_CODE_CSS=".code .answer-line{display:flex;align-items:flex-end;min-width:0;white-space:pre}.code .answer-line .printed-fragment{flex:none}.code .answer-space{flex:1;min-width:24mm;height:7mm;border-bottom:0.25mm solid #333;display:block;margin:0 0.6mm 0.4mm}.code-page{display:flex;flex-direction:column;gap:1.5mm}.code-page .tool-top{border:1px solid #999;padding:1.5mm 2mm}.tool-grid{display:grid;grid-template-columns:1fr 1fr;gap:1mm 4mm}.tool-example{min-width:0;font:9pt/1.2 Arial,sans-serif}.tool-example pre{margin:0;white-space:pre-wrap;font:9pt/1.15 Consolas,monospace}.tool-example p{margin:0}.code tr.handwrite td{height:7.5mm;vertical-align:middle}.code tr.answer-gap td{height:11mm;vertical-align:middle}.code tr.provided td{height:3.6mm;font-size:9.5pt;line-height:1.02;vertical-align:middle;background:#f4f4f4}.code td:first-child{width:9mm}.code-page h3{margin:0}.trace-task h3{margin:0 0 1mm}.trace-task .small{margin-bottom:1mm}.trace-table{font-size:10pt}.trace-table th{text-align:left;background:#eee}.trace-table th:first-child{width:12mm}.trace-table td{height:7mm}.trace-table td:first-child{text-align:center;color:#555}.page:has(.trace-task) .body{gap:0.8mm}.page:has(.trace-task) .body>h3,.page:has(.trace-task) .body>p{margin-bottom:0.8mm}.page:has(.trace-task) .trace-task p{margin-bottom:0.7mm}.page:has(.trace-task) .code-page{gap:1mm}.code-long{gap:1mm}.page:has(.code-long) .tests td{height:10mm}.page:has(.code-long) .body{gap:1mm}.page[data-kind=code] .body{gap:1.5mm}";
const COMPACT_WORKBOOK_CSS=".page[data-kind=code]{padding-top:10mm;padding-bottom:9mm;gap:1mm}.page[data-kind=code] .body{gap:0.8mm}.page[data-kind=code] .title{display:flex;align-items:baseline;justify-content:space-between;gap:3mm;padding-bottom:1mm}.page[data-kind=code] .title h2{font-size:14pt;line-height:1.15;margin:0;order:-1}.page[data-kind=code] .title .sub{font-size:9pt;text-align:right;flex-shrink:0}.page[data-kind=code] .code-page{gap:0.8mm}.page[data-kind=code] .tool-top{padding:0.8mm 1.5mm}.page[data-kind=code] .tool-top h3{font-size:11pt}.page[data-kind=code] .task-instruction{font-size:10pt;line-height:1.25;margin:0}.page[data-kind=code] .task-instruction strong{font-size:11pt}.page[data-kind=code] .trace-task h3{font-size:11pt;line-height:1.15;margin:0}.page[data-kind=code] .trace-task .small{margin:0 0 0.7mm}.page[data-kind=code] .trace-instruction{margin:0 0 0.7mm}.page[data-kind=code] .foot{padding-top:1mm}.page[data-kind=code] .extension-reference{font-size:9pt;line-height:1.15;margin:0}";
const FRONT_MATTER_CSS=".page[data-kind=cover] .body{gap:2mm}.front-title h1{font-size:25pt;line-height:1.1;margin:0}.front-title h2{font-size:14pt;margin:0}.front-details{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:4mm;font-size:10pt}.front-details span{display:block;border-bottom:1px dotted #222;height:9mm}.front-routine{font-size:10pt;border-top:1px solid #888;border-bottom:1px solid #888;padding:2mm 0}.front-routine p{margin:0}.front-schedule-title{font-size:13pt;margin:0}.front-schedule{display:grid;grid-template-columns:1fr 1fr;gap:2.5mm}.front-week{border:1px solid #777;padding:2.5mm;display:flex;flex-direction:column;gap:1mm;font-size:10pt;min-width:0}.front-week h3{font-size:12pt;margin:0}.week-topic{font-size:9.5pt;margin:0}.challenge-checklist{display:flex;flex-direction:column;gap:1.4mm;margin:0;padding:0;list-style:none;flex:1}.challenge-checklist li{display:flex;align-items:flex-start;gap:1.5mm;line-height:1.2}.challenge-check{display:block;width:4mm;height:4mm;flex:0 0 4mm;border:1px solid #222;background:white}.week-due{margin:1mm 0 0}.week-score{display:flex;align-items:center;justify-content:space-between;gap:1mm;border-top:1px solid #aaa;padding-top:1.5mm;white-space:nowrap;font-size:9.5pt}.score-option{width:6mm;height:6mm;display:inline-flex;align-items:center;justify-content:center;border:1px solid #222;font-size:10pt}.score-key{border-top:1px solid #888;padding-top:1.5mm;font-size:9.5pt;line-height:1.35}.reference-grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.reference-item{border:1px solid #aaa;padding:3mm;break-inside:avoid}.reference-item h3{margin:0 0 1mm;font-size:12pt}.reference-item pre,.reference-code{margin:0;white-space:pre-wrap;font:11pt/1.35 Consolas,monospace}.reference-item p{font-size:10pt;margin:1mm 0 0}.reference-trace{font-size:11pt}.reference-trace th{text-align:left;background:#eee}.reference-trace td{height:8mm}.reference-note{font-size:10pt}.reference-example{border:1px solid #aaa;padding:3mm}";
// Scoped physical-layout exceptions, verified separately from the original workbook styles.
const compactDesignIds=[85,90,92,97,128,162,105,142,171,89,121,125,44,94,95,98,130,131,132,133,167,100,101,102,104,107,176,210,212,255,266,269,297,298,303,333,335,336,338,235,241,242,277,244,248,249,251,286,315,155,161,448,168,169,170,508,214,215,463,367,340,341,374,501,91,96,99,103,126,127,129,134,135,136,137,138,139,140,141,165,172,173,174,175,179,208,233,234,236,237,240,243,245,246,247,250,262,271,272,273,278,279,281,295,299,312,313,317,334,337,342,343,344,345,349,352,354,360,361,362,363,364,365,366,368,369,370,371,373,376,377,378,379,432,441,443,447,449,450,451,452,455,457,458,459,460,461,462,464,488,500,503,504,505,506,306,507,511,375,384,276,348,456,466,481,274,285,300,301,304,307,314,318,319,383,485,143,346,347,350,351,353,356,357,358,446,480,484,510,280,282,283,284,287,309,316,320,321,322,323,355,359,380,382,385,386,387,388,389,390,392,395,465,467,482,483,486,487,490,509,512,514,"02","03","06","08","09",10,11,12,13,14,15,17,18,19,20,21,22,23,24,25,26,27,391,393,394,489,491,513,515,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431];
const compactDesignSelector='.page[data-kind=design]:is('+compactDesignIds.map(n=>'[data-assignment="paper-pilot-j277-'+n+'"]').join(',')+')';
const COMPACT_DESIGN_EXCEPTIONS_CSS=[
 ['','padding-top:10mm;padding-bottom:9mm;gap:2mm'],
 [' .body','gap:1.5mm'],
 [' .title','padding-bottom:1mm'],
 [' .body h3','margin-bottom:1mm'],
 [' .body p:not(.ipo-group p)','margin-bottom:1mm'],
 [' .design','padding-top:2mm'],
 [' .side > p','line-height:1.15;margin-bottom:1mm'],
 [' .ipo-group','margin-bottom:2mm'],
 [' .challenge-support','margin-top:2mm;padding-top:1mm;line-height:1.2'],
 [' .challenge-qr','width:27mm;height:27mm']
].map(([suffix,rules])=>compactDesignSelector+suffix+'{'+rules+'}').join('')+
 '.page[data-kind=design][data-assignment="paper-pilot-j277-101"] .body>p,.page[data-kind=design][data-assignment="paper-pilot-j277-101"] .req{line-height:1.15}'+
 '.page[data-kind=design][data-assignment="paper-pilot-j277-101"] .body{gap:1mm}'+[359,387,19,20,21,22,23,24,25,26,27,394,515].map(n=>'.page[data-kind=design][data-assignment="paper-pilot-j277-'+n+'"] .body{gap:1mm}'+'.page[data-kind=design][data-assignment="paper-pilot-j277-'+n+'"] .body>p,.page[data-kind=design][data-assignment="paper-pilot-j277-'+n+'"] .req{line-height:1.15}').join('')+[19,20,21,22,23,24,25,26,27,394,515].map(n=>'.page[data-kind=design][data-assignment="paper-pilot-j277-'+n+'"] .challenge-support h3{font-size:10pt;line-height:1.1}'+'.page[data-kind=design][data-assignment="paper-pilot-j277-'+n+'"] .challenge-support{margin-top:1mm;padding-top:1mm}'+'.page[data-kind=design][data-assignment="paper-pilot-j277-'+n+'"] .challenge-support p{margin:0 0 .5mm}').join('');
const CHALLENGE_SUPPORT_CSS=".challenge-support{margin-top:4mm;padding-top:2mm;border-top:1px solid #999;text-align:center;font-size:9pt;line-height:1.25;break-inside:avoid}.challenge-support h3{font-size:11pt;margin:0 0 1mm}.challenge-support p{margin:0 0 1mm}.challenge-qr{display:block;width:30mm;height:30mm;margin:1mm auto}.challenge-support a{display:block;color:#111;font-size:8.5pt;overflow-wrap:anywhere;text-decoration:none}.challenge-support strong{font-weight:700}";
function challengeSupport(v,c,python=false,compact=false){
 if(typeof v.legacy_id!=="string"||!v.legacy_id)throw Error("Missing Coding Lab link ID "+v.id);
 const url="https://rhsccs.org/exercise/coding-lab/?"+new URLSearchParams({workspace:"1",id:v.legacy_id,...(python?{lang:"python"}:{})}).toString();
 const number=String(Number(c.id.slice(5))).padStart(3,"0");
 return '<div class="challenge-support"><h3>Paper first. Code second.</h3><p>'+(compact?"Practise for the exam on paper first. Test, debug and improve online.":"Practising on paper prepares you for the exam. Have a go first, then test, debug and improve your code online.")+'</p>'+qrSVG(url)+'<p><strong>Coding Lab · Challenge '+esc(number)+'</strong></p><a href="'+esc(url)+'">rhsccs.org/exercise/coding-lab/<wbr>?'+esc(url.split("?")[1])+'</a></div>';
}
const CHEAT_SHEET_CSS=".page[data-kind=back]{padding:9mm 11mm 9mm;gap:1.5mm}.page[data-kind=back] .body{gap:1.1mm}.cheat-title{font-size:18pt;line-height:1.1;margin:0}.cheat-intro{font-size:9pt;line-height:1.15;margin:0}.cheat-grid{display:grid;grid-template-columns:minmax(0,30fr) minmax(0,35fr) minmax(0,35fr);gap:2.5mm}.cheat-column{display:flex;flex-direction:column;gap:.9mm;min-width:0}.cheat-block{border-top:1px solid #777;padding-top:.6mm}.cheat-block h3{font-size:10pt;line-height:1.1;margin:0 0 .4mm}.cheat-block pre{margin:0;white-space:pre-wrap;overflow-wrap:normal;font:9pt/1.08 Consolas,monospace}.cheat-block p{margin:.4mm 0 0;font:8.5pt/1.1 Arial,sans-serif}.cheat-source{font-size:8pt;line-height:1.1;margin:0}.page[data-kind=back] .foot{padding-top:1mm}.flow-reference{border-right:1px solid #777;padding-right:2mm;min-width:0}.flow-reference h3{font-size:10pt;line-height:1.1;border-bottom:1px solid #999;margin:0 0 .7mm;padding:.6mm 0}.flow-reference svg{display:block;width:100%;height:auto;margin:0 0 1mm}.flow-reference p{font:8.5pt/1.2 Arial,sans-serif;margin:0}";
const CHEAT_FLOW_REFERENCE="<div class=\"flow-reference\"><h3>Flowchart symbols</h3><svg aria-label=\"Flowchart symbols\" role=\"img\" viewBox=\"0 0 180 166\" xmlns=\"http://www.w3.org/2000/svg\"><g fill=\"white\" stroke=\"black\" stroke-width=\"1.3\"><rect height=\"24\" rx=\"12\" width=\"79\" x=\"2\" y=\"3\"/><path d=\"M11 35 H81 L73 59 H3 Z\"/><rect height=\"24\" width=\"78\" x=\"3\" y=\"67\"/><path d=\"M42 97 L81 112 L42 127 L3 112 Z\"/><path d=\"M42 134 V160 M37 154 L42 160 L47 154\" fill=\"none\"/></g><g font-family=\"Arial,sans-serif\" font-size=\"10.5\" text-anchor=\"middle\"><text x=\"42\" y=\"18\">Start / End</text><text x=\"42\" y=\"50\">INPUT x</text><text x=\"42\" y=\"82\">total = 0</text><text x=\"42\" y=\"115\">x &gt; 5?</text></g><g font-family=\"Arial,sans-serif\" font-size=\"11.5\"><text x=\"87\" y=\"18\">Terminator</text><text x=\"87\" y=\"50\">Input / Output</text><text x=\"87\" y=\"82\">Process</text><text x=\"87\" y=\"116\">Decision</text><text x=\"87\" y=\"151\">Flow line</text></g></svg><h3>Selection</h3><svg aria-label=\"Selection flowchart\" role=\"img\" viewBox=\"0 0 140 210\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"s-arrow\" markerHeight=\"5\" markerWidth=\"5\" orient=\"auto\" refX=\"4\" refY=\"2.5\"><path d=\"M0 0 L5 2.5 L0 5Z\"/></marker></defs><g fill=\"white\" stroke=\"black\" stroke-width=\"1.2\"><rect height=\"22\" rx=\"11\" width=\"60\" x=\"40\" y=\"2\"/><path d=\"M28 40 H118 L112 63 H22 Z\"/><path d=\"M70 78 L125 104 L70 130 L15 104Z\"/><path d=\"M10 147 H66 L60 173 H4Z M80 147 H136 L130 173 H74Z\"/><rect height=\"21\" rx=\"10.5\" width=\"60\" x=\"40\" y=\"187\"/></g><g fill=\"none\" marker-end=\"url(#s-arrow)\" stroke=\"black\" stroke-width=\"1.1\"><path d=\"M70 24V40\"/><path d=\"M70 63V78\"/><path d=\"M15 104H8V136H35V147\"/><path d=\"M125 104H134V136H105V147\"/><path d=\"M35 173V180H70V187\"/><path d=\"M105 173V180H70V187\"/></g><g font-family=\"Arial,sans-serif\" font-size=\"10.5\" text-anchor=\"middle\"><text x=\"70\" y=\"16\">Start</text><text x=\"70\" y=\"54\">INPUT score</text><text x=\"70\" y=\"107\">score ≥ 5?</text><text x=\"15\" y=\"98\">Yes</text><text x=\"125\" y=\"98\">No</text><text x=\"35\" y=\"157\">OUTPUT</text><text x=\"35\" y=\"168\">\"Pass\"</text><text x=\"105\" y=\"157\">OUTPUT</text><text x=\"105\" y=\"168\">\"Retry\"</text><text x=\"70\" y=\"201\">End</text></g></svg><h3>Iteration</h3><svg aria-label=\"Count-controlled iteration flowchart\" role=\"img\" viewBox=\"0 0 140 234\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"i-arrow\" markerHeight=\"5\" markerWidth=\"5\" orient=\"auto\" refX=\"4\" refY=\"2.5\"><path d=\"M0 0 L5 2.5 L0 5Z\"/></marker></defs><g fill=\"white\" stroke=\"black\" stroke-width=\"1.2\"><rect height=\"22\" rx=\"11\" width=\"62\" x=\"39\" y=\"2\"/><rect height=\"23\" width=\"70\" x=\"35\" y=\"39\"/><path d=\"M70 77 L118 101 L70 125 L22 101Z\"/><path d=\"M36 141 H110 L104 164 H30Z\"/><rect height=\"23\" width=\"70\" x=\"35\" y=\"179\"/><rect height=\"21\" rx=\"10.5\" width=\"62\" x=\"39\" y=\"211\"/></g><g fill=\"none\" marker-end=\"url(#i-arrow)\" stroke=\"black\" stroke-width=\"1.1\"><path d=\"M70 24V39\"/><path d=\"M70 62V77\"/><path d=\"M70 125V141\"/><path d=\"M70 164V179\"/><path d=\"M35 190H7V101H22\"/><path d=\"M118 101H133V221H101\"/></g><g font-family=\"Arial,sans-serif\" font-size=\"10.5\" text-anchor=\"middle\"><text x=\"70\" y=\"16\">Start</text><text x=\"70\" y=\"54\">i = 1</text><text x=\"70\" y=\"104\">i ≤ 3?</text><text x=\"84\" y=\"135\">Yes</text><text x=\"125\" y=\"94\">No</text><text x=\"70\" y=\"155\">OUTPUT i</text><text x=\"70\" y=\"194\">i = i + 1</text><text x=\"70\" y=\"225\">End</text></g></svg><p>Yes: repeat.<br/>No: leave the loop.</p></div>";
const cheatColumns=[
  [
    [
      "Variables & data types",
      "count = 7  // integer\nprice = 2.5  // real\nready = true  // Boolean\nletter = 'B'  // character\nname = \"Sam\"  // string\nconst limit = 10  // constant\nglobal total = 0  // global",
      "Local variables belong to a subprogram."
    ],
    [
      "Input, output & casting",
      "name = input(\"Name\")\nage = int(input(\"Age\"))\nprint(name + str(age))\nfloat(\"2.5\")  // 2.5\nreal(\"2.5\")  // 2.5\nbool(\"True\")  // true",
      "Input reads text. Cast to change type."
    ],
    [
      "Operators",
      "7 + 3  // 10\n7 - 3  // 4\n7 * 3  // 21\n8 / 2  // 4\n2 ^ 3  // 8\n7 DIV 3  // 2\n7 MOD 3  // 1\n== != < <= > >=\nready AND valid\nready OR finished\nNOT ready",
      "Assign with =; compare with ==."
    ],
    [
      "Selection",
      "if score >= 80 then\n    print(\"Gold\")\nelseif score >= 50 then\n    print(\"Silver\")\nelse\n    print(\"Bronze\")\nendif",
      ""
    ],
    [
      "Switch / case",
      "switch choice:\n    case 1:\n        print(\"Start\")\n    default:\n        print(\"Exit\")\nendswitch",
      ""
    ],
    [
      "Count-controlled loop",
      "for i = 1 to 5\n    print(i)\nnext i\nfor i = 10 to 2 step -2\n    print(i)\nnext i",
      "step sets the change."
    ],
    [
      "Condition-controlled loop",
      "n = 0\nwhile n < 3\n    n = n + 1\nendwhile\ndo\n    age = int(input(\"Age\"))\nuntil age >= 0",
      "while checks first; until checks last."
    ]
  ],
  [
    [
      "Strings",
      "word = \"Coding\"\nword.length  // 6\nword.substring(1,3)  // \"odi\"\nword.left(2)  // \"Co\"\nword.right(2)  // \"ng\"\nword.upper  // \"CODING\"\nword.lower  // \"coding\"\nword + \" Lab\"  // join\nASC('B')  // 66\nCHR(66)  // 'B'",
      "Index starts at 0. Substring: start, length."
    ],
    [
      "Arrays & records",
      "array scores[3]\nscores[0] = 8\narray marks = [4, 7, 9]\narray grid[2,3]\ngrid[1,2] = 6\nprint(grid[1,2])",
      "Fixed size; one type. Rows = records; columns = fields."
    ],
    [
      "Procedures & functions",
      "procedure show(score)\n    print(score)\nendprocedure\nshow(8)\nfunction triple(n)\n    return n * 3\nendfunction\nanswer = triple(4)\nfunction same(values)\n    return values\nendfunction\ncopy = same(marks)",
      "Parameters pass data in; functions return data, including arrays."
    ],
    [
      "Files",
      "newFile(\"notes.txt\")\nf = open(\"notes.txt\")\nf.writeLine(\"Hello\")\nf.close()\nf = open(\"notes.txt\")\nwhile NOT f.endOfFile()\n    print(f.readLine())\nendwhile\nf.close()",
      "writeLine appends; readLine reads next line."
    ],
    [
      "Random numbers",
      "dice = random(1,6)\nr = random(0.0,1.0)",
      "Integers or reals; bounds included."
    ],
    [
      "SQL (not ERL)",
      "SELECT Name, Score\nFROM Players\nWHERE Score >= 50",
      ""
    ],
    [
      "Exam reminders",
      "",
      "Indent. Name variables clearly. Initialise counters. Check bounds."
    ]
  ]
];
function cheatSheet(python=false){
 return '<h2 class="cheat-title">OCR J277 · Design &amp; coding cheat sheet</h2><p class="cheat-intro">Use the flowcharts to plan, and the '+(python?"Python":"OCR ERL")+' examples to write code. Each code example is a separate pattern.</p><div class="cheat-grid">'+CHEAT_FLOW_REFERENCE+(python?pythonCheatColumns:cheatColumns).map(col=>'<div class="cheat-column">'+col.map(([title,code,note])=>'<div class="cheat-block"><h3>'+esc(title)+'</h3>'+(code?'<pre>'+esc(code)+'</pre>':'')+(note?'<p>'+esc(note)+'</p>':'')+'</div>').join("")+'</div>').join("")+'</div><p class="cheat-source">Based on Cambridge OCR J277 specification v3.1, sections 2.2 and 3c. Original worked examples. <a href="https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf">ocr.org.uk/j277</a></p>';
}
const toolkitGroups={"28":[2,2,2,2],"31":[2,6],"34":[2,5,2],"29":[2,2,2,2],"32":[2,6],"35":[2,5,2],"30":[2,2],"55":[3,3],"36":[2,5],"46":[2,2],"37":[2,2],"40":[4,2],"81":[2,2],"190":[3,3],"225":[2,2]};
function topToolkit(s,id){
 if(!s.toolkit_text.length)return "";
 const sizes=toolkitGroups[String(Number(id.slice(5)))];
 if(!sizes||sizes.reduce((a,b)=>a+b,0)!==s.toolkit_text.length)throw Error("Unmapped toolkit "+id);
 let i=0;
 const groups=sizes.map(n=>{const lines=s.toolkit_text.slice(i,i+=n);return '<div class="tool-example"><pre>'+esc(lines.slice(0,-1).join("\n"))+'</pre><p>'+esc(lines.at(-1))+'</p></div>';});
 return '<aside class="tool-top"><h3>Coding Toolkit</h3><div class="tool-grid">'+groups.join("")+'</div></aside>';
}
function printCode(s,model,policy){
 const lines=model.code.split("\n");
 const plan=policy.scaffolds.find(x=>x.implementation_id===s.implementation_id);
 const max=policy.maximum_handwritten_lines;
 let rows,mode=s.code_mode;
 if(plan){
  if(lines.length!==plan.model_line_count||new Set(plan.handwritten_lines).size!==plan.handwritten_lines.length||plan.handwritten_lines.some(n=>!Number.isInteger(n)||n<1||n>lines.length)||plan.handwritten_lines.length>max)throw Error("Stale print mask "+s.implementation_id);
  const missing=new Set(plan.handwritten_lines);
  rows=lines.map((text,i)=>({text:missing.has(i+1)?"":text,write:missing.has(i+1)}));
  mode="complete_lines";
 }else if(s.paper_expansion&&lines.length>max){
  // Only new review assignments use this bounded scaffold. Preserve source code and structural lines.
  const part=lines.slice(0,22);
  const eligible=part.map((l,i)=>({i,t:l.trim()})).filter(({t})=>t&&!/^(?:\/\/|#|const\b|else\b|endif\b|next\b|endwhile\b|until\b|endfunction\b|endprocedure\b|endswitch\b|endfor\b)/i.test(t));
  const selected=eligible.filter((_,i)=>i%2===1).slice(0,Math.min(max,10));
  if(!selected.length||selected.length===eligible.length)throw Error("Review scaffold blanks "+s.implementation_id);
  const missing=new Set(selected.map(x=>x.i));
  rows=part.map((text,i)=>({text:missing.has(i)?"":text,write:missing.has(i)}));
  mode=lines.length>part.length?"prefix":"complete_lines";
 }else{
  if(lines.filter(l=>l.trim()).length>max)throw Error("Missing print mask "+s.implementation_id);
  const map=new Map(s.printed_code.map(p=>[p.line,p.text]));
  const count=Math.min(max,Math.max(s.writing_lines,lines.length));
  rows=Array.from({length:count},(_,i)=>{const text=map.get(i+1)??"";return {text,write:!text||text.includes("............")};});
 }
 const handwritten=rows.filter(r=>r.write).length;
 if(handwritten>max)throw Error("Handwriting budget exceeded");
 // Source-mapped explicit gaps need room for handwriting, not a short dotted placeholder.
 const table='<table class="code" data-handwritten-lines="'+handwritten+'"><tbody>'+rows.map((r,i)=>{
  const gap=r.write&&r.text.includes("............");
  const content=gap?'<div class="answer-line">'+r.text.split("............").map(part=>'<span class="printed-fragment">'+esc(part)+'</span>').join('<span class="answer-space" aria-label="Write missing code"></span>')+'</div>':esc(r.text);
  return '<tr class="'+(r.write?"handwrite":"provided")+(gap?" answer-gap":"")+'"><td>'+String(i+1).padStart(2,"0")+'</td><td>'+content+'</td></tr>';
 }).join("")+'</tbody></table>';
 return {table,mode,long:(!!plan&&lines.length>=28)||(s.paper_expansion&&rows.length>=20)};
}
function printTrace(a,model,policy){
 const decision=policy.decisions.find(x=>x.assignment_id===a.id);
 if(!decision)throw Error("Missing trace decision "+a.id);
 if(decision.mode==="omit")return "";
 const t=model.trace;
 if(!t||typeof t.input!=="string"||!t.input.trim()||!Array.isArray(t.headers)||t.headers[0]!=="Line"||t.headers.length<2||!Array.isArray(t.execution)||!t.execution.length||t.execution.some(n=>!Number.isInteger(n)||n<1||n>model.code.split("\n").length))throw Error("Invalid trace "+a.id);
 const partial=decision.mode==="prefix";
 if(partial&&(!Number.isInteger(decision.row_count)||decision.row_count<1||decision.row_count>=t.execution.length||!decision.instruction))throw Error("Invalid trace excerpt "+a.id);
 if(!partial&&decision.mode!=="full")throw Error("Unknown trace mode "+a.id);
 const execution=partial?t.execution.slice(0,decision.row_count):t.execution;
 const context=t.promptBefore?String(t.promptBefore).trim()+" "+t.input+".":"Input: "+t.input+".";
 return '<div class="trace-task"><p class="task-instruction trace-instruction"><strong>'+(partial?"Trace part of your code":"Trace your code")+'.</strong> (Model line numbers.) '+esc(context)+(partial?" "+esc(decision.instruction):" Complete the trace table.")+'</p><table class="trace-table"><thead><tr>'+t.headers.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+execution.map(n=>'<tr><td>'+String(n).padStart(2,"0")+'</td>'+t.headers.slice(1).map(()=>'<td></td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function graphSVG(ex,g){
 const P={sequence:{start:[210,25],input:[210,95],calculate:[210,165],output:[210,235],end:[210,305]},selection:{start:[270,25],input:[270,95],decision:[270,170],yes:[135,250],no:[405,250],end:[270,330]},iteration:{start:[200,25],initialise:[200,90],decision:[200,165],input:[200,245],accumulate:[200,315],increment:[200,385],output:[440,385],end:[440,465]}}[ex.template_id];
 const R={"decision:yes":[[160,170],[135,170],[135,228]],"decision:no":[[380,170],[405,170],[405,228]],"yes:end":[[135,272],[135,295],[270,295],[270,308]],"no:end":[[405,272],[405,295],[270,295],[270,308]],"increment:decision":[[200,407],[200,425],[25,425],[25,165],[90,165]],"decision:output":[[310,165],[440,165],[440,363]]};
 const fields={...ex.fixed,...Object.fromEntries(ex.blanks.map(b=>[b.key,"............"]))};
 const N=new Map(g.nodes.map(n=>[n[0],n])),half=id=>N.get(id)[1]==="decision"?35:22;
 const marker="arrow-"+ex.id;
 const edges=g.edges.map(([a,b,label])=>{const [x,y]=P[a],[u,v]=P[b];const pts=R[a+":"+b]??[[x,y+half(a)],[u,v-half(b)]];const p=pts[1];return '<polyline points="'+pts.map(p=>p.join(",")).join(" ")+'" fill="none" stroke="#222" marker-end="url(#'+marker+')"/>'+(label?'<text x="'+(p[0]+5)+'" y="'+(p[1]-5)+'" font-size="12">'+esc(label)+'</text>':"");}).join("");
 const nodes=g.nodes.map(([id,k,t])=>{const [x,y]=P[id],w=k==="terminator"?130:ex.template_id==="iteration"&&id==="output"?160:210;const shape=k==="decision"?'<polygon points="'+x+','+(y-35)+' '+(x+110)+','+y+' '+x+','+(y+35)+' '+(x-110)+','+y+'"/>':k==="input/output"?'<polygon points="'+(x-w/2+12)+','+(y-22)+' '+(x+w/2)+','+(y-22)+' '+(x+w/2-12)+','+(y+22)+' '+(x-w/2)+','+(y+22)+'"/>':'<rect x="'+(x-w/2)+'" y="'+(y-22)+'" width="'+w+'" height="44" rx="'+(k==="terminator"?22:0)+'"/>';const hasBlank=ex.blanks.some(b=>t.includes("{{"+b.key+"}}")),blankOutput=hasBlank&&k==="input/output"&&(id==="yes"||id==="no"||id==="output");return '<g fill="white" stroke="#222">'+shape+'</g><text x="'+x+'" y="'+(y+(hasBlank?(k==="decision"?9:13):4))+'" text-anchor="middle" font-size="13"'+(blankOutput?' textLength="170" lengthAdjust="spacing"':"")+'>'+esc(t.replace(/\{\{(\w+)\}\}/g,(_,k)=>{if(!(k in fields))throw Error("missing field "+k);return fields[k]}))+'</text>';}).join("");
 const dims=ex.template_id==="sequence"?"420 335":ex.template_id==="selection"?"540 360":"560 495";
 return '<svg class="flow" viewBox="0 0 '+dims+'" role="img" aria-label="Complete the flowchart"><defs><marker id="'+marker+'" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z"/></marker></defs>'+edges+nodes+'</svg>';
}
export const paperExpansionValidatedGroups=Object.freeze([[72,73,74,75,76,77],[33,38,41,54,56,64],[82,85,117,118,120,123],[90,92,97,128,162,163],[105,106,142,171,177,207],[39,42,49,52,53,58],[62,66,67,68,78,79],[83,84,86,88,89,119],[121,122,124,125,153,154],[44,93,94,95,98,130],[131,132,133,164,166,167],[100,101,102,104,107,176],[178,209,210,211,212,213],[217,218,219,220,221,222],[223,224,252,253,254,255],[256,257,258,259,260,288],[289,290,291,292,293,294],[226,227,229,230,232,263],[264,265,266,269,297,298],[302,303,333,335,336,338],[235,239,241,242,275,277],[244,248,249,251,286,315],[80,109,110,111,112,113],[114,115,116,145,146,147],[148,149,150,151,152,180],[433,434,435,436,437,438],[439,440,468,469,470,471],[155,156,157,158,159,160],[161,191,192,193,194,195],[442,444,445,448,474,475],[476,477,478,479,498,499],[168,169,170,198,199,200],[201,202,203,204,205,206],[453,454,508,214,215,463],[181,182,183,184,185,186],[187,188,216,296,324,325],[326,327,328,329,330,331],[332,367,472,473,492,493],[494,495,496,497,196,197],[339,340,341,372,374,501],[502,306,310,311,381,91],[96,99,103,126,127,129],[134,135,136,137,138,139],[140,141,165,172,173,174],[175,179,208,233,234,236],[237,240,243,245,246,247],[250,262,271,272,273,278],[279,281,295,299,312,313],[317,334,337,342,343,344],[345,349,352,354,360,361],[362,363,364,365,366,368],[369,370,371,373,376,377],[378,379,432,441,443,447],[449,450,451,452,455,457],[458,459,460,461,462,464],[488,500,503,504,505,506]].map(Object.freeze));
export const paperExpansionChallengeNumbers=Object.freeze(paperExpansionValidatedGroups.flat());
// Candidate groups are not visible in the teacher selector until physical PDF verification.
export const paperExpansionCandidateGroups=Object.freeze([[507,511,375,384,276,348],[456,466,481,274,285,300],[301,304,307,314,318,319],[383,485,143,346,347,350],[351,353,356,357,358,446],[480,484,510,280,282,283],[284,287,309,316,320,321],[322,323,355,359,380,382],[385,386,387,388,389,390],[392,395,465,467,482,483],[486,487,490,509,512,514],["02","03","06","08","09",10],[11,12,13,14,15,17],[18,19,20,21,22,23],[24,25,26,27,391,393],[394,489,491,513,515,396],[397,398,399,400,401,402],[403,404,405,406,407,408],[409,410,411,412,413,414],[415,416,417,418,419,420],[421,422,423,424,425,426],[427,428,429,430,431]].map(Object.freeze));
export async function renderHomework(read,{release=false,selection=null,calendar=null,language="ocr-erl",expansionPilot=false,expansionCandidates=false}={}){
 const db=await loadCodingLab(read);
 const [books,assignments,scaffolds,flows,audits,policy,tracePolicy]=await Promise.all(["booklets","assignments","code_test_scaffolds","flowcharts","reconciliation","print_code_policy","print_trace_policy"].map(x=>read("homework/"+x+".json")));
 // Review-only expansion: use canonical challenge records; never alter the source-mapped booklets.
 if(expansionPilot||expansionCandidates){
  if(release||selection===null)throw Error("Expansion pilot requires a selected teacher review draft");
  for(const n of [...paperExpansionChallengeNumbers,...(expansionCandidates?paperExpansionCandidateGroups.flat():[])]){
   const challenge_id="j277-"+n,implementation_id=challenge_id+"-ocr-erl",id="paper-pilot-"+challenge_id;
   if(assignments.some(a=>a.challenge_id===challenge_id))throw Error("Pilot overlaps a mapped challenge "+challenge_id);
   const c=db.challenges.get(challenge_id),v=db.implementations.get(implementation_id),m=v?.source_fields;
   if(!c||!m||![1,2,3,4].includes(m.level)||!db.manifest.optional_implementations?.python?.by_challenge?.[challenge_id]||!m.tests?.length)throw Error("Pilot challenge requires review "+challenge_id);
   const randomSetup=Number(n)>=396&&Number(n)<=431;
   const test_rows=m.tests.slice(0,3).map(t=>({input:t[0],shown_type:t[2]?null:"N/A",shown_expected:null}));
   if(randomSetup)for(const t of test_rows)randomPaperTestLabel(t.input);
   const code_test_id="paper-pilot-code-"+challenge_id;
   assignments.push({id,challenge_id,implementation_id,code_test_id,flowchart_toolkit:true});
   scaffolds.push({id:code_test_id,implementation_id,paper_expansion:true,random_paper:randomSetup,code_mode:"write",writing_lines:Math.min(policy.maximum_handwritten_lines,Math.max(8,m.code.split("\n").length)),printed_code:[],toolkit_text:[],testing_instruction:randomSetup?randomPaperTestInstruction:"Predict the expected output and identify the test data type where applicable.",test_rows});
   audits.records.push({assignment_id:id,tests:test_rows.map((t,index)=>({slot:index+1,model_test_refs:[{index,input:t.input}]}))});
   tracePolicy.decisions.push({assignment_id:id,mode:"omit"});
  }
 }
 const report=[];
 if(!["ocr-erl","python"].includes(language))throw Error("Unsupported paper language");
 const python=language==="python",languageLabel=python?"Python":"OCR ERL";
 if(python&&(selection===null||release))throw Error("Python paper homework is a selected teacher review preview only");
 if(calendar&&selection===null)throw Error("Calendar homework requires a challenge selection");
 if(selection!==null&&(!Array.isArray(selection)||!selection.length||selection.length>24||new Set(selection).size!==selection.length||selection.some(id=>!assignments.some(a=>a.id===id))))throw Error("Invalid homework selection");
 for(const b of selection===null?books:[{id:"selected",year_group:null,weeks:[]}]){
  const rows=selection===null?assignments.filter(a=>a.booklet_id===b.id).sort((a,b)=>a.week-b.week||a.position-b.position):selection.map(id=>assignments.find(a=>a.id===id));
  if(selection!==null&&!rows.length)continue;
  if(selection===null&&rows.length!==24)throw Error("Expected 24 assignments");
  const variants=python?await loadPythonHomeworkModels(read,db.manifest,rows.map(a=>a.challenge_id)):null;
  const schedule=calendar?scheduleChallenges(rows.map(a=>a.id),calendar):null;
  const dates=new Map((schedule||[]).flatMap(w=>w.assignments.map(id=>[id,w])));
  const total=4+rows.length*2;
  const pages=[],map=[],year=b.year_group;
  function add(kind,body,a,optionalExtension=false){const n=pages.length+1;pages.push('<section class="page" data-kind="'+kind+'" data-page="'+n+'"'+(a?' data-assignment="'+esc(a.id)+'"':"")+'><div class="head"><b>SYNERGY COMPUTING / OCR J277</b><b>'+(selection===null?'YEAR '+year:languageLabel)+(release?"":" · REVIEW DRAFT")+'</b></div><div class="body">'+body+'</div><div class="foot"><span>rhsccs.org / Coding Lab</span>'+(optionalExtension?'<span>Optional extension: see page 3</span>':"")+'<span>'+n+' / '+total+'</span></div></section>');}
  const heading=(a,c,label)=>'<div class="title"><div class="sub">'+(schedule?'Week '+dates.get(a.id).week+' ('+esc(weekLabel(dates.get(a.id)))+') · ':selection===null?'Homework '+a.week+' · ':'')+'Challenge '+String(Number(c.id.slice(5))).padStart(3,"0")+' · '+label+'</div><h2>'+esc(c.title)+'</h2></div>';
  const scoreLabels=["Outstanding","Good","Satisfactory","Needs to Improve","Cause for Concern"];
  const weekCards=schedule?'<table style="grid-column:1/-1;font-size:9pt;line-height:1.1"><thead><tr><th style="width:24%">Teaching week</th><th>Challenges / completion</th></tr></thead><tbody>'+schedule.map(w=>'<tr><td>'+w.week+' · '+esc(weekLabel(w))+'</td><td>'+w.assignments.map(id=>'□ '+esc(db.challenges.get(rows.find(a=>a.id===id).challenge_id).title)).join('<br>')+'</td></tr>').join('')+'</tbody></table>':selection!==null?Array.from({length:Math.ceil(rows.length/4)},(_,i)=>'<div class="front-week"><h3>Challenges '+(i*4+1)+'–'+Math.min(i*4+4,rows.length)+'</h3><ul class="challenge-checklist">'+rows.slice(i*4,(i+1)*4).map(a=>'<li><span class="challenge-check" aria-label="Completion tick box"></span><span>'+esc(db.challenges.get(a.challenge_id).title)+'</span></li>').join('')+'</ul></div>').join(''):b.weeks.filter(w=>rows.some(a=>a.week===w.week)).map(w=>'<div class="front-week"><h3>Week '+w.week+'</h3><p class="week-topic">'+esc(w.title)+'</p><ul class="challenge-checklist">'+rows.filter(a=>a.week===w.week).map(a=>'<li><span class="challenge-check" aria-label="Completion tick box"></span><span>'+esc(db.challenges.get(a.challenge_id).title)+'</span></li>').join("")+'</ul><p class="week-due"><strong>Due:</strong> ______________</p><div class="week-score"><strong>Homework score:</strong>'+scoreLabels.map((label,i)=>'<span class="score-option" aria-label="'+esc(label)+'">'+(i+1)+'</span>').join("")+'</div></div>').join("");
  add("cover",'<div class="front-title"><h1>Coding Lab</h1><h2>'+(selection===null?'Year '+year+' | Six-week homework':(schedule?esc(periods[calendar.period][0])+' '+academicYear+' | Core homework':languageLabel+' | Selected coding homework'))+'</h2>'+(release?"":'<p class="small"><strong>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</strong></p>')+'</div><div class="front-details"><span>Name:</span><span>Class:</span><span>Teacher:</span></div><div class="front-routine"><p><strong>Weekly routine:</strong> Design → Code → Test → Trace → OneNote</p><p>Draw a flowchart, write in '+languageLabel+', predict test outputs and complete the trace where provided. Use the matching Coding Lab challenge online and record your work in OneNote.</p></div><h2 class="front-schedule-title">Homework schedule</h2><div class="front-schedule">'+weekCards+'</div><div class="score-key"><strong>Homework score key:</strong> '+scoreLabels.map((label,i)=>(i+1)+' – '+esc(label)).join(' · ')+'</div>');
  const syntaxExamples=python?pythonSyntax:[
   ["Input, output and casting",'name = input("Name")\nage = int(input("Age"))\nprice = real(input("Price"))\nprint("Age: " + str(age))',"Input is text (string). int converts to a whole number; real to a decimal; str to text."],
   ["Variables and arithmetic",'length = 4\nwidth = 3\narea = length * width',"Use = to assign a value."],
   ["Selection",'if temperature > 20 then\n    print("Warm")\nelse\n    print("Cool")\nendif',"Use == for equality, != for not equal."],
   ["Count-controlled loop",'for i = 1 to 3\n    print(i)\nnext i',"Use for when the number of repetitions is known."],
   ["Condition-controlled loop",'ready = false\nwhile ready == false\n    ready = input("Ready?") == "Y"\nendwhile',"The condition is checked before each repetition."],
   ["Repeat until valid",'do\n    age = int(input("Age"))\nuntil age >= 0',"The loop body runs at least once."],
   ["Arrays",'array values[3]\nvalues[0] = 9\nprint(values[0])',"The first element has index 0."],
   ["Functions",'function double(number)\n    return number * 2\nendfunction\nresult = double(3)',"A function returns a value."],
   ["Procedures",'procedure greet(name)\n    print(name)\nendprocedure\ngreet("Sam")',"A procedure carries out a task."],
   ["Useful operators",'+  -  *  /  ^\n==  !=  <  >  <=  >=\nAND  OR  NOT\n7 MOD 2 gives 1\n7 DIV 2 gives 3',"Calculate, compare or combine conditions. MOD: remainder. DIV: whole-number division."]
  ];
  add("syntax",'<h2>'+languageLabel+' quick reference</h2><p>Use these patterns to help write your own code. Indent statements inside selections, loops and subprograms.</p><div class="reference-grid">'+syntaxExamples.map(([title,code,note])=>'<div class="reference-item"><h3>'+esc(title)+'</h3><pre>'+esc(code)+'</pre><p>'+esc(note)+'</p></div>').join("")+'</div>');
  add("testing-reference",'<h2>Testing and trace tables</h2><h3>Choose test data</h3><p>Normal = typical valid data. Boundary = at or next to a limit. Invalid = should be rejected. Use N/A when a type does not apply.</p><p class="small">Example: a program accepts whole numbers from 1 to 10 inclusive.</p><table class="reference-trace"><thead><tr><th>Test data</th><th>Test data type</th><th>Expected result</th></tr></thead><tbody><tr><td>5</td><td>Normal</td><td>Accepted</td></tr><tr><td>1</td><td>Boundary</td><td>Accepted</td></tr><tr><td>10</td><td>Boundary</td><td>Accepted</td></tr><tr><td>15</td><td>Invalid</td><td>Rejected</td></tr></tbody></table><h3>Trace a program</h3><p>Follow the executed line numbers. Record a variable when its value changes and record output when it is displayed. Leave other cells blank.</p><div class="reference-example"><pre class="reference-code">'+(python?'01  total = 2\n02  for i in range(1, 3):\n03      total = total + i\n04  print(total)':'01  total = 2\n02  for i = 1 to 2\n03      total = total + i\n04  next i\n05  print(total)')+'</pre></div><table class="reference-trace"><thead><tr><th>Line</th><th>total</th><th>i</th><th>Output</th></tr></thead><tbody><tr><td>01</td><td>2</td><td></td><td></td></tr><tr><td>02</td><td></td><td>1</td><td></td></tr><tr><td>03</td><td>3</td><td></td><td></td></tr><tr><td>02</td><td></td><td>2</td><td></td></tr><tr><td>03</td><td>5</td><td></td><td></td></tr><tr><td>'+(python?"04":"05")+'</td><td></td><td></td><td>5</td></tr></tbody></table><h3>Go further</h3><p>Optional: try another Coding Lab challenge online and record your work in OneNote. Complete longer trace tables online when the printed challenge does not include the whole trace.</p>');
  for(const a of rows){
   const c=db.challenges.get(a.challenge_id),v=db.implementations.get(a.implementation_id),s=scaffolds.find(x=>x.id===a.code_test_id),audit=audits.records.find(x=>x.assignment_id===a.id);
   if(!c||!v||v.challenge_id!==c.id||!s||!audit)throw Error("Broken assignment "+a.id);
   const model=v.source_fields;
   for(const t of audit.tests)for(const ref of t.model_test_refs??[])if(model.tests[ref.index]?.[0]!==ref.input)throw Error("Stale test "+a.id);
   const flow=a.flowchart_id?flows.exercises.find(x=>x.id===a.flowchart_id):null;
   if(a.flowchart_id&&!flow)throw Error("Missing graph");
   const d=pages.length+1;if(d%2)throw Error("Incorrect facing page");
   const toolkit='<h3>Flowchart toolkit</h3><p>Start/End — terminator</p><p>Input/output — parallelogram</p><p>Process — rectangle</p><p>Decision — diamond</p>';
   const prompts=[["Inputs",2],["Processes / checks",3],["Outputs",2]].map(([label,count])=>'<div class="ipo-group"><p><strong>'+label+'</strong></p>'+Array.from({length:count},()=>'<div class="ipo-line"></div>').join("")+'</div>').join("");
   add("design",heading(a,c,"Design")+'<h3>Scenario and requirements</h3><p>'+esc(c.story)+'</p><ul class="req">'+model.req.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><div class="cols design"><aside class="side">'+(a.flowchart_toolkit?toolkit:"<h3>Planning checklist</h3>")+prompts+challengeSupport(v,c,python,a.id.startsWith("paper-pilot-")&&[19,20,21,22,23,24,25,26,27,394,515].includes(Number(c.id.slice(5))))+'</aside><div class="plan"><h3>'+(flow?"Complete your flowchart":"Draw your flowchart")+'</h3>'+(flow?graphSVG(flow,flows.templates[flow.template_id]):'<p>Draw a flowchart to solve the problem.</p><div class="space"></div>')+'</div></div>',a);
   const variant=python?variants.get(c.id):null;
   const print=python?pythonPrintCode(variant,s,policy,esc):printCode(s,model,policy);
   const tool=python?(variant.hints?.length?'<aside class="tool-top"><h3>Python guidance</h3><p>'+esc(variant.hints[0])+'</p></aside>':""):topToolkit(s,c.id);
   const tests='<p class="task-instruction"><strong>Testing.</strong> '+esc(s.testing_instruction)+'</p><table class="tests"><thead><tr><th>Test data</th><th>Test data type</th><th>Expected output</th></tr></thead><tbody>'+s.test_rows.map((t,i)=>{const review=audit.tests.find(x=>x.slot===i+1)?.classification_review;const shownType=t.shown_type==null?t.shown_type:review?.status==="reviewed"?review.homework_type:t.shown_type;return '<tr><td>'+esc(s.random_paper?randomPaperTestLabel(t.input):t.input)+'</td><td>'+esc(shownType)+'</td><td>'+esc(t.shown_expected)+'</td></tr>';}).join("")+'</tbody></table>';
   add("code",heading(a,c,"Code & Test")+'<div class="code-page'+(print.long?' code-long':'')+'">'+tool+'<p class="task-instruction"><strong>Write your code.</strong> '+(print.mode==="prefix"?"Complete the missing "+languageLabel+" lines shown, then finish the program online.":print.mode==="complete_lines"?"Complete the missing lines of "+languageLabel+". Use the printed code to help you. Indent clearly.":print.mode==="complete_code"?"Complete the missing code.":"Write your own "+languageLabel+" solution. Indent code clearly.")+'</p>'+print.table+'</div>'+tests+(python?pythonTrace(a,model,tracePolicy,esc,print.mode==="prefix"||print.long):printTrace(a,model,tracePolicy)),a,s.optional_extension||print.mode==="prefix");
   map.push({assignment:a.id,design:d,code:d+1});
  }
  add("back",cheatSheet(python));if(pages.length!==total)throw Error("Page count");
  const file=(selection===null?"year-"+year:"j277-"+language+"-selected")+"-coding-homework"+(release?"":"-review")+".html";
  const html='<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>'+(selection===null?'Year '+year:'J277 '+languageLabel)+' Coding Lab'+(release?" homework":" review")+'</title><style>'+CSS+PRINT_CODE_CSS+COMPACT_WORKBOOK_CSS+FRONT_MATTER_CSS+CHALLENGE_SUPPORT_CSS+CHEAT_SHEET_CSS+COMPACT_DESIGN_EXCEPTIONS_CSS+'</style></head><body>'+pages.join("\n")+'</body></html>';
  report.push({year,file,pages:total,assignments:map,review_only:!release,html});
 }
 return report;
}

// Reuse the established paper layout in isolated course-specific review renderers.
export const paperWorkbookBaseCSS=CSS+PRINT_CODE_CSS+COMPACT_WORKBOOK_CSS+FRONT_MATTER_CSS;
