"""Independent execution audit for H446 trace answers.

Run from the repository root with .NET 8 and Python 3.
Instrumentation affects temporary copies only. Expected rows are read from
the database solely for the final comparison, not to generate trace output.
"""
import json
import pathlib
import subprocess
import tempfile

BANK = pathlib.Path("data/database/coding_lab/h446-pilot.json")
PREFIX = "TRACE\t"

def literal(value):
    return json.dumps(value, ensure_ascii=False)

def emit(*expressions):
    return 'Console.WriteLine("TRACE\\t" + string.Join("\\t", new object[] { ' + ", ".join(expressions) + ' }));'

def row(label, *expressions):
    return emit(literal(label), *expressions)

def replace(code, old, new):
    if code.count(old) != 1:
        raise ValueError(f"Instrumentation anchor not unique: {old!r}")
    return code.replace(old, new, 1)

def after(code, anchor, statement):
    return replace(code, anchor, anchor + "\n        " + statement)

def main(code, body):
    marker = "static void Main()"
    if code.count(marker) != 1:
        raise ValueError("Unexpected Main signature")
    return code.split(marker)[0] + marker + "\n    {\n" + body + "\n    }\n}\n"

def instrument(number, code):
    stdin = ""
    if number == 1:
        stdin = "4\n7\n2\n"
        code = after(code, "int total = 0;", row("Before", literal("—"), "total"))
        code = after(code, "total += score;", emit("i+1", "score", "total"))
    elif number == 2:
        stdin = "42\n"
        code = after(code, "result = i;", emit("i", "ids[i]", "result"))
        code = replace(code, "                break;\n            }", "                break;\n            }\n            " + emit("i", "ids[i]", "result"))
    elif number == 3:
        stdin = "3\n"
        code = replace(code, "if (n == 0) return 1;\n        return n * Factorial(n - 1);",
            'if (n == 0) { ' + row("Factorial(0)", "1") + ' return 1; }\n'
            '        int result = n * Factorial(n - 1);\n        ' +
            emit('"Factorial(" + n + ")"', "result") + "\n        return result;")
    elif number == 4:
        body = [row("Initial", "front", "rear", "count")]
        for label, call in [("Enqueue 10","Enqueue(10)"),("Enqueue 20","Enqueue(20)"),("Enqueue 30","Enqueue(30)"),("Dequeue","Dequeue()"),("Enqueue 40","Enqueue(40)")]:
            body += [call + ";", row(label, "front", "rear", "count")]
        code = main(code, "\n".join(body))
    elif number == 5:
        code = after(code, 'Player sam = new Player("Sam", 100);', row("Construct","alex.GetHealth()","sam.GetHealth()"))
        code = after(code, "alex.TakeDamage(20);", row("alex.TakeDamage(20)","alex.GetHealth()","sam.GetHealth()"))
    elif number == 6:
        code = main(code, "\n".join(["Wallet w = new Wallet(50);",row("Construct",literal("—"),"w.GetBalance()"),
            "bool result = w.Spend(20);",row("Spend(20)","result","w.GetBalance()"),
            "result = w.Spend(60);",row("Spend(60)","result","w.GetBalance()")]))
    elif number == 7:
        code = replace(code, "Console.WriteLine(order.Charge());",
            emit("typeof(Delivery).Name","order.GetType().Name","order.Charge()"))
    elif number == 8:
        code = after(code, "private bool onLoan;", 'public string AuditState() { return onLoan ? "On loan" : "Available"; }')
        body = ["Library lib = new Library();", "Book a = new Book(1), b = new Book(2);", "lib.Add(a); lib.Add(b);", "bool result;"]
        for label, call in [("Borrow 1","BorrowById(1)"),("Borrow 1","BorrowById(1)"),("Borrow 99","BorrowById(99)"),("Borrow 2","BorrowById(2)"),("Return 1","ReturnById(1)")]:
            body += ["result = lib." + call + ";",row(label,"result","a.AuditState()","b.AuditState()")]
        code = main(code, "\n".join(body))
    elif number == 9:
        stdin = "15\n"
        code = after(code, "bool valid = int.TryParse(text, out int age) && age >= 0 && age <= 120;", row("After validation","age","valid",literal("—")))
        code = after(code, 'string category = "Invalid";', row("After initial category","age","valid","category"))
        code = replace(code, "Console.WriteLine(category);",row("After selection","age","valid","category")+"\n        Console.WriteLine(category);")
    elif number == 10:
        stdin = "5\n"
        code = after(code, "int score = int.Parse(Console.ReadLine());",row("Read score","score",literal("—")))
        code = after(code, "int doubled = DoubleValue(score);",row("DoubleValue returns","score","doubled"))
        code = after(code, "AddBonus(ref score);",row("AddBonus returns","score","doubled"))
    elif number == 11:
        stdin = "21\n"
        code = after(code, "int low = 0, high = values.Length - 1, result = -1;", "int comparison = 0;")
        code = after(code, "int mid = low + (high - low) / 2;",emit("++comparison","low","high","mid","values[mid]"))
    elif number == 12:
        body = [row("Initial",literal("—"),"top")]
        for call in ["Push(5)","Push(9)","Peek()","Pop()","Pop()","Pop()"]:
            body.append(row(call,call,"top"))
        code = main(code, "\n".join(body))
    elif number == 13:
        code = after(code, "Counter south = new Counter(5);",row("Construct both","north.GetCount()","south.GetCount()"))
        code = replace(code, "north.Increment();\n        north.Increment();",
            "north.Increment();\n        "+row("north.Increment()","north.GetCount()","south.GetCount()")+
            "\n        north.Increment();\n        "+row("north.Increment()","north.GetCount()","south.GetCount()"))
    elif number == 14:
        body = ["Seat seat = new Seat();",row("Construct",literal("—"),"seat.IsReserved()")]
        for call in ["Reserve()","Reserve()","Cancel()","Cancel()"]:
            body.append(row(call,"seat."+call,"seat.IsReserved()"))
        code = main(code, "\n".join(body))
    elif number == 15:
        code = after(code, 'Pupil pupil = new Pupil("Alex", 12);',row("Construct pupil","pupil.GetName()","pupil.GetYearGroup()",literal("—")))
        code = replace(code,"Console.WriteLine(pupil.GetName());",row("pupil.GetName()","pupil.GetName()","pupil.GetYearGroup()","pupil.GetName()"))
        code = replace(code,"Console.WriteLine(pupil.GetYearGroup());",row("pupil.GetYearGroup()","pupil.GetName()","pupil.GetYearGroup()","pupil.GetYearGroup()"))
    elif number == 16:
        code = after(code,"int total = 0;",row("Before loop",literal("—"),literal("—"),"total")+"\n        int iteration = 0;")
        code = replace(code,"foreach (Shape shape in shapes)\n            total += shape.Area();",
            "foreach (Shape shape in shapes)\n        {\n            int area = shape.Area();\n            total += area;\n            "+
            emit('"Iteration " + (++iteration)',"shape.GetType().Name","area","total")+"\n        }")
    else:
        raise ValueError(f"No independent instrumentation for {number}")
    return code, stdin

def run():
    bank = json.loads(BANK.read_text())
    audited = [v for v in bank["implementations"] if 1 <= int(v["challenge_id"].split("-")[-1]) <= 16]
    assert len(audited) == 16
    rows = cells = 0
    with tempfile.TemporaryDirectory() as directory:
        p = pathlib.Path(directory)
        subprocess.run(["dotnet","new","console","--framework","net8.0","--output",directory], check=True)
        for v in audited:
            number = int(v["challenge_id"].split("-")[-1])
            f = v["source_fields"]
            code, stdin = instrument(number, f["code"])
            (p / "Program.cs").write_text(code)
            subprocess.run(["dotnet","build","--no-restore","-v","quiet"],cwd=p,check=True)
            result = subprocess.run(["dotnet","run","--no-build"],cwd=p,input=stdin,text=True,capture_output=True,check=True,timeout=10)
            observed = [line[len(PREFIX):].split("\t") for line in result.stdout.splitlines() if line.startswith(PREFIX)]
            expected = f["trace"]["rows"]
            assert observed == expected, (v["id"], observed, expected)
            rows += len(observed)
            cells += sum(len(row)-1 for row in observed)
            print(v["id"], "PASS", len(observed), "rows")
    print(f"Independent trace audit: {len(audited)} challenges, {rows} rows, {cells} answer cells")

if __name__ == "__main__":
    run()
