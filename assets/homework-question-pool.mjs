import {buildPool} from './teacher-homework-preview-model.mjs?v=4';
import {revisionProgressCatalogue} from '../cloudflare/my-work-worker/src/revision-progress-catalogue.mjs';
import {specificationSections} from '../tools/revision/j277-specification-sections.mjs';
import {h446RevisionConfig,createRevisionPracticeIndex as h446Index} from '../tools/revision/h446-practice-read-model.mjs';
import {createRevisionPracticeIndex as j277Index} from '../tools/revision/j277-practice-read-model.mjs';
const banks=new Map();
const get=async path=>{const r=await fetch('/'+path);if(!r.ok)throw Error('Question bank unavailable: '+path);return r.text()};
export async function loadHomeworkPool(course){
 if(banks.has(course))return banks.get(course);
 const pending=(async()=>{
  const [retrievalCsv,additionalRetrievalCsv,examCsv]=await Promise.all([get('data/database/do_now.csv'),get('data/database/revision_retrieval.csv'),get('data/exam-questions/'+course.toLowerCase()+'-rhs-practice-drafts.csv')]);
  let index;if(course==='J277'){const [coverageCsv,selection]=await Promise.all([get('data/database/j277_specification_coverage.csv'),get('tools/revision/j277-exam-selection.json')]);index=j277Index({retrievalCsv,additionalRetrievalCsv,examCsv,coverageCsv,examSelection:JSON.parse(selection)})}else index=h446Index({retrievalCsv,additionalRetrievalCsv,examCsv});
  return buildPool(index,revisionProgressCatalogue,course);
 })();banks.set(course,pending);try{return await pending}catch(e){banks.delete(course);throw e}
}
