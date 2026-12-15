#!/usr/bin/env python3
"""H446 reading-guide review generator. Shared sources only, no publishing.

Reading content comes from lesson, objectives, New Learning and vocabulary
tables. Knowledge checks reuse explicitly linked existing revision MCQs.
No invented questions, filler, silent truncation or legacy booklet overwrites.
"""
import argparse
import csv
import hashlib
import html
import json
import random
import re
from collections import defaultdict, Counter
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
SECTIONS=("1-1","1-2","1-3","1-4","1-5","2-1","2-2-1","2-2-2","2-3")
IDS=[f"{n:03d}" for n in (*range(1,161),*range(181,321))]
PROTECTED={"036","037"}
SUPPLEMENT_PATH="tools/independent_booklets/h446_supplemental_mcq_review.json"

def norm(s):
    return " ".join(str(s).split())

def load_rows(name):
    with (ROOT/"data/database"/name).open(encoding="utf-8-sig",newline="") as f:
        result=defaultdict(list)
        for row in csv.DictReader(f):
            if row["course"]=="H446":
                result[row["lesson_id"]].append(row)
        return result

def ordered(rows,key):
    assert len({r[key] for r in rows})==len(rows),("duplicate order",key)
    return sorted(rows,key=lambda r:int(r[key]))

def bank():
    by_lesson=defaultdict(list)
    total=0
    catalogue=[]
    for section in SECTIONS:
        path=f"revision/h446/section-{section}/bank.js"
        text=(ROOT/path).read_text(encoding="utf-8-sig")
        match=re.search(r"\bconst\s+SKILLS\s*=\s*(\[)",text)
        assert match,path
        skills,_=json.JSONDecoder().raw_decode(text[match.start(1):])
        for skill in skills:
            questions=skill["questions"]
            catalogue.append((path,skill))
            total+=len(questions)
            for lesson in skill.get("lessons",[]):
                by_lesson[f"{int(lesson):03d}"].append((path,skill))
    return by_lesson,total,catalogue

def choice_candidates(path,skill,lesson):
    for q in skill["questions"]:
        prompt=q["prompt"]
        options=q["options"]
        # This is a text knowledge check. Preserve source-dependent code,
        # tables and special rendered figures in their existing online quiz.
        if any(q.get(k) for k in ("code","table","figure","image","diagram","svg","resource","resources")):
            continue
        if "function is 1 for (A,B)" in prompt or prompt.startswith("Inputs (A,B) are ordered"):
            continue
        if re.search(r"\b(?:diagram|figure|table|code|graph|image)\s+(?:above|below|shown|provided)\b|\b(?:above|below|following)\s+(?:diagram|figure|table|code|graph|image)\b",prompt,re.I):
            continue
        if len(options)!=4 or len(set(map(norm,options)))!=4 or q["answer"] not in options or not norm(q.get("explanation","")):
            continue
        shuffled=list(options)
        seed=int(hashlib.sha256((lesson+":"+path+":"+q["id"]).encode()).hexdigest()[:16],16)
        random.Random(seed).shuffle(shuffled)
        yield {"id":q["id"],"bank_path":path,"skill_id":skill.get("id",skill.get("key")),
               "skill_title":skill["title"],"prompt":prompt,"options":shuffled,
               "answer":q["answer"],"explanation":q["explanation"]}

def select_questions(links,lesson):
    # Round robin across explicitly mapped skill banks rather than selecting
    # ten questions from the first skill of a multi-topic lesson.
    queues=[list(choice_candidates(path,skill,lesson)) for path,skill in links]
    seen=set()
    chosen=[]
    while any(queues) and len(chosen)<10:
        for queue in queues:
            while queue:
                q=queue.pop(0)
                key=norm(q["prompt"]).casefold()
                if key in seen:
                    continue
                seen.add(key)
                chosen.append(q)
                break
            if len(chosen)==10:
                break
    return chosen

# Additional topic references reviewed against the current lesson objectives.
# Partial-coverage candidates, not approved ten-question quizzes.
REVIEW_TOPIC_LINKS={
    "015":{"142-arrays":"Map a move to row/column; two-dimensional arrays.",
           "221-a":"Branching and valid/invalid move decisions."},
    "032":{"221-a":"Input validation uses branching and iteration.",
           "142-arrays":"Explicit synoptic objective: arrays.",
           "142-records":"Explicit synoptic objective: records.",
           "142-lists":"Explicit synoptic objective: lists.",
           "142-tuples":"Explicit synoptic objective: tuples."},
    "034":{"142-hash":"Hash tables, collisions and duplicate accounts."},
    "210":{"221-loops":"Loop bounds and termination.",
           "142-arrays":"Array index validity.",
           "23-binary":"Binary-search boundary updates."},
    "290":{"12-paging":"Paging misconception.",
           "13-sql-join":"Join and unmatched-row misconceptions."},
    "313":{"11-performance":"Clock speed and cache.",
           "12-interrupts":"Interrupts and OS services.",
           "12-short-scheduling":"CPU job scheduling."},
    "317":{"23-binary":"Sorted input, boundary cases and binary-search trace.",
           "23-complexity":"Algorithm efficiency and comparison."},
    "319":{"23-binary":"Correct binary-search bound updates.",
           "221-b":"Recursive termination.",
           "23-complexity":"Justify complexity with evidence."},
}
REVIEW_SPECIAL_CASES={
    "280":"Timed assessment; select questions only if a separate catch-up check is appropriate.",
    "306":"Timed Paper 1 assessment; preserve independent assessment.",
    "308":"Timed Paper 2 assessment; preserve independent assessment.",
    "316":"Extended-response technique; generic factual questions do not assess the stated objectives.",
    "318":"Targeted reteaching depends on identified misconceptions.",
    "320":"Final synoptic readiness; question selection depends on revision priorities.",
}


# Topic shortlist for the outstanding lesson queue, reviewed against lesson titles
# and objectives. Not a semantic approval of individual questions.
GAP_TOPIC_SHORTLIST={
    "119": [
        "12-waterfall-spiral"
    ],
    "120": [
        "12-algorithms",
        "23-design",
        "221-b",
        "221-a"
    ],
    "121": [
        "12-algorithms",
        "221-a",
        "221-loops",
        "221-e"
    ],
    "122": [
        "12-waterfall-spiral",
        "12-agile",
        "221-a"
    ],
    "129": [
        "13-dictionary",
        "13-compression"
    ],
    "135": [
        "13-relationships",
        "13-foundations",
        "13-integrity-index"
    ],
    "141": [
        "13-transactions"
    ],
    "181": [
        "221-b"
    ],
    "205": [
        "23-design",
        "12-algorithms",
        "142-arrays",
        "221-loops"
    ],
    "206": [
        "23-choice",
        "142-arrays",
        "142-linked",
        "142-stacks",
        "142-queues",
        "142-hash",
        "142-bst"
    ],
    "207": [
        "23-choice",
        "23-complexity"
    ],
    "208": [
        "221-a",
        "221-loops",
        "221-d",
        "23-design"
    ],
    "209": [
        "141-b",
        "141-c",
        "141-d",
        "141-e",
        "141-f",
        "141-g",
        "141-h",
        "141-i"
    ],
    "211": [
        "142-arrays",
        "142-linked",
        "142-stacks",
        "142-queues",
        "142-hash",
        "142-bst"
    ],
    "219": [
        "23-dijkstra",
        "23-complexity",
        "142-graphs"
    ],
    "228": [
        "12-oop",
        "221-f",
        "142-arrays",
        "221-a"
    ],
    "230": [
        "12-paradigms",
        "12-oop",
        "12-procedural",
        "221-f"
    ],
    "232": [
        "221-e",
        "12-procedural"
    ],
    "235": [
        "221-e",
        "221-a",
        "12-algorithms"
    ],
    "236": [
        "12-algorithms",
        "23-design",
        "221-a",
        "221-loops"
    ],
    "237": [],
    "240": [
        "21-3",
        "222-c",
        "221-d"
    ],
    "241": [
        "21-4",
        "143-model",
        "143-gates",
        "221-a"
    ],
    "243": [
        "222-f-backtracking",
        "221-b"
    ],
    "244": [
        "222-f-performance"
    ],
    "245": [
        "222-f-data-mining"
    ],
    "247": [
        "222-f-pipelining",
        "11-pipeline"
    ],
    "248": [
        "222-f-visualisation"
    ],
    "258": [
        "11-fde",
        "11-components",
        "11-performance",
        "11-pipeline",
        "11-ram-rom",
        "12-virtual-memory"
    ],
    "262": [
        "12-lmc",
        "11-components"
    ],
    "263": [
        "12-lmc",
        "221-a"
    ],
    "265": [
        "12-lmc",
        "12-os",
        "12-os-types",
        "12-short-scheduling",
        "12-feedback"
    ],
    "272": [
        "13-foundations",
        "13-sql-join",
        "13-sql-select"
    ],
    "296": [
        "15-decisions",
        "15-ai",
        "15-workforce",
        "15-personal",
        "15-monitoring"
    ],
    "298": [
        "222-f-backtracking",
        "221-b"
    ],
    "299": [
        "222-f-data-mining",
        "222-f-visualisation"
    ],
    "301": [
        "23-complexity",
        "23-choice"
    ],
    "303": [
        "142-arrays",
        "221-d",
        "221-parameters"
    ],
    "311": [
        "142-arrays",
        "221-a",
        "221-loops",
        "23-design"
    ],
    "006": [
        "141-h",
        "141-g",
        "141-d"
    ],
    "009": [
        "221-a",
        "12-procedural",
        "21-4"
    ],
    "011": [
        "221-d",
        "221-parameters",
        "12-procedural",
        "221-c"
    ],
    "013": [
        "142-arrays",
        "221-a"
    ],
    "015": [
        "142-arrays",
        "221-a",
        "221-loops"
    ],
    "016": [
        "142-arrays",
        "221-a",
        "221-loops",
        "221-e"
    ],
    "024": [
        "142-linked",
        "142-bst",
        "142-trees",
        "23-linked",
        "23-trees"
    ],
    "025": [
        "23-binary",
        "23-complexity",
        "221-loops"
    ],
    "032": [
        "221-a",
        "142-arrays",
        "142-records",
        "142-lists",
        "142-tuples"
    ],
    "033": [
        "142-hash",
        "13-hashing",
        "142-arrays",
        "142-linked"
    ],
    "034": [
        "142-hash",
        "13-hashing",
        "221-e"
    ],
    "039": [
        "12-oop",
        "221-f"
    ],
    "040": [
        "12-oop",
        "221-f",
        "221-parameters"
    ],
    "041": [
        "12-oop",
        "221-f",
        "221-a"
    ],
    "042": [
        "12-oop",
        "221-f"
    ],
    "055": [
        "23-choice",
        "23-complexity",
        "142-arrays",
        "142-linked",
        "142-stacks",
        "142-queues",
        "142-hash"
    ],
    "057": [
        "12-oop",
        "221-f",
        "142-queues",
        "13-foundations",
        "142-records"
    ],
    "062": [
        "21-3",
        "222-c",
        "221-d"
    ],
    "069": [
        "222-f-data-mining",
        "222-f-visualisation"
    ]
}
REVIEW_SPECIAL_CASES.update({"088":"Independent 45-mark timed assessment; preserve assessment conditions rather than testing timing with factual MCQs.",
    "212": "Timed Paper 2 algorithms practice; avoid replacing independent practice.",
    "213": "Timed Paper 1 data and logic practice; avoid replacing independent practice.",
    "214": "Synoptic assessment; preserve independent assessment.",
    "215": "Assessment feedback: select questions from diagnosed misconceptions.",
    "250": "Synoptic assessment and review; preserve independent practice.",
    "304": "Final specification checkpoint; use identified gaps.",
    "305": "End-of-content synoptic assessment; preserve independent assessment.",
    "307": "Examiner feedback: use diagnosed misconceptions, not operating-system feedback queues.",
    "309": "Examiner feedback: select from identified algorithm and notation errors, not operating-system feedback queues.",
    "035": "Focused synoptic revision and independent marking; select from the actual 1.4 gaps.",
    "058": "Independent data structures assessment; keep assessment separate."
})


def mapping_candidates(catalogue,links,meta,objectives,lesson):
    # Review suggestions only: specification overlap and literal topic overlap
    # are evidence for a reviewer, not proof of objective alignment.
    stop=set('a an and as at be by can compare describe explain for from how identify in into is it of on or that the their this to use using what when where with why write apply evaluate'.split())
    def tokens(value):
        return set(re.findall(r'[a-z0-9]+',str(value).casefold()))-stop
    def refs(value):
        return set(re.findall(r'\d+\.\d+\.\d+',str(value)))
    def identity(path,skill):
        return (path,skill.get('id',skill.get('key')))
    explicit={identity(path,skill) for path,skill in links}
    title=tokens(meta['hub_title'])
    objective_terms=[tokens(r['objective_text']) for r in objectives]
    lesson_refs=refs(meta['hub_spec_ref'])
    results=[]
    for path,skill in catalogue:
        skill_title=tokens(skill['title'])
        shared=sorted(title & skill_title)
        objective_hits=[{'order':r['objective_order'],'terms':sorted(terms & skill_title)}
                        for r,terms in zip(objectives,objective_terms) if terms & skill_title]
        same_spec=bool(lesson_refs & refs(skill.get('spec','')))
        linked=identity(path,skill) in explicit
        review_reason=REVIEW_TOPIC_LINKS.get(lesson,{}).get(identity(path,skill)[1],"")
        if lesson in GAP_TOPIC_SHORTLIST:
            if identity(path,skill)[1] not in GAP_TOPIC_SHORTLIST[lesson]:
                continue
            review_reason=review_reason or "Reviewed topic shortlist for this lesson; individual question alignment pending."
        if not (linked or review_reason or shared or (same_spec and objective_hits)):
            continue
        count=sum(1 for _ in choice_candidates(path,skill,lesson))
        score=10*len(shared)+3*sum(len(x['terms']) for x in objective_hits)+4*same_spec
        results.append({'bank_path':path,'skill_id':identity(path,skill)[1],'title':skill['title'],
                        'spec':skill.get('spec',''),'explicit_link':linked,'same_spec_reference':same_spec,
                        'shared_title_terms':shared,'objective_term_hits':objective_hits,
                        'eligible_question_count':count,'score':score,'review_reason':review_reason,
                        'status':'candidate_unverified'})
    results.sort(key=lambda x:(not x['explicit_link'],not bool(x['review_reason']),-x['score'],x['bank_path'],str(x['skill_id'])))
    return {'existing_links':[x for x in results if x['explicit_link']],
            'suggestions':[x for x in results if not x['explicit_link']][:8],
            'special_case_review':REVIEW_SPECIAL_CASES.get(lesson,'')}


def catchup_choice_candidates(lesson):
    """Reuse existing same-lesson choices, not retrieval or mark-scheme choices."""
    path=f"data/catchup/h446-{lesson}.json"
    source=json.loads((ROOT/path).read_text(encoding="utf-8-sig"))
    assert source["id"]=="h446-"+lesson
    for stage in source["stages"]:
        if stage["label"] not in ("I Do","We Do","You Do"):
            continue
        for q in stage["questions"]:
            if q["kind"]!="choice":
                continue
            prompt=q["prompt"]
            options=q.get("options",[])
            answer=q.get("answer")
            if len(options) not in (3,4) or len(set(map(norm,options)))!=len(options) or answer not in options:
                continue
            if not norm(q.get("feedback","")) or prompt.startswith("Choose the response that best addresses"):
                continue
            if any(q.get(k) for k in ("code","table","figure","image","diagram","svg","resource","resources")):
                continue
            if re.search(r"\b(?:diagram|figure|table|code|graph|image)\s+(?:above|below|shown|provided)\b|\b(?:above|below|following)\s+(?:diagram|figure|table|code|graph|image)\b",prompt,re.I):
                continue
            if any(re.search(r"there is not enough information|this result cannot be obtained",o,re.I) for o in options):
                continue
            shuffled=list(options)
            seed=int(hashlib.sha256((lesson+":"+path+":"+q["id"]).encode()).hexdigest()[:16],16)
            random.Random(seed).shuffle(shuffled)
            yield {"id":q["id"],"bank_path":path,"skill_id":"catchup-"+lesson,
                   "skill_title":stage["label"],"prompt":prompt,"options":shuffled,
                   "answer":answer,"explanation":q["feedback"],"source_stage":stage["label"]}


def draft_question_set(catalogue,review,objectives,meta,lesson,supplements):
    """Select question-level candidates, never automatically approve a quiz."""
    if review["special_case_review"]:
        return {"status":"special_case_review","questions":[],"objective_evidence":[],
                "reason":review["special_case_review"]}
    stop=set("a an and as at be by can compare describe explain for from how identify in into is it of on or that the their this to use using what when where with why write apply evaluate which following given correct best answer question most should would could must not each one two first second example show state".split())
    def terms(value):
        return {t for t in re.findall(r"[a-z0-9]+",str(value).casefold()) if len(t)>2 and t not in stop}
    def relevant_words(value):
        return terms(value)
    topic_map={(x["bank_path"],x["skill_id"]):x for x in review["existing_links"]+review["suggestions"]
               if x["explicit_link"] or x["review_reason"] or x["same_spec_reference"]}
    objective_terms={r["objective_order"]:relevant_words(r["objective_text"]) for r in objectives}
    title_terms=relevant_words(meta["hub_title"])
    pool=[]
    for path,skill in catalogue:
        entry=topic_map.get((path,skill.get("id",skill.get("key"))))
        if not entry:
            continue
        for q in choice_candidates(path,skill,lesson):
            # Distractors must not establish relevance; look at the question and correct answer.
            actual=relevant_words(q["prompt"]+" "+q["answer"])
            matches={order:sorted(actual & words) for order,words in objective_terms.items()
                     if actual & words}
            title_hits=sorted(actual & title_terms)
            if not matches:
                continue
            q["objective_word_evidence"]=matches
            q["lesson_title_word_evidence"]=title_hits
            q["topic_link_status"]="existing" if entry["explicit_link"] else "review_suggestion"
            q["candidate_score"]=3*max(map(len,matches.values()))+sum(map(len,matches.values()))+2*len(title_hits)+2*entry["explicit_link"]
            pool.append(q)
    # Existing catch-up questions can fill gaps but never prove semantic alignment.
    for q in catchup_choice_candidates(lesson):
        actual=relevant_words(q["prompt"]+" "+q["answer"])
        matches={order:sorted(actual & words) for order,words in objective_terms.items() if actual & words}
        title_hits=sorted(actual & title_terms)
        if not matches:
            continue
        q["objective_word_evidence"]=matches
        q["lesson_title_word_evidence"]=title_hits
        q["topic_link_status"]="same_lesson_catchup"
        q["candidate_score"]=3*max(map(len,matches.values()))+sum(map(len,matches.values()))+2*len(title_hits)
        pool.append(q)
    def prepare_supplement(raw):
        q=dict(raw)
        order=q["objective_order"]
        assert order in objective_terms,(lesson,q["id"],order)
        assert len(q["options"])==3 and len(set(q["options"]))==3 and q["answer"] in q["options"]
        assert norm(q["prompt"]) and norm(q["explanation"])
        q["options"]=list(q["options"])
        seed=int(hashlib.sha256((lesson+":"+q["id"]).encode()).hexdigest()[:16],16)
        random.Random(seed).shuffle(q["options"])
        q.update({"bank_path":SUPPLEMENT_PATH,"skill_id":"supplement-"+lesson,"skill_title":"Supplemental knowledge review",
                  "objective_word_evidence":{order:sorted(relevant_words(q["prompt"]+" "+q["answer"]) & objective_terms[order])},
                  "explicit_objective_order":order,"topic_link_status":"authored_supplement_review",
                  "lesson_title_word_evidence":[],"candidate_score":0})
        return q
    remaining=set(objective_terms)
    selected=[]
    seen=set()
    # Reserve a place for each authored question targeting a known alignment gap.
    for raw in supplements.get(lesson,[]):
        if not raw.get("priority_for_alignment"):
            continue
        q=prepare_supplement(raw)
        key=norm(q["prompt"]).casefold()
        assert key not in seen and len(selected)<10,(lesson,q["id"])
        selected.append(q)
        seen.add(key)
        remaining-=set(q["objective_word_evidence"])
    while pool and len(selected)<10:
        pool.sort(key=lambda q:(-len(remaining & set(q["objective_word_evidence"])),
                                q["topic_link_status"]=="same_lesson_catchup",
                                -q["candidate_score"],q["bank_path"],q["id"]))
        q=pool.pop(0)
        key=norm(q["prompt"]).casefold()
        if key in seen:
            continue
        selected.append(q)
        seen.add(key)
        remaining-=set(q["objective_word_evidence"])
    # Use remaining authored questions only for vacant slots.
    for raw in supplements.get(lesson,[]):
        if len(selected)==10:
            break
        if raw.get("priority_for_alignment"):
            continue
        q=prepare_supplement(raw)
        key=norm(q["prompt"]).casefold()
        assert key not in seen,(lesson,q["id"],"duplicate prompt")
        selected.append(q)
        seen.add(key)
        remaining-=set(q["objective_word_evidence"])
    coverage=[{"order":r["objective_order"],"text":r["objective_text"],
               "candidate_questions":[q["id"] for q in selected if r["objective_order"] in q["objective_word_evidence"]]}
              for r in objectives]
    return {"status":"draft_requires_semantic_review","questions":selected,"objective_evidence":coverage,
            "unmatched_objective_orders":sorted(remaining),"pool_size":len({norm(q["prompt"]).casefold() for q in selected+pool})}


def resolve_all():
    tables={name:load_rows(name+".csv") for name in ("lessons","objectives","new_learning","vocabulary","visual_assets")}
    banks,total,catalogue=bank()
    supplement_source=json.loads((ROOT/SUPPLEMENT_PATH).read_text(encoding="utf-8"))
    assert supplement_source["status"]=="review_only"
    supplements=supplement_source["lessons"]
    assert set(supplements)<=set(IDS)-PROTECTED
    assert len({q["id"] for qs in supplements.values() for q in qs})==sum(len(qs) for qs in supplements.values())
    for lesson in IDS:
        if lesson in PROTECTED:
            yield {"lesson_id":lesson,"status":"protected_existing_print_unchanged"}
            continue
        meta=tables["lessons"][lesson]
        assert len(meta)==1 and meta[0]["route_status"]=="mapped",lesson
        meta=meta[0]
        objectives=ordered(tables["objectives"][lesson],"objective_order")
        knowledge=ordered(tables["new_learning"][lesson],"stage_order")
        vocab=ordered(tables["vocabulary"][lesson],"term_order")
        assert objectives and all(norm(r["objective_text"]) for r in objectives),lesson
        assert vocab and all(norm(r["term"]) and norm(r["definition"]) for r in vocab),lesson
        complete=[r for r in knowledge if norm(r["stage_title"]) and norm(r["teaching_text"])]
        assert complete,lesson
        # Preserve original examples and indentation; collapse exact repeated
        # examples only, because stages can share the same code listing.
        examples_seen=set()
        reading=[]
        for row in knowledge:
            example=row.get("worked_text_example","")
            key=norm(example)
            show=bool(key and key not in examples_seen)
            if show:examples_seen.add(key)
            if not norm(row["teaching_text"]) and not show:
                continue
            reading.append({"order":row["stage_order"],"title":row["stage_title"],"text":row["teaching_text"],
                            "example":example if show else "",
                            "visual_dependency":row.get("visual_dependency",""),
                            "source_path":row["source_path"]})
        visuals=[{"id":v["asset_id"],"label":v["label"],"type":v["asset_type"],
                  "locator":v["locator"],"source_path":v["source_path"]}
                 for v in tables["visual_assets"][lesson] if v["phase"]=="new-learning"]
        links=banks[lesson]
        questions=select_questions(links,lesson)
        mapping_review=mapping_candidates(catalogue,links,meta,objectives,lesson)
        draft_mcq=draft_question_set(catalogue,mapping_review,objectives,meta,lesson,supplements)
        blockers=[]
        incomplete_review=[]
        for row in knowledge:
            if row in complete:
                continue
            reference="shared reference outside stages" in row.get("source_note","")
            if norm(row.get("worked_text_example","")):
                kind="example_only"
            elif reference and norm(row.get("visual_dependency","")):
                kind="visual_reference_panel"
            else:
                kind="source_check_required"
            incomplete_review.append({"order":row["stage_order"],"title":row["stage_title"],
                                      "kind":kind,"reference_panel":reference,
                                      "source_path":row["source_path"],"source_note":row.get("source_note","")})
        if any(r["kind"]=="source_check_required" for r in incomplete_review):
            blockers.append("incomplete_new_learning_rows")
        if visuals or any(r["visual_dependency"] for r in reading):
            blockers.append("visual_selection_and_render_review")
        if len(questions)!=10:
            blockers.append("ten_question_mapping_required")
        else:
            # Bank lesson numbers may be stale after changes to the scheme of
            # work. Explicit mapping is a candidate, not semantic approval.
            blockers.append("mcq_objective_alignment_review")
        yield {"lesson_id":lesson,"status":"review_only","title":meta["hub_title"],
               "spec":meta["hub_spec_ref"],"year":meta["year_group"],"source_path":meta["source_path"],
               "objectives":[{"order":r["objective_order"],"text":r["objective_text"]} for r in objectives],
               "knowledge":reading,"vocabulary":[{"order":r["term_order"],"term":r["term"],"definition":r["definition"]} for r in vocab],
               "blank_knowledge_orders":[r["stage_order"] for r in knowledge if r not in complete],
               "incomplete_source_review":incomplete_review,
               "visual_references":visuals,"linked_skills":[{"bank_path":p,"id":s.get("id",s.get("key")),"title":s["title"]} for p,s in links],
               "questions":questions,"draft_mcq":draft_mcq,"mapping_review":mapping_review,"blockers":blockers,"mastery_target":8,"bank_question_total":total}

def render(payload,out):
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,KeepTogether
    import fitz
    fontdir=Path("/usr/share/fonts/truetype/dejavu")
    if "Guide" not in pdfmetrics.getRegisteredFontNames():
        for name,file in (("Guide","DejaVuSans.ttf"),("GuideBold","DejaVuSans-Bold.ttf"),("GuideMono","DejaVuSansMono.ttf")):
            pdfmetrics.registerFont(TTFont(name,str(fontdir/file)))
        pdfmetrics.registerFontFamily("Guide",normal="Guide",bold="GuideBold")
    styles={
      "title":ParagraphStyle("title",fontName="GuideBold",fontSize=18,leading=23,spaceAfter=8,textColor=colors.HexColor("#17212b")),
      "section":ParagraphStyle("section",fontName="GuideBold",fontSize=12,leading=16,spaceBefore=12,spaceAfter=5,keepWithNext=True),
      "body":ParagraphStyle("body",fontName="Guide",fontSize=9.5,leading=13,spaceAfter=5),
      "small":ParagraphStyle("small",fontName="Guide",fontSize=8.5,leading=11,spaceAfter=4),
      "question":ParagraphStyle("question",fontName="GuideBold",fontSize=9.5,leading=12,spaceBefore=7,spaceAfter=3),
      "option":ParagraphStyle("option",fontName="Guide",fontSize=9,leading=11.5,leftIndent=11,spaceAfter=2),
      "example":ParagraphStyle("example",fontName="GuideMono",fontSize=8,leading=10,spaceAfter=5),
    }
    def safe(t):
        return html.escape(str(t)).replace("\n","<br/>")
    def p(t,style="body"):
        return Paragraph(safe(t),styles[style])
    def bold_pair(a,b):
        return Paragraph("<b>"+safe(a)+"</b> — "+safe(b),styles["body"])
    def page(canvas,doc):
        w,h=A4
        canvas.setFont("Guide",8)
        canvas.setFillColor(colors.HexColor("#333333"))
        canvas.drawString(36,h-23,"RHS COMPUTING  |  OCR H446  |  LESSON "+payload["lesson_id"])
        canvas.drawRightString(w-36,h-23,"REVIEW ONLY")
        canvas.line(36,h-30,w-36,h-30)
        canvas.drawString(36,20,"Year "+payload["year"]+"  |  "+payload["spec"])
        canvas.drawRightString(w-36,20,str(doc.page))
    def build(path,story):
        SimpleDocTemplate(str(path),pagesize=A4,leftMargin=36,rightMargin=36,topMargin=42,bottomMargin=35,
                          title="H446 "+payload["lesson_id"]+" "+payload["title"]).build(story,onFirstPage=page,onLaterPages=page)
        with fitz.open(path) as doc:
            assert len(doc)>0
            for pg in doc:
                assert round(pg.rect.width)==595 and round(pg.rect.height)==842
                for word in pg.get_text("words"):
                    assert 0<=word[0]<=word[2]<=pg.rect.width and 0<=word[1]<=word[3]<=pg.rect.height
            return len(doc)
    story=[p(payload["title"],"title"),p("Lesson reading and revision · "+payload["spec"],"small"),p("Learning objectives","section")]
    story.extend(p("• "+r["text"]) for r in payload["objectives"])
    story.append(p("Essential knowledge","section"))
    for item in payload["knowledge"]:
        if norm(item["text"]):
            story.append(bold_pair(item["title"],item["text"]) if norm(item["title"]) else p(item["text"]))
        elif norm(item["title"]):
            story.append(p(item["title"],"section"))
        if item["example"]:
            story.append(p(item["example"],"example"))
    story.append(p("Key vocabulary","section"))
    story.extend(bold_pair(r["term"],r["definition"]) for r in payload["vocabulary"])
    if "visual_selection_and_render_review" in payload["blockers"]:
        story.append(p("Review draft: consult the original lesson's New Learning diagrams; printable visual selection is not yet verified.","small"))
    if "incomplete_new_learning_rows" in payload["blockers"]:
        story.append(p("Review draft: some shared New Learning records require source checking.","small"))
    # Reading-only PDF: keep knowledge-check candidates and answer metadata
    # in the review JSON for later online integration, never in the pupil print.
    answer_pages=0
    path=out/(payload["lesson_id"]+"-guide.pdf")
    pages=build(path,story)
    return {"guide_pages":pages,"answer_pages":answer_pages}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--out",required=True,type=Path)
    parser.add_argument("--render",action="store_true")
    parser.add_argument("--pilot",nargs="*",help="Optional IDs to render; source audit always covers full course")
    args=parser.parse_args()
    out=args.out.resolve()
    assert out.is_relative_to(ROOT/"build"),"Review output must stay under build/"
    out.mkdir(parents=True,exist_ok=True)
    records=[]
    counts=Counter()
    for payload in resolve_all():
        lesson=payload["lesson_id"]
        if lesson in PROTECTED:
            records.append(payload)
            counts["protected"]+=1
            continue
        counts["reading_sources"]+=1
        counts["explicit_bank_link"]+=bool(payload["linked_skills"])
        review=payload["mapping_review"]
        counts["unlinked_with_suggestions"]+=not review["existing_links"] and bool(review["suggestions"])
        counts["unlinked_without_suggestions"]+=not review["existing_links"] and not review["suggestions"]
        counts["linked_without_shared_spec"]+=bool(review["existing_links"]) and not any(x["same_spec_reference"] for x in review["existing_links"])
        counts["ten_text_mcq_candidates"]+=len(payload["questions"])==10
        draft=payload["draft_mcq"]
        counts["draft_ten_question_sets"]+=len(draft["questions"])==10
        counts["draft_sets_using_catchup"]+=any(q.get("topic_link_status")=="same_lesson_catchup" for q in draft["questions"])
        counts["draft_catchup_questions"]+=sum(q.get("topic_link_status")=="same_lesson_catchup" for q in draft["questions"])
        counts["draft_supplemental_questions"]+=sum(q.get("topic_link_status")=="authored_supplement_review" for q in draft["questions"])
        counts["draft_priority_alignment_questions"]+=sum(bool(q.get("priority_for_alignment")) for q in draft["questions"])
        counts["draft_sets_using_supplements"]+=any(q.get("topic_link_status")=="authored_supplement_review" for q in draft["questions"])
        counts["draft_ten_with_all_objective_evidence"]+=len(draft["questions"])==10 and not draft.get("unmatched_objective_orders",[])
        counts["draft_special_case_review"]+=draft["status"]=="special_case_review"
        counts["draft_less_than_ten"]+=draft["status"]!="special_case_review" and len(draft["questions"])<10
        counts["nonprose_source_lessons"]+=bool(payload["blank_knowledge_orders"])
        counts["incomplete_knowledge_rows"]+="incomplete_new_learning_rows" in payload["blockers"]
        counts["visual_review"]+="visual_selection_and_render_review" in payload["blockers"]
        for kind in ("example_only","visual_reference_panel","source_check_required"):
            counts[kind+"_rows"]+=sum(r["kind"]==kind for r in payload["incomplete_source_review"])
        record={"lesson_id":lesson,"title":payload["title"],"status":"review_only","questions":len(payload["questions"]),
                "blockers":payload["blockers"],"linked_skills":payload["linked_skills"],
                "incomplete_source_review":payload["incomplete_source_review"],
                "mapping_review":payload["mapping_review"],
                "draft_mcq_summary":{"status":draft["status"],"question_count":len(draft["questions"]),
                                     "objective_evidence":draft["objective_evidence"],
                                     "unmatched_objective_orders":draft.get("unmatched_objective_orders",[])}}
        (out/(lesson+".json")).write_text(json.dumps(payload,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
        if args.render and (args.pilot is None or lesson in args.pilot):
            try:
                record.update(render(payload,out))
                counts["pdf_generated"]+=1
                counts["guide_at_most_two_pages"]+=record["guide_pages"]<=2
            except Exception as exc:
                record["render_error"]=repr(exc)
                counts["render_failed"]+=1
        records.append(record)
    assert len(records)==300 and counts["reading_sources"]==298 and counts["protected"]==2
    manifest={"status":"review_only","counts":dict(counts),"records":records}
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    print("H446_PRINT_GUIDE_SUMMARY "+json.dumps(dict(counts),sort_keys=True))
    for r in records:
        if "render_error" in r:print("H446_PRINT_GUIDE_ERROR "+json.dumps(r))
    assert not counts["render_failed"]

if __name__=="__main__":
    main()
