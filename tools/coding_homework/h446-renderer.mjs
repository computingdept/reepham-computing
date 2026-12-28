// Isolated H446 teacher review pilot; canonical source bank remains read-only.
import {paperWorkbookBaseCSS as baseCSS} from "./renderer.mjs";
import {academicYear,periods,scheduleChallenges,weekLabel} from "./calendar.mjs";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const pilotIds=Object.freeze(["001","002","003","004","005","006"].map(n=>"h446-pilot-"+n));
const focus={
 "001":{task:"Write the loop and output for the running total.",plan:"Plan the variables, loop boundaries and accumulator updates.",lines:8},
 "002":{task:"Write the linear search, including the first-match condition and absent-value result. Assume the array ids and target are available.",plan:"Plan the array traversal, stopping condition and result.",lines:14},
 "003":{task:"Write the recursive Factorial function, including its base case and recursive case. Complete input validation and the caller online.",plan:"Show the sequence of calls and returns for Factorial(3). Explain why recursion terminates.",lines:8},
 "004":{task:"Write Enqueue, including the full-queue check, insertion, wraparound and count update. Assume jobs, front, rear and count exist. Implement Dequeue and the complete test sequence online.",plan:"Draw the queue slots and show front, rear and count after insertion and removal.",lines:12},
 "005":{task:"Write TakeDamage, assuming the private health field exists. Ignore negative damage and preserve non-negative health. Implement the constructor, getter and two-object test online.",plan:"Draw a class diagram and show how two Player objects retain independent state.",lines:10},
 "006":{task:"Write Spend, assuming the private balance field exists. Reject invalid requests without changing state. Complete the constructor, getter and test program online.",plan:"Draw a class diagram and plan the valid/invalid spending decisions.",lines:10}
};
Object.assign(focus,{
  "007": {
    "task": "Write the derived ExpressDelivery class and its overridden or redefined Charge method. Assume Delivery already exists. Complete the mixed collection and display online.",
    "plan": "Draw the inheritance relationship and explain why the same method call can return different charges.",
    "lines": 10
  },
  "008": {
    "task": "Write Borrow and ReturnBook for the Book class, assuming its private on-loan field exists. Complete the Library collection and ID checks online.",
    "plan": "Draw Book and Library classes, their relationship, and the two possible loan states.",
    "lines": 14
  },
  "009": {
    "task": "Write the selection that rejects an invalid age and classifies a valid age. Assume age and a Boolean valid flag have been obtained; complete input validation online.",
    "plan": "Plan valid, invalid and boundary conditions, including age 16.",
    "lines": 12
  },
  "010": {
    "task": "Write DoubleValue and AddBonus using the appropriate value/reference parameter syntax. Complete the caller online.",
    "plan": "Show how the caller's score changes or remains unchanged after each call.",
    "lines": 12
  },
  "011": {
    "task": "Write the binary search loop, assuming the sorted array, target, low and high are initialised. Include the not-found outcome.",
    "plan": "Trace low, high and middle for a successful and unsuccessful search.",
    "lines": 14
  },
  "012": {
    "task": "Write Push and Pop, assuming the array and top already exist. Implement Peek and the test harness online.",
    "plan": "Draw the stack and show how top changes for pushes and pops.",
    "lines": 14
  },
  "013": {
    "task": "Write the Counter constructor, Increment and GetCount. Assume the private count field exists.",
    "plan": "Draw the class and distinguish the states of two independent instances.",
    "lines": 12
  },
  "014": {
    "task": "Write Reserve and Cancel, assuming the private reserved field exists. Implement IsReserved and tests online.",
    "plan": "Draw the possible seat states and transitions, including rejected operations.",
    "lines": 14
  },
  "015": {
    "task": "Write the Pupil subclass constructor and GetYearGroup. Assume Member and its constructor are implemented. Complete the demonstration online.",
    "plan": "Draw the inheritance diagram and identify inherited and new members.",
    "lines": 14
  },
  "016": {
    "task": "Write TotalArea using the shared Area method. Assume the Shape hierarchy and array have been created.",
    "plan": "Draw the class hierarchy and explain polymorphic dispatch in the mixed collection.",
    "lines": 10
  },
  "017": {
    "task": "Write the inner bubble-sort pass, assuming the array, unsorted upper bound and swapped flag exist. Complete the outer loop and early termination online.",
    "plan": "Trace one complete pass and identify when a swap is necessary.",
    "lines": 12
  },
  "018": {
    "task": "Write the insertion step for index i, assuming the array exists. Complete the outer loop and test program online.",
    "plan": "Trace moving larger items and inserting the saved key.",
    "lines": 10
  },
  "019": {
    "task": "Write the merge loop that compares the next available elements of two sorted ranges. Assume temporary storage and indices are initialised. Complete remaining elements, copying and recursive calls online.",
    "plan": "Draw the recursive split and merge of a small array.",
    "lines": 14
  },
  "020": {
    "task": "Write the partition loop using the final element as pivot. Assume pivot and indices have been initialised. Complete the final pivot placement and recursive calls online.",
    "plan": "Trace the partition of a small array, showing the pivot and boundary.",
    "lines": 12
  },
  "021": {
    "task": "Write AddFirst and RemoveFirst, assuming Node and head already exist. Complete Values and tests online.",
    "plan": "Draw before-and-after links for insertion and removal, including an empty list.",
    "lines": 14
  },
  "022": {
    "task": "Write Contains, assuming root and the Node fields exist. Complete insertion and tests online.",
    "plan": "Draw a small binary search tree and trace a successful and unsuccessful search.",
    "lines": 14
  },
  "023": {
    "task": "Write the breadth-first traversal loop, assuming the root has been enqueued and output storage exists. Complete initialisation and return formatting online.",
    "plan": "Draw a tree and trace queue contents and visiting order.",
    "lines": 14
  },
  "024": {
    "task": "Write the recursive Visit method with its base case, assuming the output collection exists. Complete PostOrder and tests online.",
    "plan": "Draw a tree and label its post-order visiting sequence.",
    "lines": 10
  },
  "025": {
    "task": "Write the relaxation step for one neighbour, assuming the current vertex and known distance are available. Complete vertex selection and path reconstruction online.",
    "plan": "Draw the distance and predecessor tables; explain how a shorter route updates them.",
    "lines": 10
  },
  "026": {
    "task": "Write the step that updates a neighbour's g value and predecessor if a cheaper route is found. Complete the lowest-f selection and route reconstruction online.",
    "plan": "Explain the difference between g, h and f and sketch the open and closed sets.",
    "lines": 10
  },
  "027": {
    "task": "Write the rejection checks, visited marking and goal check for Solve. Complete the recursive neighbour exploration online.",
    "plan": "Draw a small maze and show visited cells, choices and a failed branch.",
    "lines": 12
  },
  "028": {
    "task": "Write the nested-loop calculation of row totals, assuming the source and result arrays exist. Complete the caller and display online.",
    "plan": "Label rows and columns and trace the running total for one row.",
    "lines": 12
  },
  "029": {
    "task": "Write the bounded linear-probing search in Find, assuming the arrays exist. Complete Add and tests online.",
    "plan": "Draw the five hash locations and trace collisions and wraparound.",
    "lines": 14
  },
  "030": {
    "task": "Write the recursive Height method, handling missing children and selecting the greater child height.",
    "plan": "Draw a small tree and annotate the heights returned from each node.",
    "lines": 12
  }
});
Object.assign(focus,{
  "031": {
    "task": "Write AddEdge with duplicate checks in both directions. Assume the adjacency lists exist.",
    "plan": "Draw the adjacency lists before and after adding an undirected edge.",
    "lines": 12
  },
  "032": {
    "task": "Write recursive TotalSize, assuming ownSize and child collection exist.",
    "plan": "Draw a folder hierarchy and annotate returned totals.",
    "lines": 10
  },
  "033": {
    "task": "Write TotalFile to read and accumulate scores, including empty-file handling and closing the file. Complete setup and cleanup online.",
    "plan": "Plan file opening, reading, conversion, accumulation and closing.",
    "lines": 14
  },
  "034": {
    "task": "Write Best to retain the earliest highest-scoring record, including empty input. Assume the records exist.",
    "plan": "Trace the best index when equal scores occur.",
    "lines": 14
  },
  "035": {
    "task": "Write Calculate and Increment using the appropriate scope for each variable. Complete the caller online.",
    "plan": "Show the local and shared variable values before and after calls.",
    "lines": 12
  },
  "036": {
    "task": "Write Mask to traverse the text and replace vowels. Assume the text parameter exists.",
    "plan": "Trace the output string for mixed-case input.",
    "lines": 14
  },
  "037": {
    "task": "Write the linear search examination counter; implement the binary counterpart online.",
    "plan": "Compare the candidate positions examined by linear and binary search.",
    "lines": 12
  },
  "038": {
    "task": "Write Duration to total the durations of referenced tracks. Assume the list and Track class exist.",
    "plan": "Draw two playlists sharing one track reference.",
    "lines": 10
  },
  "039": {
    "task": "Write SetTemperature using the scenario's permitted range. Assume the private state and getter exist.",
    "plan": "Plan the accepted and rejected transitions, preserving state on rejection.",
    "lines": 10
  },
  "040": {
    "task": "Write Send and the loop calling it for each alert. Assume the common contract and implementations exist.",
    "plan": "Draw the shared contract and two implementing classes.",
    "lines": 12
  },
  "041": {
    "task": "Write the three nested loops accumulating warehouse totals. Assume the arrays exist.",
    "plan": "Label the three dimensions and trace one warehouse total.",
    "lines": 12
  },
  "042": {
    "task": "Write Move and Walk, using the chosen language's coordinate representation. Assume the offsets exist.",
    "plan": "Trace a sequence of movements and show that the input position is unchanged.",
    "lines": 14
  },
  "043": {
    "task": "Write the recursive factorial function including its call counter. Complete the iterative version online.",
    "plan": "Compare call-stack space and loop space for the two approaches.",
    "lines": 12
  },
  "044": {
    "task": "Write the logarithmic and quadratic operation counters. Complete the other counters online.",
    "plan": "Match the five growth rates to the stated examples.",
    "lines": 12
  },
  "045": {
    "task": "Write the BFS loop following outgoing edges only. Assume the queue, visited flags and output storage are initialised.",
    "plan": "Draw a directed graph and trace the queue and visited state.",
    "lines": 14
  },
  "046": {
    "task": "Write InsertAfter, assuming Node and head exist. Complete removal and traversal online.",
    "plan": "Draw links before and after insertion, including the last node.",
    "lines": 14
  },
  "047": {
    "task": "Write the cases for deleting a found node with zero or one child. Assume the node is already located. Complete traversal and successor handling online.",
    "plan": "Sketch deletion of a leaf, a one-child node and a two-child node.",
    "lines": 12
  },
  "048": {
    "task": "Write Find with bounded probing, skipping deletion markers. Assume keys and slot states exist.",
    "plan": "Trace a search crossing a deleted location.",
    "lines": 14
  },
  "049": {
    "task": "Write the input, cost and change calculations and outputs.",
    "plan": "Identify inputs, arithmetic and output order.",
    "lines": 12
  },
  "050": {
    "task": "Write the arrival-time calculation and formatted output. Assume the three inputs have been read.",
    "plan": "Trace a journey crossing midnight.",
    "lines": 12
  },
  "051": {
    "task": "Write the complete band-selection logic. Assume score has been read.",
    "plan": "Identify each boundary and sketch mutually exclusive branches.",
    "lines": 12
  },
  "052": {
    "task": "Write the Boolean classification and output logic. Assume the number has been read.",
    "plan": "Construct a truth table for the two divisibility conditions.",
    "lines": 12
  },
  "053": {
    "task": "Write the input and count-controlled multiplication loop.",
    "plan": "Trace the counter and product for a chosen number.",
    "lines": 10
  },
  "054": {
    "task": "Write the menu loop and score updates. Assume the score is initialised.",
    "plan": "Draw the repeat/exit decision and score changes.",
    "lines": 12
  },
  "055": {
    "task": "Write the attempt-counting loop with success and maximum-attempt termination.",
    "plan": "Trace successful and unsuccessful attempts.",
    "lines": 14
  },
  "056": {
    "task": "Write the loop reading scores, updating the count and total, then displaying both.",
    "plan": "Trace the accumulator and threshold counter.",
    "lines": 12
  },
  "057": {
    "task": "Write the nested loops calculating team totals. Complete winner selection and display online.",
    "plan": "Draw the two loop levels and trace one team's scores.",
    "lines": 14
  },
  "058": {
    "task": "Write GetFare using the scenario's tariff. Assume the distance field and constructor exist.",
    "plan": "Identify tariff conditions and boundary distances.",
    "lines": 10
  },
  "059": {
    "task": "Write AddScore and GetTotal, then sketch the caller using two independent objects.",
    "plan": "Draw each object's state after the additions.",
    "lines": 12
  },
  "060": {
    "task": "Write the input, length checks and output.",
    "plan": "Identify the permitted length range and its boundaries.",
    "lines": 10
  },
  "061": {
    "task": "Write the input, substring extraction, concatenation and output.",
    "plan": "Identify the required substring and final format.",
    "lines": 10
  },
  "062": {
    "task": "Write the repetition and range-checking logic. Use the chosen language's validation approach; complete complex input conversion online if needed.",
    "plan": "Plan invalid input, out-of-range input and valid exit.",
    "lines": 14
  },
  "063": {
    "task": "Write the append and subsequent read/display steps, assuming the file already exists. Complete file creation and cleanup online.",
    "plan": "Explain why append differs from overwrite.",
    "lines": 12
  },
  "064": {
    "task": "Write the loop processing each supplied line, rejecting invalid marks and updating total and count. Complete file setup and cleanup online.",
    "plan": "Trace valid and invalid lines and accumulator values.",
    "lines": 14
  },
  "065": {
    "task": "Write SetName, assuming the private field exists. Complete getter and caller online.",
    "plan": "Draw the state before and after accepted and rejected names.",
    "lines": 12
  },
  "066": {
    "task": "Write Format using the stated split, validation and output contract.",
    "plan": "Plan the checks for malformed and valid records.",
    "lines": 14
  },
  "067": {
    "task": "Write Add and GetTasks using the scenario's contracts. Assume the collection exists. Complete persistence methods online.",
    "plan": "Draw the register's state before saving and after reloading.",
    "lines": 12
  },
  "068": {
    "task": "Write the area function and two calls using the given dimensions.",
    "plan": "Identify the parameters, return value and reusable calculation.",
    "lines": 12
  },
  "069": {
    "task": "Write Increase and Swap using the appropriate value/reference syntax.",
    "plan": "Trace the caller's variables after each call.",
    "lines": 12
  },
  "070": {
    "task": "Write recursive DigitSum, including its base case and smaller subproblem.",
    "plan": "Trace successive calls and returns for a multi-digit number.",
    "lines": 12
  },
  "071": {
    "task": "Write the recursive Euclidean algorithm. Complete the iterative counterpart online.",
    "plan": "Trace the pair of arguments as the remainder decreases.",
    "lines": 10
  },
  "072": {
    "task": "Write Cost and two calls on the same object. Assume the price field and constructor exist.",
    "plan": "Identify the method parameter, object state and returned results.",
    "lines": 12
  },
  "073": {
    "task": "Write the constructor's numbering logic and the number getter. Assume the shared counter and private number exist.",
    "plan": "Trace shared and instance state for three tickets.",
    "lines": 12
  },
  "074": {
    "task": "Write recursive CountBoxes, assuming the inner-box reference exists.",
    "plan": "Draw the nested boxes and annotate recursive return values.",
    "lines": 10
  },
  "075": {
    "task": "Write the traversal finding minimum and maximum. Assume the four inputs are stored in the array.",
    "plan": "Trace both extrema through the four values.",
    "lines": 12
  },
  "076": {
    "task": "Write Insert with index and capacity checks, shifting and count update. Complete Remove online.",
    "plan": "Draw the array and logical count before and after insertion.",
    "lines": 14
  },
  "077": {
    "task": "Write Insert for the selected row, including valid index and capacity checks. Complete Remove online.",
    "plan": "Draw the row and show shifting without affecting other rows.",
    "lines": 14
  },
  "078": {
    "task": "Write Insert for the selected shelf, including valid index and capacity checks. Complete Remove online.",
    "plan": "Label the dimensions and show shifting within one shelf.",
    "lines": 14
  }
});
export const validatedIds=Object.freeze(Array.from({length:30},(_,i)=>'h446-pilot-'+String(i+1).padStart(3,'0')));
export const validatedGroups=Object.freeze(Array.from({length:validatedIds.length/6},(_,i)=>Object.freeze(validatedIds.slice(i*6,i*6+6))));
export const candidateIds=Object.freeze(Object.keys(focus).map(n=>"h446-pilot-"+n).filter(id=>!validatedIds.includes(id)));
export const candidateGroups=Object.freeze(Array.from({length:candidateIds.length/6},(_,i)=>Object.freeze(candidateIds.slice(i*6,i*6+6))));
const extraCSS=".page{padding:10mm 12mm 9mm;gap:2mm}.body{gap:2mm}.page[data-kind=design] .req{font-size:11pt;line-height:1.25}.page[data-kind=design] .body>p{font-size:11pt}.planning{flex:1;border:1px solid #777;min-height:80mm;padding:3mm}.notes{border-bottom:1px dotted #555;height:9mm}.code tr.handwrite td{height:7.5mm}.task-instruction{font-size:10pt}.tests td{height:11mm}.ref-note{font-size:11pt}.page[data-kind=back] .body{gap:3mm}";
export async function renderH446Homework(read,{selection=pilotIds,language="csharp",calendar={period:"spring1",perWeek:1},release=false,expansionCandidates=false}={}){
 if(release)throw Error("H446 pilot is teacher review only");
 if(!["csharp","ocr-erl"].includes(language))throw Error("Unsupported H446 pilot language");
 if(!Array.isArray(selection)||!selection.length||new Set(selection).size!==selection.length||selection.some(id=>!validatedIds.includes(id)&&!(expansionCandidates&&candidateIds.includes(id))))throw Error("Invalid H446 pilot selection");
 const [bank,erl]=await Promise.all([read("h446-pilot.json"),read("h446-ocr-erl-pilot.json")]);
 const models=selection.map(id=>{
  const c=bank.challenges.find(x=>x.id===id),v=bank.implementations.find(x=>x.challenge_id===id),e=erl.variants[id],f=focus[id.slice(-3)];
  if(!c||!v||!e||!f||!v.source_fields.tests?.length)throw Error("Missing canonical H446 mapping "+id);
  const m=v.source_fields,variant=language==="ocr-erl"?{...m,...e}:m;
  return {c,m,variant,f,id};
 });
 const schedule=calendar?scheduleChallenges(selection,calendar):null;
 const dates=new Map((schedule??[]).flatMap(w=>w.assignments.map(id=>[id,w])));
 const label=language==="csharp"?"C#":"OCR ERL",total=4+2*models.length,pages=[],assignments=[];
 const add=(kind,body,id)=>{const n=pages.length+1;pages.push('<section class="page" data-kind="'+kind+'" data-page="'+n+'"'+(id?' data-assignment="'+esc(id)+'"':'')+'><div class="head"><b>SYNERGY COMPUTING / OCR H446</b><b>'+label+' · REVIEW DRAFT</b></div><div class="body">'+body+'</div><div class="foot"><span>rhsccs.org / CodeLab</span><span>'+n+' / '+total+'</span></div></section>');};
 const title=(r,kind)=>'<div class="title"><div class="sub">'+(dates.has(r.id)?'Week '+dates.get(r.id).week+' · '+esc(weekLabel(dates.get(r.id)))+' · ':'')+esc(r.id)+' · '+kind+'</div><h2>'+esc(r.c.title)+'</h2></div>';
 const table=(heads,rows,cls="")=>'<table class="'+cls+'"><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+esc(t)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
 add("cover",'<div class="front-title"><h1>A-level CodeLab</h1><h2>'+label+' · '+(calendar?esc(periods[calendar.period][0])+' '+academicYear:'Selected homework')+'</h2><p class="small"><b>TEACHER REVIEW DRAFT — NOT FOR DISTRIBUTION</b></p></div><div class="front-details"><span>Name:</span><span>Class:</span><span>Teacher:</span></div><div class="front-routine"><b>Paper first. Code second.</b><p>Plan, write the focused code task, predict test results, then implement and test the complete challenge in CodeLab. Record evidence in OneNote.</p></div><h2>Homework schedule</h2>'+table(["Teaching week","Challenge"],models.map((r,i)=>[dates.has(r.id)?weekLabel(dates.get(r.id)):"Challenge "+(i+1),r.c.title]),"reference-trace"));
 const cs=language==="csharp";
 const examples=cs?[["Selection","if (x > 0) { Console.WriteLine(x); }"],["Iteration","for (int i = 0; i < 3; i++)\n{\n    Console.WriteLine(i);\n}"],["Function","static int Double(int x)\n{\n    return x * 2;\n}"],["Class","class Example\n{\n    private int value;\n}"]]:[["Selection","if x > 0 then\n    print(x)\nendif"],["Iteration","for i = 0 to 2\n    print(i)\nnext i"],["Function","function Double(x)\n    return x * 2\nendfunction"],["Class","class Example\n    private value\nendclass"]];
 add("syntax",'<h2>'+label+' quick reference</h2><div class="reference-grid">'+examples.map(([name,code])=>'<div class="reference-item"><h3>'+esc(name)+'</h3><pre>'+esc(code)+'</pre></div>').join("")+'</div><p>These are syntax examples, not solutions to the challenges.</p>');
 add("testing-reference",'<h2>Testing and evidence</h2><p>Normal data is typical valid data. Boundary data is at or next to a limit. Invalid data should be rejected. For object and data structure tests, consider initial state, operation, return value and final state.</p>'+table(["Test","Type","Expected"],[["Accept age 18 (minimum 18)","Boundary","Accepted"],["Accept age 25","Normal","Accepted"],["Accept age 17","Invalid","Rejected"]],"reference-trace")+'<h3>Online follow-up</h3><p>Use the original challenge, complete the whole program, run tests and explain corrections in OneNote.</p>');
 for(const r of models){
  const d=pages.length+1;
  add("design",title(r,"Design")+'<h3>Scenario</h3><p>'+esc(r.c.story)+'</p><h3>Full challenge requirements</h3><ul class="req">'+r.variant.req.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><h3>Plan your solution</h3><p>'+esc(r.f.plan)+'</p><div class="planning"></div>',r.id);
  const rows=Array.from({length:r.f.lines},(_,i)=>'<tr class="handwrite"><td>'+String(i+1).padStart(2,"0")+'</td><td></td></tr>').join("");
  add("code",title(r,"Code & Test")+'<p class="task-instruction"><b>Paper coding task:</b> '+esc(r.f.task)+'</p><table class="code" data-handwritten-lines="'+r.f.lines+'"><tbody>'+rows+'</tbody></table><h3>Predict the results</h3><p class="task-instruction">Use the full challenge requirements. Identify the test type and expected output or state change.</p>'+table(["Test data / operation","Test type","Expected result"],r.m.tests.slice(0,3).map(t=>[t.input,"",""]),"tests"),r.id);
  assignments.push({assignment:r.id,design:d,code:d+1});
 }
 add("back",'<h2>Review and improve</h2><p>Complete all requirements in the corresponding H446 CodeLab challenge. Check the expected results against actual results.</p><h3>What did you correct?</h3>'+Array.from({length:8},()=>'<div class="notes"></div>').join("")+'<p><a href="https://rhsccs.org/exercise/coding-lab/">Open CodeLab</a> · Select H446 and the matching challenge.</p>');
 if(pages.length!==total)throw Error("H446 page count mismatch");
 return {pages:total,assignments,review_only:true,html:'<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>H446 '+label+' homework review</title><style>'+baseCSS+extraCSS+'</style><body>'+pages.join("\n")+'</body></html>'};
}
