import test from 'node:test';
import assert from 'node:assert/strict';
import {homeworkRecallRecords as records} from '../src/homework-recall-records.mjs';
import {homeworkRecallRule} from '../../../tools/revision/homework-recall-rule.mjs';
import {revisionProgressCatalogue as catalogue} from '../src/revision-progress-catalogue.mjs';
test('both courses use central answers, no invented answer or unknown rule',()=>{
 for(const course of ['J277','H446']){
  const selected=Object.values(records).filter(r=>r.course===course);
  const byFormat=new Set();
  for(const r of selected){
   assert.equal(catalogue[r.question_id][1],'auto');
   const rule=homeworkRecallRule(r);
   if(!rule)continue;
   byFormat.add(rule.format);
   assert.ok(rule.valid(rule.expected),r.question_id);
   assert.ok(rule.check(rule.expected),r.question_id);
   if(rule.format==='choice'){
    assert.equal(rule.options.filter(rule.check).length,1,r.question_id);
    assert.equal(rule.valid('not an available option'),false);
   }
  }
  assert.ok(byFormat.has('choice'));assert.ok(byFormat.has('typed'));
 }
});
test('changed typed source or inconsistent choices fail closed',()=>{
 const typed=Object.values(records).find(r=>homeworkRecallRule(r)?.format==='typed');
 assert.ok(typed);assert.equal(homeworkRecallRule({...typed,question:typed.question+' changed'}),null);
 assert.equal(homeworkRecallRule({format:'mcq',question:'test',answer:'A',correct_option:'B',options_json:'["A","B","C","D"]'}),null);
 const tf=homeworkRecallRule({format:'true_false',question:'Test statement',answer:'False'});
 assert.equal(tf.check('False'),true);assert.equal(tf.check('True'),false);assert.equal(tf.valid('Maybe'),false);
});
