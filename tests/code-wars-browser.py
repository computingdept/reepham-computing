"""Standalone Code Wars browser-content regression. No network or student data.
Optional dependencies: Python Playwright and Chromium.
Run from the repository root: python tests/code-wars-browser.py
Set CODE_WARS_CHROMIUM to a system Chromium executable if required.
Loads the checked-out HTML directly, so URL/deployment/reload are not tested.
"""
import os
from pathlib import Path
from time import perf_counter
from playwright.sync_api import sync_playwright, expect

HTML = (Path(__file__).resolve().parents[1] / "demos/code-wars/index.html").read_text(encoding="utf-8")
solutions = [
    'n=int(input("Pens"))\nprint(n*2)',
    'h=int(input("Height"))\nif h<120 then\nprint("Too short")\nelse\nprint("Allowed")\nendif',
    'done=false\ni=0\ntotal=0\nwhile done==false\ntotal=total+int(input("Goals"))\ni=i+1\nif i==5 then\ndone=true\nendif\nendwhile\nprint(total)',
    'array a=[8,3,6,1,9]\ni=0\ndo\nprint(a[i])\ni=i+1\nuntil i==5',
    'code=input("Code")\nn=0\nfor i=0 to code.length-1\nc=code.substring(i,1)\nif c>="0" AND c<="9" then\nn=n+1\nendif\nnext i\nif code.length==6 AND code.left(1)=="L" AND n>=2 then\nprint("Valid")\nelse\nprint("Invalid")\nendif',
]
wrong = [
    'n=int(input("Pens"))\nprint(n*3)',
    'h=int(input("Height"))\nif h>120 then\nprint("Allowed")\nelse\nprint("Too short")\nendif',
    'while true\nendwhile',
    'print(8)\nprint(3)\nprint(6)\nprint(1)\nprint(9)',
    'code=input("Code")\nprint("Valid")',
]
checks, errors, failures = [], [], []

def check(name, fn):
    try:
        fn()
        checks.append(name)
        print("PASS", name, flush=True)
    except Exception as exc:
        failures.append((name, str(exc)))
        print("FAIL", name, str(exc), flush=True)

def eq(a, b):
    assert a == b, (a, b)

def open_page(browser, viewport):
    page = browser.new_page(viewport=viewport)
    page.set_default_timeout(4000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_content(HTML)
    return page

def gameplay(browser, label, size):
    page = open_page(browser, size)
    L = lambda id: page.locator("#" + id)
    check(label+" initial lobby", lambda: expect(L("intro")).to_be_visible())
    check(label+" no horizontal overflow lobby", lambda: eq(page.evaluate("document.documentElement.scrollWidth <= innerWidth"), True))
    L("start").click()
    check(label+" starts at stage 1", lambda: expect(L("ref")).to_contain_text("Stage 1 / 5"))
    check(label+" initial score", lambda: expect(L("score")).to_have_text("0"))
    check(label+" initial locks", lambda: eq(page.locator(".stage.locked").count(), 4))
    check(label+" no horizontal overflow game", lambda: eq(page.evaluate("document.documentElement.scrollWidth <= innerWidth"), True))
    for i, (correct, bad, points) in enumerate(zip(solutions, wrong, [50,125,250,450,750])):
        L("editor").fill(bad)
        start = perf_counter()
        L("run").click()
        dt = perf_counter()-start
        check(f"{label} stage {i+1} wrong answer stays active", lambda: expect(L("next")).to_be_hidden())
        check(f"{label} stage {i+1} no score for wrong answer", lambda: expect(L("score")).to_have_text(str([0,50,125,250,450][i])))
        check(f"{label} stage {i+1} retry available", lambda: expect(L("run")).to_be_enabled())
        check(f"{label} stage {i+1} bounded run < 2s ({dt:.3f}s)", lambda: eq(dt<2, True))
        L("editor").fill(correct)
        L("run").click()
        if i<4:
            check(f"{label} stage {i+1} score awarded", lambda: expect(L("score")).to_have_text(str(points)))
            check(f"{label} stage {i+1} next unlocked", lambda: expect(L("next")).to_be_visible())
            check(f"{label} stage {i+1} duplicate submission disabled", lambda: expect(L("run")).to_be_disabled())
            L("next").click()
            check(f"{label} stage {i+2} next loaded", lambda: expect(L("ref")).to_contain_text(f"Stage {i+2} / 5"))
        else:
            check(label+" results visible", lambda: expect(L("results")).to_be_visible())
            check(label+" 750 points", lambda: expect(L("finalscore")).to_have_text("750 / 750"))
            check(label+" 5 stages", lambda: expect(L("finalcleared")).to_have_text("5 / 5"))
            check(label+" 10 attempts", lambda: expect(L("finalattempts")).to_have_text("10"))
    page.close()

def countdown(browser):
    page = open_page(browser, {"width":1440,"height":900})
    L = lambda id: page.locator("#"+id)
    page.clock.install()
    L("start").click()
    page.clock.fast_forward(540000)
    check("timer one minute", lambda: expect(L("clock")).to_have_text("01:00"))
    check("timer warning", lambda: expect(L("battle-message")).to_contain_text("One minute left"))
    page.clock.fast_forward(60000)
    check("time expiry", lambda: expect(L("results")).to_be_visible())
    check("expiry no points", lambda: expect(L("finalscore")).to_have_text("0 / 750"))
    page.close()

def teacher(browser):
    page = open_page(browser, {"width":1280,"height":720})
    L = lambda id: page.locator("#"+id)
    page.clock.install()
    L("teacher-open").click()
    check("teacher lobby visible", lambda: expect(L("teacher")).to_be_visible())
    L("teacher-size").select_option(label="12")
    check("teacher 12 simulated learners", lambda: expect(L("teacher-count")).to_have_text("12"))
    L("teacher-speed").select_option("10")
    L("teacher-start").click()
    check("teacher live state", lambda: expect(L("teacher-status")).to_contain_text("BATTLE LIVE"))
    page.clock.fast_forward(30000)
    check("teacher countdown at halfway", lambda: expect(L("teacher-clock")).to_have_text("05:00"))
    L("teacher-detail-toggle").click()
    check("teacher diagnostics", lambda: expect(L("teacher-private")).to_be_visible())
    L("teacher-project").click()
    check("projection hides diagnostics", lambda: expect(L("teacher-private")).to_be_hidden())
    page.clock.fast_forward(30000)
    check("teacher expires", lambda: expect(L("teacher-status")).to_have_text("BATTLE COMPLETE"))
    check("teacher winner visible", lambda: expect(L("teacher-winner")).to_be_visible())
    L("teacher-reset").click()
    check("teacher reset", lambda: expect(L("teacher-status")).to_contain_text("LOBBY"))
    page.close()

if __name__ == "__main__":
    with sync_playwright() as p:
        kwargs = {"headless":True}
        if os.environ.get("CODE_WARS_CHROMIUM"):
            kwargs["executable_path"] = os.environ["CODE_WARS_CHROMIUM"]
        browser = p.chromium.launch(**kwargs)
        try:
            gameplay(browser, "desktop", {"width":1440,"height":900})
            gameplay(browser, "mobile", {"width":390,"height":844})
            countdown(browser)
            teacher(browser)
        finally:
            browser.close()
    print("SUMMARY", len(checks), "passed", len(failures), "failed", "page errors", errors)
    if failures or errors or len(checks)!=105:
        raise SystemExit(1)
