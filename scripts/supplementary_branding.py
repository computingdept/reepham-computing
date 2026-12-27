"""Restricted branding migration for J277/H446 supplementary lesson pages."""
from pathlib import Path
import re
import argparse
import json

parser = argparse.ArgumentParser()
parser.add_argument('--apply', action='store_true')
args = parser.parse_args()
rules = [
    (re.compile(rb'(<title>[^<]*?)(?:RHS Computing|RHSC|Synergy Assist)(?=</title>)'), rb'\1Synergy Computing'),
    (re.compile(rb'(<strong>)(?:RHS Computing|Synergy Assist)(?= \xc2\xb7 (?:Catch [Uu]p|Independent Lesson))'), rb'\1Synergy Computing'),
    (re.compile(rb'(<header><span><span class="cs">CS</span> )(?:RHS COMPUTING|SYNERGY ASSIST)(?= / OCR )'), rb'\1SYNERGY COMPUTING'),
]
report = {}
for course in ('j277', 'h446'):
    root = Path('lessons') / course
    pages = sorted(p for p in root.glob('lesson-*/*.html')
                   if re.fullmatch(r'lesson-\d{3}', p.parent.name)
                   and p.name in ('learn.html', 'independent.html'))
    if not pages:
        raise SystemExit(f'No supplementary pages found for {course}')
    stats = {'inspected': len(pages), 'changed': [], 'unclassified': []}
    for path in pages:
        original = path.read_bytes()
        updated = original
        for pattern, replacement in rules:
            updated = pattern.sub(replacement, updated)
        remaining = re.findall(rb'RHS Computing|RHS COMPUTING|Synergy Assist|SYNERGY ASSIST|Reepham High School|RHSC(?=</title>)', updated)
        if remaining:
            stats['unclassified'].append({'path': str(path), 'matches': [x.decode() for x in remaining]})
        if updated != original:
            stats['changed'].append(str(path))
            if args.apply:
                path.write_bytes(updated)
    report[course] = stats
print(json.dumps(report, indent=2))
