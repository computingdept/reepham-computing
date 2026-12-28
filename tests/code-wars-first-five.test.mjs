// Code Wars first five battle stages. Regression checks; no student data.
// Run from repository root: node --test tests/code-wars-first-five.test.mjs
// Exercise the exact live marker as well as the interpreter. Additional tests
// are client-side, not secret. All three iteration types are now permitted.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../demos/code-wars/index.html');
const start = html.indexOf('function execute('), end = html.indexOf('const $=id', start);
const bankStart = html.indexOf('const ch=') + 9, bankEnd = html.indexOf(';\n',bankStart);
assert.ok(start >= 0 && end > start && bankStart >= 9 && bankEnd > bankStart, 'Interpreter or bank extraction changed');
const {execute,markChallenge} = new Function(html.slice(start,end) + '\nreturn {execute,markChallenge};')();
const bank = JSON.parse(html.slice(bankStart,bankEnd));
const models = ['001-018','019-038'].flatMap(part=>JSON.parse(read('../data/database/coding_lab/implementations/'+part+'.json')));
const fixtures = [
  {
    "id": "j277-28",
    "extra": [
      [
        [
          "2"
        ],
        "4"
      ],
      [
        [
          "3"
        ],
        "6"
      ],
      [
        [
          "12"
        ],
        "24"
      ],
      [
        [
          "100"
        ],
        "200"
      ]
    ],
    "valid": [
      [
        "direct calculation",
        "print(int(input(\"Pens\")) * 2)"
      ],
      [
        "addition",
        "pens = int(input(\"Number\"))\nprint(pens + pens)"
      ],
      [
        "different names and formatting",
        "NUMBER = int ( input (\"Pens\") )\nprint ( NUMBER*2 )"
      ],
      [
        "function",
        "function price(n)\nreturn n*2\nendfunction\nprint(price(int(input(\"Pens\"))))"
      ]
    ],
    "wrong": [
      [
        "wrong price",
        "n=int(input(\"Pens\"))\nprint(n*3)"
      ],
      [
        "constant output",
        "n=int(input(\"Pens\"))\nprint(8)"
      ],
      [
        "missing input",
        "print(0)"
      ],
      [
        "extra output",
        "n=int(input(\"Pens\"))\nprint(n*2)\nprint(\"Done\")"
      ],
      [
        "public cases hard-coded",
        "n=int(input(\"Pens\"))\nif n==0 then\nprint(0)\nelseif n==1 then\nprint(2)\nelse\nprint(8)\nendif"
      ]
    ]
  },
  {
    "id": "j277-31",
    "extra": [
      [
        [
          "0"
        ],
        "Too short"
      ],
      [
        [
          "118"
        ],
        "Too short"
      ],
      [
        [
          "122"
        ],
        "Allowed"
      ],
      [
        [
          "200"
        ],
        "Allowed"
      ]
    ],
    "valid": [
      [
        "reversed condition",
        "h=int(input(\"Height\"))\nif h < 120 then\nprint(\"Too short\")\nelse\nprint(\"Allowed\")\nendif"
      ],
      [
        "Boolean flag",
        "h=int(input(\"Height\"))\nallowed = h >= 120\nif allowed == true then\nprint(\"Allowed\")\nelse\nprint(\"Too short\")\nendif"
      ],
      [
        "default and override",
        "h=int(input(\"Height\"))\nmessage=\"Too short\"\nif h>=120 then\nmessage=\"Allowed\"\nendif\nprint(message)"
      ],
      [
        "two selections",
        "h=int(input(\"Height\"))\nif h<120 then\nprint(\"Too short\")\nendif\nif h>=120 then\nprint(\"Allowed\")\nendif"
      ]
    ],
    "wrong": [
      [
        "off by one",
        "h=int(input(\"Height\"))\nif h>120 then\nprint(\"Allowed\")\nelse\nprint(\"Too short\")\nendif"
      ],
      [
        "no else",
        "h=int(input(\"Height\"))\nif h>=120 then\nprint(\"Allowed\")\nendif"
      ],
      [
        "always allowed",
        "h=int(input(\"Height\"))\nprint(\"Allowed\")"
      ],
      [
        "reversed outputs",
        "h=int(input(\"Height\"))\nif h>=120 then\nprint(\"Too short\")\nelse\nprint(\"Allowed\")\nendif"
      ]
    ]
  },
  {
    "id": "j277-34",
    "extra": [
      [
        [
          "1",
          "0",
          "2",
          "0",
          "3"
        ],
        "6"
      ],
      [
        [
          "9",
          "1",
          "0",
          "4",
          "2"
        ],
        "16"
      ],
      [
        [
          "0",
          "0",
          "0",
          "0",
          "7"
        ],
        "7"
      ],
      [
        [
          "100",
          "0",
          "0",
          "0",
          "0"
        ],
        "100"
      ]
    ],
    "valid": [
      [
        "zero-based FOR",
        "sum=0\nfor day=0 to 4\nsum=sum+int(input(\"Goals\"))\nnext day\nprint(sum)"
      ],
      [
        "countdown FOR",
        "sum=0\nfor day=5 to 1 step -1\nsum=sum+int(input(\"Goals\"))\nnext day\nprint(sum)"
      ],
      [
        "WHILE (output equivalent)",
        "sum=0\nday=0\nwhile day<5\nsum=sum+int(input(\"Goals\"))\nday=day+1\nendwhile\nprint(sum)"
      ],
      [
        "Boolean WHILE (output equivalent)",
        "done=false\nday=0\nsum=0\nwhile done==false\nsum=sum+int(input(\"Goals\"))\nday=day+1\nif day==5 then\ndone=true\nendif\nendwhile\nprint(sum)"
      ],
      [
        "DO UNTIL (output equivalent)",
        "day=0\nsum=0\ndo\nsum=sum+int(input(\"Goals\"))\nday=day+1\nuntil day==5\nprint(sum)"
      ]
    ],
    "wrong": [
      [
        "four inputs",
        "sum=0\nfor i=1 to 4\nsum=sum+int(input(\"Goals\"))\nnext i\nprint(sum)"
      ],
      [
        "six inputs",
        "sum=0\nfor i=1 to 6\nsum=sum+int(input(\"Goals\"))\nnext i\nprint(sum)"
      ],
      [
        "overwrites total",
        "sum=0\nfor i=1 to 5\nsum=int(input(\"Goals\"))\nnext i\nprint(sum)"
      ],
      [
        "prints every iteration",
        "sum=0\nfor i=1 to 5\nsum=sum+int(input(\"Goals\"))\nprint(sum)\nnext i"
      ],
      [
        "infinite loop",
        "while true\nendwhile"
      ]
    ]
  },
  {
    "id": "j277-37",
    "extra": [],
    "valid": [
      [
        "array initializer FOR",
        "array values=[8,3,6,1,9]\nfor i=0 to values.length-1\nprint(values[i])\nnext i"
      ],
      [
        "array initializer WHILE",
        "array values=[8,3,6,1,9]\ni=0\nwhile i<values.length\nprint(values[i])\ni=i+1\nendwhile"
      ],
      [
        "array initializer DO",
        "array values=[8,3,6,1,9]\ni=0\ndo\nprint(values[i])\ni=i+1\nuntil i==values.length"
      ]
    ],
    "wrong": [
      [
        "reversed order",
        "array a=[8,3,6,1,9]\nfor i=4 to 0 step -1\nprint(a[i])\nnext i"
      ],
      [
        "missing last",
        "array a=[8,3,6,1,9]\nfor i=0 to 3\nprint(a[i])\nnext i"
      ],
      [
        "wrong value",
        "array a=[8,3,6,1,8]\nfor i=0 to 4\nprint(a[i])\nnext i"
      ],
      [
        "out of bounds",
        "array a=[8,3,6,1,9]\nfor i=0 to 5\nprint(a[i])\nnext i"
      ]
    ]
  },
  {
    "id": "j277-01",
    "extra": [
      [
        [
          "L00ABC"
        ],
        "Valid"
      ],
      [
        [
          "L0A1BC"
        ],
        "Valid"
      ],
      [
        [
          "l12ABC"
        ],
        "Invalid"
      ],
      [
        [
          "L0ABCD"
        ],
        "Invalid"
      ],
      [
        [
          "L12345"
        ],
        "Valid"
      ],
      [
        [
          "L12AB"
        ],
        "Invalid"
      ],
      [
        [
          "L12ABCD"
        ],
        "Invalid"
      ],
      [
        [
          ""
        ],
        "Invalid"
      ],
      [
        [
          "L1A2B3"
        ],
        "Valid"
      ],
      [
        [
          "L-1A2B"
        ],
        "Valid"
      ],
      [
        [
          "L12 AB"
        ],
        "Valid"
      ]
    ],
    "valid": [
      [
        "ASCII digit checks",
        "code=input(\"Code\")\ndigits=0\nif code.length==6 then\nfor i=0 to 5\nch=ASC(code.substring(i,1))\nif ch>=48 AND ch<=57 then\ndigits=digits+1\nendif\nnext i\nendif\nif code.length==6 AND code.left(1)==\"L\" AND digits>=2 then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif"
      ],
      [
        "character comparisons",
        "code=input(\"Code\")\ndigits=0\nfor i=0 to code.length-1\nch=code.substring(i,1)\nif ch>=\"0\" AND ch<=\"9\" then\ndigits=digits+1\nendif\nnext i\nif code.length==6 AND code.left(1)==\"L\" AND digits>=2 then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif"
      ],
      [
        "function with early return",
        "function valid(s)\nif s.length!=6 then\nreturn false\nendif\nif s.left(1)!=\"L\" then\nreturn false\nendif\nn=0\nfor i=1 to 5\nch=s.substring(i,1)\nif ch>=\"0\" AND ch<=\"9\" then\nn=n+1\nendif\nnext i\nreturn n>=2\nendfunction\nif valid(input(\"Code\")) then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif"
      ]
    ],
    "wrong": [
      [
        "no length check",
        "s=input(\"Code\")\nif s.left(1)==\"L\" then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif"
      ],
      [
        "always invalid",
        "s=input(\"Code\")\nprint(\"Invalid\")"
      ],
      [
        "exactly two digits",
        "s=input(\"Code\")\nn=0\nfor i=0 to s.length-1\nc=s.substring(i,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\nnext i\nif s.length==6 AND s.left(1)==\"L\" AND n==2 then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif"
      ],
      [
        "no prefix check",
        "s=input(\"Code\")\nn=0\nfor i=0 to s.length-1\nc=s.substring(i,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\nnext i\nif s.length==6 AND n>=2 then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif"
      ]
    ]
  }
];
const gaps = [
  {
    "id": "j277-28",
    "name": "Public-only hard-coded result should fail live marking",
    "code": "n=int(input(\"Pens\"))\nif n==0 then\nprint(0)\nelseif n==1 then\nprint(2)\nelse\nprint(8)\nendif",
    "kind": "liveReject"
  },
  {
    "id": "j277-34",
    "name": "Five separate inputs without iteration should fail live marking",
    "code": "a=int(input(\"Goals\"))\nb=int(input(\"Goals\"))\nc=int(input(\"Goals\"))\nd=int(input(\"Goals\"))\ne=int(input(\"Goals\"))\nprint(a+b+c+d+e)",
    "kind": "liveReject"
  },
  {
    "id": "j277-37",
    "name": "Literal output without required array or loop should fail live marking",
    "code": "print(8)\nprint(3)\nprint(6)\nprint(1)\nprint(9)",
    "kind": "liveReject"
  },
  {
    "id": "j277-01",
    "name": "Single string input containing a comma must stay one input",
    "code": "code=input(\"Code\")\ndigits=0\nfor i=0 to code.length-1\nch=code.substring(i,1)\nif ch>=\"0\" AND ch<=\"9\" then\ndigits=digits+1\nendif\nnext i\nif code.length==6 AND code.left(1)==\"L\" AND digits>=2 then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif",
    "kind": "input",
    "raw": "L1,2XX",
    "expected": "Valid"
  }
];
function evaluate(execute,bank,models,fixtures,gaps){
 const report={stages:[],checks:[],gaps:[]};
 const inputs=raw=>raw.slice();
 const passes=(code,i,w)=>{try{return execute(code,i).trim()===w.trim()}catch{return false}};
 for(const f of fixtures){const c=bank.find(c=>c[0]===f.id),model=models.find(x=>x.challenge_id===f.id)?.source_fields.code;if(!c||!model)throw Error("Missing source "+f.id);const pub=c[4].map(([raw,w])=>[inputs(raw),w]),all=[...pub,...f.extra];const checks=[];
 for(const [name,code] of [["canonical model",model],...f.valid])for(const [i,w] of all){let actual;try{actual=execute(code,i)}catch(e){actual="ERROR: "+e.message}checks.push({name:name+" · "+JSON.stringify(i),pass:actual.trim()===w.trim(),actual,expected:w});}
 for(const [name,code] of f.wrong)checks.push({name:"reject "+name,pass:!all.every(([i,w])=>passes(code,i,w))});
 report.stages.push({id:f.id,passed:checks.filter(c=>c.pass).length,total:checks.length,public:pub.length,extra:f.extra.length,validPrograms:f.valid.length+1,wrongPrograms:f.wrong.length});report.checks.push(...checks.map(x=>({...x,id:f.id})));
 }
 for(const g of gaps){let c=bank.find(c=>c[0]===g.id);let pass=g.kind==="liveReject"?!markChallenge(g.code,c).passed:markChallenge(g.code,c).additional.some(r=>r.input.length===1&&r.input[0]===g.raw&&r.expected===g.expected&&r.passed);report.gaps.push({id:g.id,name:g.name,pass});}
 return report;
}
const report = evaluate(execute,bank,models,fixtures,gaps);
for (const stage of report.stages) {
  test(stage.id+' '+stage.passed+'/'+stage.total,async t=>{
    for(const c of report.checks.filter(c=>c.id===stage.id)) await t.test(c.name,()=>assert.ok(c.pass, 'Expected '+c.expected+'; got '+c.actual));
  });
}
// Former defects are mandatory regressions.
for(const g of report.gaps) test(g.id+' '+g.name,()=>assert.ok(g.pass,g.name));
for(const f of fixtures){
 const c=bank.find(c=>c[0]===f.id);
 const model=models.find(x=>x.challenge_id===f.id).source_fields.code;
 for(const [name,code] of [['canonical model',model],...f.valid])
   test(f.id+' live accepts '+name,()=>{const r=markChallenge(code,c);assert.ok(r.passed,JSON.stringify(r))});
 for(const [name,code] of f.wrong)
   test(f.id+' live rejects '+name,()=>assert.equal(markChallenge(code,c).passed,false));
}
test('array declared but never read in loop',()=>assert.equal(markChallenge('array a=[8,3,6,1,9]\nprint(8)\nprint(3)\nprint(6)\nprint(1)\nprint(9)',bank[3]).passed,false));
test('unused loop does not satisfy football input requirement',()=>assert.equal(markChallenge('for i=1 to 5\n x=i\nnext i\na=int(input("Goals"))\nb=int(input("Goals"))\nc=int(input("Goals"))\nd=int(input("Goals"))\ne=int(input("Goals"))\nprint(a+b+c+d+e)',bank[2]).passed,false));

