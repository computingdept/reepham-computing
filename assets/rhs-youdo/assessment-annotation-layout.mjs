/* Isolated presentation trial. No modification to question/answer content or marks.
 * Each annotation occupies a reserved inline head; the first evidence word and its
 * label remain together when wrapping. No absolute page coordinates are stored.
 */
export function attachAssessmentAnnotations(root,inspector){
 const targets=[...root.querySelectorAll(".rhs-mark-target,.rhs-band-teaching-target")];
 for(const target of targets){
  const tick=target.querySelector(":scope > .rhs-award-tick");
  const label=tick?"✓":target.dataset.label;
  const description=tick?tick.title:target.title;
  if(!label||!description)throw Error("Annotation missing label");
  const text=[...target.childNodes].filter(n=>n!==tick).map(n=>n.textContent).join("");
  const parts=text.match(/^(\s*)(\S+)([\s\S]*)$/);
  if(!parts)throw Error("Annotation missing evidence");
  const head=document.createElement("span");head.className="assessment-evidence-head";
  const control=document.createElement("button");control.type="button";control.className="assessment-annotation-label";control.textContent=label;
  control.title=description;control.setAttribute("aria-label",description+(tick?", one mark":""));control.setAttribute("aria-pressed","false");
  const word=document.createElement("span");word.className="assessment-evidence-word";word.textContent=parts[2];
  head.append(control,word);target.replaceChildren(document.createTextNode(parts[1]),head,document.createTextNode(parts[3]));
  target.classList.add("assessment-evidence");if(tick)target.classList.add("assessment-point-credit");else target.classList.add("assessment-framework-credit");
  control.addEventListener("click",()=>{
   root.querySelectorAll(".assessment-annotation-label").forEach(n=>n.setAttribute("aria-pressed",String(n===control)));
   inspector.querySelector("[data-criterion]").textContent=description+(tick?" · 1 mark":" · assessment framework");
   inspector.querySelector("[data-evidence]").textContent=text;
  });
 }
 return targets.length;
}
