// Language-specific paper content. Original ERL masks and trace numbering are not reused.
export async function loadPythonHomeworkModels(read,manifest,ids){
 const mapping=manifest.optional_implementations?.python?.by_challenge||{};
 const paths=[...new Set(ids.map(id=>mapping[id]))];
 if(paths.some(p=>!p))throw Error("Missing Python challenge mapping");
 const models=new Map((await Promise.all(paths.map(read))).flat().map(v=>[v.challenge_id,v]));
 for(const id of ids){const v=models.get(id);if(v?.language_id!=="python"||!v.code?.trim())throw Error("Missing Python implementation "+id);}
 return models;
}
export const pythonSyntax=[
 ["Input and output",'name = input("Name")\nprint(name)',"Input returns text."],
 ["Variables and arithmetic",'length = 4\nwidth = 3\narea = length * width',"Use = to assign a value."],
 ["Selection",'if temperature > 20:\n    print("Warm")\nelse:\n    print("Cool")',"Use == for equality; indent each branch."],
 ["Count-controlled loop",'for i in range(1, 4):\n    print(i)',"The stop value is excluded."],
 ["Condition-controlled loop",'ready = False\nwhile not ready:\n    ready = input("Ready?") == "Y"',"The condition is checked first."],
 ["Repeat until valid",'age = int(input("Age"))\nwhile age < 0:\n    age = int(input("Age"))',"Read again while the value is invalid."],
 ["Lists",'values = [0, 0, 0]\nvalues[0] = 9\nprint(values[0])',"The first element has index 0."],
 ["Functions",'def double(number):\n    return number * 2\nresult = double(3)',"A function returns a value."],
 ["Procedures",'def greet(name):\n    print(name)\ngreet("Sam")',"Use def without a return value for a procedure."],
 ["Useful operators",'a % 2\na // 2\nx >= 0 and x <= 10'," % is remainder; // is floor division."]
];
export const pythonCheatColumns=[
 [
 ["Types and casting",'count = 7\nprice = 2.5\nready = True\nname = "Sam"\nage = int(input("Age"))',"int, float, str and bool."],
 ["Operators",'7 // 3  # 2\n7 % 3   # 1\n2 ** 3  # 8\n== != < <= > >=\nready and valid\nready or finished\nnot ready',"Use == to compare."],
 ["Selection",'if score >= 80:\n    print("Gold")\nelif score >= 50:\n    print("Silver")\nelse:\n    print("Bronze")',"Use a colon and indent."],
 ["Count-controlled loop",'for i in range(1, 6):\n    print(i)\nfor i in range(10, 1, -2):\n    print(i)',"Stop value is excluded."],
 ["Condition-controlled loop",'n = 0\nwhile n < 3:\n    n += 1',"Update the loop condition."]
 ],[
 ["Strings",'word = "Coding"\nlen(word)  # 6\nword[1:4]  # "odi"\nword.upper()\nword.lower()\nord("B")  # 66\nchr(66)  # "B"',"Index starts at 0."],
 ["Lists",'marks = [4, 7, 9]\nmarks[0] = 8\ngrid = [[0, 0], [0, 0]]\ngrid[1][1] = 6',"Nested lists can represent tables."],
 ["Subprograms",'def show(score):\n    print(score)\ndef triple(n):\n    return n * 3\nanswer = triple(4)',"Parameters pass data in."],
 ["Files",'with open("notes.txt", "w") as f:\n    f.write("Hello\\n")\nwith open("notes.txt") as f:\n    for line in f:\n        print(line.rstrip())',"with closes the file automatically."],
 ["Random numbers",'import random\ndice = random.randint(1, 6)',"Both bounds are included."],
 ["Exam reminders","","Indent clearly. Initialise counters. Check bounds."]
 ]];
export function pythonPrintCode(v,s,policy,esc){
 const lines=v.code.replace(/\r/g,"").trimEnd().split("\n"),max=policy.maximum_handwritten_lines;
 // Short solutions: write independently. Longer: use a bounded partial-code exercise.
 // Do not copy ERL line masks or show the complete solution.
 let rows,mode;
 if(lines.length<=max){
  rows=Array.from({length:Math.min(max,Math.max(s.writing_lines||8,lines.length))},()=>({text:"",write:true}));mode="write";
 }else{
  const limit=Math.min(lines.length,22),part=lines.slice(0,limit);
  const candidates=part.map((l,i)=>l.trim()&&!l.trim().startsWith("#")?i:-1).filter(i=>i>=0);
  const missing=new Set(candidates.filter((_,i)=>i%2===1).slice(0,max));
  if(!missing.size)throw Error("No Python scaffold blanks "+v.challenge_id);
  rows=part.map((text,i)=>({text:missing.has(i)?"":text,write:missing.has(i)}));mode=lines.length>limit?"prefix":"complete_lines";
 }
 const handwritten=rows.filter(r=>r.write).length;
 const table='<table class="code" data-handwritten-lines="'+handwritten+'"><tbody>'+rows.map((r,i)=>'<tr class="'+(r.write?"handwrite":"provided")+'"><td>'+String(i+1).padStart(2,"0")+'</td><td>'+esc(r.text)+'</td></tr>').join("")+'</tbody></table>';
 return {table,mode,long:rows.length>=20};
}
export function pythonTrace(a,model,policy,esc,partialCode=false){
 const decision=policy.decisions.find(x=>x.assignment_id===a.id);
 if(!decision||decision.mode==="omit"||partialCode||!model.trace?.input)return "";
 // Python overlays do not store executed trace line numbers. Trace the learner's
 // own solution, rather than guessing a correspondence with ERL model lines.
 const count=Math.min(6,Math.max(3,decision.mode==="prefix"?decision.row_count:6));
 return '<div class="trace-task"><p class="task-instruction trace-instruction"><strong>Trace your Python code.</strong> '+esc("Input: "+model.trace.input+".")+' Record the first '+count+' executed steps using your own line numbers; leave unused rows blank.</p><table class="trace-table"><thead><tr><th>Line</th><th>Variable changes</th><th>Output</th></tr></thead><tbody>'+Array.from({length:count},()=>'<tr><td></td><td></td><td></td></tr>').join("")+'</tbody></table></div>';
}
