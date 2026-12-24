// Revision-only routing. The original item kind and source record stay intact.
export function partitionRevisionPractice(unit,eligible,automatic){
 const recall=[],written=[];
 for(const item of unit.recall){
  if(!eligible(item))continue;
  (automatic(item)?recall:written).push(item);
 }
 const exams=unit.exam.filter(eligible);
 return {recall,exam:[...exams,...written]};
}
