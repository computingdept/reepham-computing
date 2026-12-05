#!/usr/bin/env python3
"""Read-only J277/H446 lab-placement audit. Run from the repository checkout.

Source-only: python3 scripts/audit-skills-placement.py
Rendered:    python3 scripts/audit-skills-placement.py --url http://localhost:8000
Rendered mode requires Python Playwright and a locally installed Chromium.
"""
import argparse
from collections import Counter
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PHASES = {"do-now", "objectives", "new-learning", "i-do", "we-do",
          "you-do", "key-vocab", "key-vocabulary", "vocabulary", "exit-ticket", "exit"}
VOID = set("area base br col embed hr img input link meta param source track wbr".split())

class Lesson(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.stack, self.phases, self.links, self.examples = [], set(), [], Counter()
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        phase = self.stack[-1][1] if self.stack else None
        example = self.stack[-1][2] if self.stack else None
        if a.get("id") in PHASES:
            phase, example = a["id"], None
            self.phases.add(phase)
        classes = set((a.get("class") or "").split())
        if phase == "we-do" and "wedo-example" in classes:
            self.examples[phase] += 1
            example = self.examples[phase]
        if tag in ("a", "iframe", "button"):
            href = a.get("href") or a.get("src") or a.get("data-url") or ""
            url = urlsplit(href)
            is_lab = ("skill-wedo-launch" in classes
                      or re.search(r"(?:^|/)exercise/", url.path)
                      or re.search(r"(?:^|/)revision/.*lab", url.path, re.I)
                      or re.search(r"(?:^|/)lab/", url.path))
            if is_lab:
                query = parse_qs(url.query)
                guided = (query.get("classroom") == ["1"] or query.get("model") == ["1"])
                self.links.append((phase, example, tag, href, guided))
        if tag not in VOID:
            self.stack.append((tag, phase, example))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

def check(html):
    lesson = Lesson(html)
    if not {"we-do", "you-do"} <= lesson.phases:
        return "REVIEW_ROUTE", ["generated, specialist or incomplete phase markup"]
    problems = []
    launches = []
    for phase, example, tag, href, guided in lesson.links:
        if phase == "you-do":
            problems.append("YOU_DO_LAB " + href)
        elif phase == "we-do" and not guided:
            launches.append(href)
            if example is not None and example < lesson.examples["we-do"]:
                problems.append("NOT_FINAL_WE_DO_EXAMPLE " + href)
        elif phase not in ("we-do", "i-do", "new-learning"):
            problems.append("REVIEW_OTHER_PHASE " + str(phase) + " " + href)
        elif not guided and phase in ("i-do", "new-learning"):
            problems.append("REVIEW_TEACHER_OR_STUDENT_LINK " + phase + " " + href)
    for href, count in Counter(launches).items():
        if count > 1:
            problems.append("REVIEW_DUPLICATE_LAUNCH " + href)
    if problems:
        return "FLAG", problems
    if not launches:
        return "NO_DIRECT_STUDENT_LAB", []
    return "PLACEMENT_OK", []

def routes():
    for course in ("j277", "h446"):
        hub = (ROOT / (course + "-hub.html")).read_text(encoding="utf-8")
        ids = sorted(set(re.findall(r"lessons/" + course + r"/lesson-(\d{3})", hub)))
        for lesson in ids:
            yield course, lesson, "lessons/%s/lesson-%s/index.html" % (course, lesson)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--url", help="Local preview origin for rendered audit")
    ap.add_argument("--all", action="store_true", help="Print every lesson, including clean cases")
    args = ap.parse_args()
    playwright = browser = page = None
    if args.url:
        try:
            from playwright.sync_api import sync_playwright
            playwright = sync_playwright().start()
            browser = playwright.chromium.launch()
            page = browser.new_page()
        except Exception as exc:
            ap.exit(2, "Rendered audit unavailable: %s\n" % exc)
    counts = Counter()
    try:
        for course, number, path in routes():
            try:
                if page:
                    response = page.goto(args.url.rstrip("/") + "/" + path, wait_until="domcontentloaded", timeout=20000)
                    if response and not response.ok:
                        raise RuntimeError("HTTP %s" % response.status)
                    try:
                        page.wait_for_selector("#we-do, #you-do", state="attached", timeout=4000)
                        page.wait_for_load_state("networkidle", timeout=4000)
                    except Exception:
                        pass
                    html = page.content()
                else:
                    html = (ROOT / path).read_text(encoding="utf-8")
                status, notes = check(html)
            except Exception as exc:
                status, notes = "ERROR", [str(exc)]
            counts[(course, status)] += 1
            if args.all or status in ("FLAG", "ERROR", "REVIEW_ROUTE"):
                print(course.upper(), number, status, *notes, sep=" | ", flush=True)
    finally:
        if browser:
            browser.close()
        if playwright:
            playwright.stop()
    print("\nMode:", "rendered" if page else "source only")
    for course in ("j277", "h446"):
        print(course.upper(), "mapped routes:", sum(n for (c, _), n in counts.items() if c == course))
        for (c, status), n in sorted(counts.items()):
            if c == course:
                print(" ", status, n)
    print("NO_DIRECT_STUDENT_LAB is not a failure or proof that a suitable mapping exists.")
    print("REVIEW_ROUTE and source-only generated content require rendered/specialist review.")
    print("This screens explicit links, not arbitrary JavaScript-generated actions or pedagogical suitability.")
    return int(any(status in ("FLAG", "ERROR") for (_, status) in counts))

if __name__ == "__main__":
    raise SystemExit(main())
