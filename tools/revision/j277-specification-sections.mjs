// Presentation-only projection of existing J277 guide headings and question references.
export const specificationSections=Object.freeze([
 ["1.1.1","Architecture of the CPU"],["1.1.2","CPU performance"],["1.1.3","Embedded systems"],
 ["1.2.1","Primary storage"],["1.2.2","Secondary storage"],["1.2.3","Units"],["1.2.4","Data storage"],["1.2.5","Compression"],
 ["1.3.1","Networks and topologies"],["1.3.2","Wired and wireless networks, protocols and layers"],
 ["1.4.1","Threats to computer systems and networks"],["1.4.2","Identifying and preventing vulnerabilities"],
 ["1.5.1","Operating systems"],["1.5.2","Utility software"],["1.6.1","Impacts of digital technology"],
 ["2.1.1","Computational thinking"],["2.1.2","Designing, creating and refining algorithms"],["2.1.3","Searching and sorting algorithms"],
 ["2.2.1","Programming fundamentals"],["2.2.2","Data types"],["2.2.3","Additional programming techniques"],
 ["2.3.1","Defensive design"],["2.3.2","Testing"],["2.4.1","Boolean logic"],["2.5.1","Languages"],["2.5.2","The IDE"]
].map(([id,title])=>Object.freeze({id,title})));
export const parentUnit=id=>id.split(".").slice(0,2).join(".");
export function practiceForSpecification(model,id){
 const unit=model.byUnit[parentUnit(id)];
 if(!unit)throw Error("Unknown revision unit "+id);
 if(id===parentUnit(id))return unit;
 if(!specificationSections.some(s=>s.id===id))throw Error("Unknown specification section "+id);
 const matches=item=>item.specificationRefs.some(ref=>(item.kind==="recall"&&/^1\.2\.4 (Numbers|Characters|Images|Sound)$/.test(ref)?"1.2.4":ref)===id);
 return {recall:unit.recall.filter(matches),exam:unit.exam.filter(matches)};
}
