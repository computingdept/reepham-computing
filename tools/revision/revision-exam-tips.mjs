/* Student-facing revision presentation only. Verified source text stays in the bank. */
import {selectFeedback} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
const plain=new Map([
 ["Conversion from terabytes to petabytes was less secure.","Practise converting terabytes to petabytes."],
 ["Reversed or incorrectly doubled place values led to errors.","Check the order of binary place values and double them correctly."],
 ["Some converted F to an incorrect four-bit value.","Remember that hexadecimal F is 1111 in binary."],
 ["Dropping the final zero changes the hexadecimal value.","Keep the final zero: leaving it out changes the value."],
 ["Maximum unsigned value was confused with number of available codes.","The largest unsigned number and the number of possible values are different."],
 ["Some incorrectly introduced a binary point during the shift.","Do not introduce a binary point when carrying out this shift."],
 ["Responses needed causes of slower transfer, not merely a speed claim.","Explain what causes the slower transfer, not just that it is slower."],
 ["A difference must describe both memory types.","When asked for a difference, describe both types of memory."],
 ["Some candidates added one but did not update the variable.","Make sure you store the new value back in the variable."],
 ["Each additional input doubles the number of rows.","Every extra input doubles the number of rows in the truth table."],
 ["Many missed the case where the midpoint matches the target.","Remember to check whether the midpoint is the value you are searching for."],
 ["Some calculated the price without defining a function.","Define the function as requested, rather than only calculating the price."],
 ["Many omitted quotation marks around string arguments.","Use quotation marks around string arguments."],
 ["Some overlooked that unsigned binary can represent zero.","Remember that unsigned binary includes zero."],
 ["Leading zeros were sometimes omitted.","Keep the leading zeros when the question asks for a fixed number of bits."],
 ["Denary-only calculation lost the method mark.","Show the binary working as well as the answer in denary."],
 ["Some omitted shift distance.","State how many places the bits are shifted."],
 ["Some confused bit count with colour count.","Keep the number of bits separate from the number of colours."],
 ["Justifications needed the text context.","Explain why your choice suits the text in the question."],
 ["Some described compression rather than explaining suitability.","Explain why the type of compression is suitable, not just how compression works."],
 ["Bare component names were too vague.","Be specific when naming CPU performance factors."],
 ["Some mistook buses for components that control other components.","Buses carry data, addresses or control signals; they do not control components themselves."],
 ["Some gave valid devices but uses unrelated to game development.","Link each device to its use in game development."],
 ["Some named a device rather than a storage technology category.","Name the type of storage technology, not just a device."],
 ["Some described a single queue instead of multiple queues.","Remember that a multilevel feedback queue uses more than one queue."],
 ["Some gave the result in binary rather than denary.","Give the result in denary, as requested."],
 ["Some added the values rather than applying AND.","Apply AND to the bits; do not add the values."],
 ["Some described the diagram instead of comparing the two adders.","Compare the two adders, rather than only describing the diagram."],
 ["Some named interpreter features without explaining their advantages.","Explain why each interpreter feature is useful."],
 ["Some named compiler features without explaining their advantages.","Explain why each compiler feature is useful."],
 ["Some gave condition-controlled rather than count-controlled iteration.","Use count-controlled iteration when the question asks for it."],
 ["Some tested the pointer against 20 rather than 19.","Check the highest valid index: it is 19 here, not 20."],
 ["Some returned the top item before decrementing the pointer, leaving the decrement unreachable.","Update the pointer before returning the top item."],
 ["Some wrote =! instead of != for inequality.","Use != for inequality, not =!."],
 ["Some wrote a method call rather than a clear function declaration.","Write the function declaration, not just a call to the function."],
 ["Many failed to identify both the data and next-node reference stored in each node.","Remember that each node stores both data and a reference to the next node."]
]);
function simpler(text){
 if(!text)return "";
 if(plain.has(text))return plain.get(text);
 // Conservative wording changes only; preserve qualifiers, code and technical terms.
 return text.replace(/\bSome candidates\b/g,"Some students").replace(/\bMany candidates\b/g,"Many students")
  .replace(/\bomitted\b/g,"left out").replace(/\bmerely\b/g,"only").replace(/\bincorrectly\b/g,"wrongly")
  .replace(/\bsubstituted for\b/g,"given instead of").replace(/\bwas insufficient\b/g,"was not enough")
  .replace(/\bwere insufficient\b/g,"were not enough").replace(/\blacked precision\b/g,"were not specific enough");
}
export function revisionExamTip(record){
 const f=selectFeedback(record);
 if(!f)return null;
 const comment=simpler(f.comment),technique=simpler(f.technique),mistake=simpler(f.misconception);
 const cpu=record.rhs_question_id==="RHS-J277-139"&&f.comment==="Bare component names were too vague."&&f.misconception==="Giving core or clock without number or speed."&&record.model_student_answer==="Clock speed, cache size and number of processor cores.";
 return {text:[...new Set([comment,technique].filter(Boolean))],mistake:cpu?"":mistake,examples:cpu?[["Clock","Clock speed"],["Cache","Cache size"],["Cores","Number of processor cores"]]:[]};
}
export function mountExamTip(parent,record){
 const tip=revisionExamTip(record);
 if(!tip)return;
 const section=document.createElement("section");section.className="revision-exam-tip";
 const h=document.createElement("h3");h.textContent="Exam tip";section.append(h);
 for(const text of tip.text){const p=document.createElement("p");p.textContent=text;section.append(p);}
 if(tip.mistake){const p=document.createElement("p"),strong=document.createElement("strong");strong.textContent="Watch out: ";p.append(strong,document.createTextNode(tip.mistake));section.append(p);}
 if(tip.examples.length){
  const table=document.createElement("table"),head=document.createElement("thead"),row=document.createElement("tr"),body=document.createElement("tbody");
  for(const text of ["Avoid","Write"]){const th=document.createElement("th");th.scope="col";th.textContent=text;row.append(th);}head.append(row);
  for(const [avoid,write] of tip.examples){const tr=document.createElement("tr");for(const text of ["✗ "+avoid,"✓ "+write]){const td=document.createElement("td");td.textContent=text;tr.append(td);}body.append(tr);}
  table.append(head,body);section.append(table);
 }
 parent.append(section);
}
