// Code Wars J277 conservative pilot prerequisite mapping.
// Derived from the existing lesson and objective records, not a claim of actual delivery.
// Only explicit taught lesson IDs supplied by an authorised host establish eligibility.
// Keep Year 10 evidence when Year 11 begins; year-sequence numbers are NOT equivalent.
// This does not modify the central curriculum or automatically release student access.
import {pilotGroups,selectBattle} from './bank.mjs';
export const prerequisiteLessons=Object.freeze({
  Arithmetic:Object.freeze(['051','052','053']),
  Selection:Object.freeze(['051','052','053','055','056']),
  Iteration:Object.freeze(['051','052','053','057']),
  Arrays:Object.freeze(['051','052','057','065','066']),
  Validation:Object.freeze(['051','052','053','054','055','056','057','063','064'])
});
export const evidenceSources=Object.freeze(['data/database/lessons.csv','data/database/objectives.csv']);
// Host passes exact confirmed taught IDs, never an inferred numeric cutoff.
export function getEligibility({course,taughtLessonIds}={}){
  if(course!=='J277')throw Error('Code Wars pilot supports J277 only');
  if(!Array.isArray(taughtLessonIds)||taughtLessonIds.some(id=>typeof id!=='string'||!/^\d{3}$/.test(id)||Number(id)<1||Number(id)>164))throw Error('Explicit J277 taught lesson IDs required');
  const taught=new Set(taughtLessonIds);
  const categories=pilotGroups.map(group=>{
    const required=prerequisiteLessons[group.name],missing=required.filter(id=>!taught.has(id));
    return {category:group.name,required:[...required],missing,eligibleIds:missing.length?[]:[...group.ids]};
  });
  return {eligibleIds:categories.flatMap(c=>c.eligibleIds),categories,readyForFiveStages:categories.every(c=>c.missing.length===0)};
}
export function selectTaughtBattle(pool,{course,taughtLessonIds,approvedIds,random=Math.random}={}){
  const evidence=getEligibility({course,taughtLessonIds});
  const battle=selectBattle(pool,{eligibleIds:evidence.eligibleIds,approvedIds,random});
  return {...battle,evidence};
}
