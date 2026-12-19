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
    elif number == 17:
        anchor = "                    swapped = true;\n                }\n            }"
        code = replace(code, anchor, "                    swapped = true;\n                }\n                if (end == a.Length - 1) " + emit("j",'string.Join(",",a)',"swapped") + "\n            }")
    elif number == 18:
        code = after(code, "a[j + 1] = key;", emit("i","key",'string.Join(",",a)'))
    elif number == 19:
        trace = 'if (low == 0 && high == a.Length - 1) ' + emit("k","i","j",'string.Join(",",new ArraySegment<int>(temp,0,k))')
        code = after(code, "else temp[k++] = a[j++];", trace)
        for condition, append in [("i <= mid","temp[k++] = a[i++];"),("j <= high","temp[k++] = a[j++];")]:
            code = replace(code, "while ("+condition+") "+append, "while ("+condition+") { "+append+" "+trace+" }")
    elif number == 20:
        anchor = "                Swap(a, i, j);\n            }\n        }"
        trace = 'if (low == 0 && high == a.Length - 1) '
        code = replace(code, anchor, "                Swap(a, i, j);\n            }\n            "+trace+emit('"j = " + j',"i",'string.Join(",",a)')+"\n        }")
        code = after(code, "Swap(a, i + 1, high);", trace+row("Pivot swap","i",'string.Join(",",a)'))
    elif number == 21:
        code = after(code, "private Node head;", 'public string AuditHead() { return head == null ? "—" : head.Value.ToString(); }')
        body = ["IntList list = new IntList();",row("Initial","list.AuditHead()","list.Values()")]
        for call in ["AddFirst(4)","AddFirst(7)","RemoveFirst()"]:
            body += ["list."+call+";",row(call,"list.AuditHead()","list.Values()")]
        code = main(code,"\n".join(body))
    elif number == 22:
        code = replace(code, "public bool Contains(int value)\n    {", "public bool Contains(int value)\n    {\n        int visit = 0;")
        code = replace(code, "if (value == n.Value) return true;", emit("++visit","n.Value",'value == n.Value ? "Found" : value < n.Value ? "Left" : "Right"')+"\n            if (value == n.Value) return true;")
        code = replace(code, "Console.WriteLine(tree.Contains(7));", "")
    elif number == 23:
        code = after(code, "if (n.Right != null) pending.Enqueue(n.Right);", emit("n.Value",'pending.Count == 0 ? "empty" : string.Join(",",System.Linq.Enumerable.Select(pending,item => item.Value))','string.Join(",",result)'))
    elif number == 24:
        code = after(code, "result.Add(n.Value);", emit("result.Count","n.Value",'string.Join(",",result)'))
    elif number == 25:
        state = 'string.Join(",",Array.ConvertAll(dist,x => x == int.MaxValue ? "inf" : x.ToString()))'
        code = after(code, "dist[start] = 0;", row("Initial",state))
        code = replace(code, 'if (u == goal) return dist[u] + "|" + Path(prev, start, goal);',
            'if (u == goal) { '+emit("u",state)+' return dist[u] + "|" + Path(prev, start, goal); }')
        anchor = "                if (candidate < dist[v]) { dist[v] = candidate; prev[v] = u; }\n            }"
        code = after(code, anchor, emit("u",state))
    elif number == 26:
        code = after(code, "g[start] = 0;", "int selection = 0;")
        code = after(code, "closed[u] = true;", emit("++selection","u","g[u]","h[u]","g[u]+h[u]"))
    elif number == 27:
        code = replace(code, "class Program\n{", "class Program\n{\n    static int visit = 0;")
        code = after(code, "visited[r,c] = true;", emit("++visit","r","c","grid[r,c]"))
    elif number == 28:
        code = after(code, "int[] totals = new int[grid.GetLength(0)];", "int addition = 0;")
        code = replace(code, "totals[r] += grid[r,c];", "{ totals[r] += grid[r,c]; "+emit("++addition","r","c","totals[r]")+" }")
    elif number == 29:
        code = after(code, "private bool[] used = new bool[5];",
            'public string AuditTable() { return string.Join(",",System.Linq.Enumerable.Select(keys,(key,i) => used[i] ? key.ToString() : "?")); }')
        body = ["HashTable t = new HashTable();", "foreach (int key in new int[] {4,9,14}) { t.Add(key); "+emit("key","t.Find(key)","t.AuditTable()")+" }"]
        code = main(code,"\n".join(body))
    elif number == 30:
        code = after(code, "public Node Left, Right;", 'public string AuditName = "";')
        code = replace(code, "return 1 + Math.Max(left,right);",
            "int height = 1 + Math.Max(left,right);\n        "+emit("AuditName","left","right","height")+"\n        return height;")
        code = after(code, "root.Left.Right = new Node();", 'root.AuditName = "Root"; root.Left.AuditName = "L"; root.Right.AuditName = "R"; root.Left.Right.AuditName = "LR";')
    elif number == 31:
        body = ["Graph g = new Graph(4);",row("Initial","g.Neighbours(0)","g.Neighbours(1)")]
        for call in ["AddEdge(0,1)","AddEdge(0,2)","AddEdge(1,3)"]:
            body += ["g."+call+";",row(call,"g.Neighbours(0)","g.Neighbours(1)")]
        code = main(code,"\n".join(body))
    elif number == 32:
        code = after(code, "private int ownSize;", 'public string AuditName = "";')
        code = replace(code, "return total;",emit("AuditName","ownSize","total-ownSize","total")+"\n        return total;")
        code = replace(code, "a.Add(new Folder(4));", 'Folder grandchild = new Folder(4); grandchild.AuditName = "Grandchild"; a.Add(grandchild);')
        code = after(code, "root.Add(a); root.Add(b);", 'root.AuditName = "root"; a.AuditName = "a"; b.AuditName = "b";')
    elif number == 33:
        code = after(code, "int total = 0;", "int iteration = 0;")
        code = after(code, "total += int.Parse(line);", emit("++iteration","line","total"))
    elif number == 34:
        code = after(code, "int best = 0;", row("Initial","best","results[best].Score"))
        code = replace(code, "for (int i = 1; i < results.Length; i++)\n            if (results[i].Score > results[best].Score) best = i;",
            "for (int i = 1; i < results.Length; i++)\n        {\n            if (results[i].Score > results[best].Score) best = i;\n            "+emit('"i=" + i',"best","results[best].Score")+"\n        }")
    elif number == 35:
        code = after(code, "int count = input + 2;", row("Inside Calculate","count","Program.count"))
        code = replace(code, "Console.WriteLine(Calculate(value));", row("Initial",literal("—"),"count")+"\n        Console.WriteLine(Calculate(value));\n        "+row("After Calculate",literal("—"),"count"))
        code = after(code, "Increment();", row("After Increment",literal("—"),"count"))
    elif number == 36:
        code = after(code, "else result += ch;", emit("i","ch","result"))
    elif number == 37:
        code = after(code, "int mid = low + (high-low)/2;\n            checks++;", emit("checks","low","high","mid","checks"))
    elif number == 38:
        code = after(code, "Playlist p = new Playlist(), q = new Playlist();", row("Construct","p.Duration()","q.Duration()"))
        code = replace(code, "p.Add(a); p.Add(b); q.Add(a);", "\n        ".join(call+";\n        "+row(call,"p.Duration()","q.Duration()") for call in ["p.Add(a)","p.Add(b)","q.Add(a)"]))
    elif number == 39:
        code = main(code, "\n".join(["Thermostat t = new Thermostat();",row("Construct",literal("—"),"t.Temperature"),row("SetTemperature(25)","t.SetTemperature(25)","t.Temperature"),row("SetTemperature(35)","t.SetTemperature(35)","t.Temperature")]))
    elif number == 40:
        code = replace(code, "foreach (IAlert alert in alerts) Console.WriteLine(Send(alert));", "int iteration = 0;\n        foreach (IAlert alert in alerts) "+emit("++iteration","alert.GetType().Name","Send(alert)"))
    elif number == 41:
        code = after(code, "int[] totals = new int[stock.GetLength(0)];", "int step = 0;")
        code = replace(code, "totals[b] += stock[b,r,c];", "{ totals[b] += stock[b,r,c]; "+emit("++step","b","r","c","totals[b]")+" }")
    elif number == 42:
        code = after(code, "var position = start;", row("Initial","position.x","position.y"))
        code = replace(code, "foreach (var move in moves) position = Move(position, move);",
            "foreach (var move in moves) { position = Move(position, move); "+emit('"(" + move.dx + "," + move.dy + ")"',"position.x","position.y")+" }")
    elif number == 43:
        code = after(code, "int result = 1;", row("Initial","result","iterations"))
        code = after(code, "iterations++;", emit('"i=" + i',"result","iterations"))
    elif number == 44:
        code = main(code, "foreach (int n in new int[] {1,2,4,8}) { int[] counts = Counts(n); "+emit("n",*[f"counts[{i}]" for i in range(5)])+" }")
    elif number == 45:
        code = after(code, "if (!seen[v]) { seen[v] = true; pending.Enqueue(v); }",
            emit("u",'pending.Count == 0 ? "empty" : string.Join(",",pending)','string.Join(",",order)'))
        code = replace(code, "Console.WriteLine(g.RemoveEdge(0,1));\n        Console.WriteLine(g.Traverse(0));","")
    elif number == 46:
        code = after(code, "private Node head;", 'public string AuditHead() { return head == null ? "—" : head.Value.ToString(); }')
        body = ["IntList l = new IntList();"]
        for call in ["AddFirst(8)","AddFirst(4)","InsertAfter(4,6)","Remove(6)"]:
            if call.startswith("AddFirst"):
                body += ["l."+call+";",row(call,"l.AuditHead()","l.Values()",literal("—"))]
            else:
                body += ["bool result"+str(len(body))+" = l."+call+";",row(call,"l.AuditHead()","l.Values()","result"+str(len(body)))]
        code = main(code,"\n".join(body))
    elif number == 47:
        code = replace(code, "t.Delete(8);", row("Before deletion","t.Root()","t.InOrder()")+"\n        t.Delete(8);\n        "+row("After Delete(8)","t.Root()","t.InOrder()"))
    elif number == 48:
        body = ["HashTable t = new HashTable();"]
        for index, call in enumerate(["Add(4)","Add(9)","Add(14)","Remove(9)","Find(14)","Add(19)","Find(19)"]):
            result = "result"+str(index)
            body += ["var "+result+" = t."+call+";",row(call,"t.States()",result)]
        code = main(code,"\n".join(body))
    elif number == 49:
        stdin = "2\n3\n500\n"
        code = after(code, "int payment = int.Parse(Console.ReadLine());", row("After input","notebooks","pens","payment",literal("—"),literal("—")))
        code = after(code, "int total = notebooks * 125 + pens * 75;", row("After total","notebooks","pens","payment","total",literal("—")))
        code = after(code, "int change = payment - total;", row("After change","notebooks","pens","payment","total","change"))
    elif number == 50:
        stdin = "9\n45\n50\n"
        code = after(code, "int duration = int.Parse(Console.ReadLine());", row("After input","hour","minute","duration",literal("—"),literal("—"),literal("—")))
        code = after(code, "int arrival = (hour * 60 + minute + duration) % 1440;", row("After arrival","hour","minute","duration","arrival",literal("—"),literal("—")))
        code = after(code, "int arrivalHour = arrival / 60;", row("After arrivalHour","hour","minute","duration","arrival","arrivalHour",literal("—")))
        code = after(code, "int arrivalMinute = arrival % 60;", row("After arrivalMinute","hour","minute","duration","arrival","arrivalHour","arrivalMinute"))
    elif number == 51:
        stdin = "60\n"
        code = after(code, "int score = int.Parse(Console.ReadLine());", row("After input","score",literal("—")))
        code = replace(code, "Console.WriteLine(band);", row("After selection","score","band")+"\n        Console.WriteLine(band);")
    elif number == 52:
        stdin = "15\n"
        code = after(code, "int number = int.Parse(Console.ReadLine());", row("Input","number",literal("—"),literal("—"),literal("—")))
        code = after(code, "bool by3 = number % 3 == 0;", row("Check 3","number","by3",literal("—"),literal("—")))
        code = after(code, "bool by5 = number % 5 == 0;", row("Check 5","number","by3","by5",literal("—")))
        code = replace(code, "Console.WriteLine(result);", row("Selection","number","by3","by5","result")+"\n        Console.WriteLine(result);")
    elif number == 53:
        stdin = "4\n"
        code = after(code, "Console.WriteLine(product);", emit("i","number","i","product","product"))
    elif number == 54:
        stdin = "1\n1\n2\n0\n"
        code = after(code, "int score = 0;", "int check = 0;")
        code = after(code, "int choice = int.Parse(Console.ReadLine());", emit("++check","choice","score"))
        code = after(code, "            choice = int.Parse(Console.ReadLine());", emit("++check","choice","score"))
    elif number == 55:
        stdin = "x\ny\nOPEN\n"
        code = after(code, "attempts++;", emit("attempts","code","attempts"))
    elif number == 56:
        stdin = "30\n50\n80\n40\n"
        code = after(code, "total += score;", emit("i+1","score","count","total"))
    elif number == 57:
        stdin = "1\n2\n3\n3\n4\n5\n"
        code = after(code, "total += score;", emit("team","round","score","total"))
    elif number == 58:
        code = after(code, "private int distance;", "public int AuditDistance() { return distance; }")
        code = after(code, "TripFare trip = new TripFare(4);", row("Construct","trip.AuditDistance()",literal("—")))
        code = replace(code, "Console.WriteLine(trip.GetFare());", row("GetFare()","trip.AuditDistance()","trip.GetFare()"))
    elif number == 59:
        code = after(code, "ScoreTracker b = new ScoreTracker();", row("Before","a.GetTotal()","b.GetTotal()"))
        code = after(code, "b.AddScore(scoresB[i]);", emit("i+1","a.GetTotal()","b.GetTotal()"))
    elif number == 60:
        stdin = "abcdefgh\n"
        code = after(code, "string password = Console.ReadLine();", row("Input","password",literal("—"),literal("—")))
        code = after(code, "int length = password.Length;", row("Length","password","length",literal("—")))
        code = after(code, "bool valid = length >= 8 && length <= 16;", row("Check","password","length","valid"))
    elif number == 61:
        stdin = "PENCIL\n0042\n"
        code = after(code, "string batch = Console.ReadLine();", row("Input","name","batch",literal("—"),literal("—")))
        code = after(code, "string prefix = name.Substring(0, 3);", row("Extract","name","batch","prefix",literal("—")))
        code = after(code, 'string code = prefix + "-" + batch;', row("Join","name","batch","prefix","code"))
    elif number == 62:
        stdin = "abc\n0\n7\n4\n"
        code = after(code, "bool valid;", "int attempt=0;")
        code = after(code, "valid = int.TryParse(text, out size) && size >= 1 && size <= 6;", emit("++attempt","text","size","valid"))
    elif number == 63:
        contents = 'string.Join(", ",File.ReadAllLines(path))'
        code = after(code, "File.WriteAllLines(path, existing);", row("After write",contents,literal("—")))
        code = after(code, "File.AppendAllLines(path, new string[] { entry });", row("After append",contents,literal("—"))+" int auditRead=0;")
        code = replace(code, "foreach (string line in File.ReadLines(path)) Console.WriteLine(line);", "foreach (string line in File.ReadLines(path)) { Console.WriteLine(line); "+emit('"Read "+(++auditRead)',contents,"line")+" }")
    elif number == 64:
        code = replace(code, "if (int.TryParse(line, out int mark) && mark >= 0 && mark <= 100)", "bool valid = int.TryParse(line, out int mark) && mark >= 0 && mark <= 100;\n                if (valid)")
        code = after(code, "total += mark;\n                }", emit("line","valid","count","total"))
    elif number == 65:
        code = after(code, "Product p = new Product();", row("Construct",literal("—"),"p.GetName()"))
        code = replace(code, 'Console.WriteLine(p.SetName("Pencil"));', 'bool first=p.SetName("Pencil"); '+row("SetName(Pencil)","first","p.GetName()"))
        code = replace(code, 'Console.WriteLine(p.SetName(""));', 'bool second=p.SetName(""); '+row("SetName(empty)","second","p.GetName()"))
    elif number == 66:
        code = after(code, "string[] parts = record.Split(',');", row("After split","parts.Length","parts[0]","parts[1]",literal("—")))
        code = replace(code, 'return parts[0] + " " + parts[1];', 'string result=parts[0]+" "+parts[1]; '+row("Return","parts.Length","parts[0]","parts[1]","result")+" return result;")
    elif number == 67:
        contents = 'string.Join(", ",File.ReadAllLines(path))'
        first = 'string.Join(", ",first.GetTasks())'
        second = '(second.GetTasks().Length==0?"[]":string.Join(", ",second.GetTasks()))'
        code = after(code, 'File.WriteAllLines(path, new string[] { "Revise" });', row("Create file",contents,literal("—"),literal("—")))
        code = after(code, "first.Load(path);", row("first.Load",contents,first,literal("—")))
        code = after(code, 'first.Add("Practise");', row("first.Add",contents,first,literal("—")))
        code = after(code, "first.Save(path);", row("first.Save",contents,first,literal("—")))
        code = after(code, "TaskRegister second = new TaskRegister();", row("second constructed",contents,first,second))
        code = after(code, "second.Load(path);", row("second.Load",contents,first,second))
    elif number == 68:
        stdin = "3\n4\n5\n6\n"
        code = after(code, "static int Area(int length, int width)\n    {", "int result=length*width;")
        code = after(code, "class Program\n{", "static int auditCall=0;")
        code = replace(code, "return length * width;", emit("++auditCall","length","width","result")+" return result;")
    elif number == 69:
        stdin = "3\n7\n"
        code = after(code, "int y = int.Parse(Console.ReadLine());", row("Input","x","y",literal("—")))
        code = replace(code, "Console.WriteLine(Increase(x));", "int result=Increase(x); "+row("After Increase","x","y","result"))
        code = after(code, "Swap(ref x, ref y);", row("After Swap","x","y",literal("—")))
    elif number == 70:
        stdin = "472\n"
        code = after(code, "class Program\n{", "static int auditCall=0; static System.Collections.Generic.List<string> audit=new System.Collections.Generic.List<string>();")
        code = replace(code, "if (number == 0) return 0;\n        return number % 10 + DigitSum(number / 10);", 'int call=++auditCall; int pos=audit.Count; audit.Add("");\n        if(number==0) { audit[pos]=call+"\\t"+number+"\\t—\\t0"; return 0; }\n        int digit=number%10; int result=digit+DigitSum(number/10);\n        audit[pos]=call+"\\t"+number+"\\t"+digit+"\\t"+result; return result;')
        code = after(code, "Console.WriteLine(DigitSum(number));", 'foreach(string line in audit) Console.WriteLine("TRACE\\t"+line);')
    elif number == 71:
        stdin = "48\n18\n"
        code = after(code, "static int GcdLoop(int a, int b)\n    {", "int check=0;")
        code = after(code, "int remainder = a % b;", emit("++check","a","b","remainder"))
        code = replace(code, "b = remainder;\n        }\n        return a;", "b = remainder;\n        }\n        "+emit("++check","a","b",literal("—"))+"\n        return a;")
    elif number == 72:
        code = after(code, "private int pricePerPage;", "public int AuditPrice() { return pricePerPage; }")
        code = after(code, "PrintOrder order = new PrintOrder(8);", row("Construct","order.AuditPrice()",literal("—"),literal("—")))
        code = replace(code, "Console.WriteLine(order.Cost(5));", row("Cost(5)","order.AuditPrice()","5","order.Cost(5)"))
        code = replace(code, "Console.WriteLine(order.Cost(12));", row("Cost(12)","order.AuditPrice()","12","order.Cost(12)"))
    elif number == 73:
        code = after(code, "private static int nextNumber = 1;", "public static int AuditNext() { return nextNumber; }")
        code = replace(code, "Ticket first = new Ticket();", row("Before","Ticket.AuditNext()",literal("—"),literal("—"),literal("—"))+"\n        Ticket first = new Ticket();")
        code = after(code, "Ticket first = new Ticket();", row("Construct first","Ticket.AuditNext()","first.GetNumber()",literal("—"),literal("—")))
        code = after(code, "Ticket second = new Ticket();", row("Construct second","Ticket.AuditNext()","first.GetNumber()","second.GetNumber()",literal("—")))
        code = after(code, "Ticket third = new Ticket();", row("Construct third","Ticket.AuditNext()","first.GetNumber()","second.GetNumber()","third.GetNumber()"))
    elif number == 74:
        code = after(code, "private Box inner;", 'public string AuditName; public static System.Collections.Generic.List<string> Audit=new System.Collections.Generic.List<string>();')
        code = replace(code, "if (inner == null) return 1;\n        return 1 + inner.CountBoxes();", 'int pos=Audit.Count; Audit.Add(""); int result=inner==null?1:1+inner.CountBoxes();\n        Audit[pos]=(pos+1)+"\\t"+AuditName+"\\t"+(inner==null?"null":inner.AuditName)+"\\t"+result; return result;')
        code = after(code, "Box outer = new Box(middle);", 'smallest.AuditName="smallest"; middle.AuditName="middle"; outer.AuditName="outer";')
        code = after(code, "Console.WriteLine(outer.CountBoxes());", 'foreach(string line in Box.Audit) Console.WriteLine("TRACE\\t"+line);')
    elif number == 75:
        stdin = "8\n2\n12\n5\n"
        code = after(code, "int min = stock[0], max = stock[0];", emit("0","stock[0]","min","max"))
        code = after(code, "if (stock[i] > max) max = stock[i];", emit("i","stock[i]","min","max"))
    elif number in (76,77,78):
        if number == 76:
            item = "values[i]"
            initial = "int[] values = new int[5]; values[0] = 10; values[1] = 20; values[2] = 30; int count = 3;"
            insert = "Insert(values, ref count, 1, 15);"
            remove = "Remove(values, ref count, 2);"
        elif number == 77:
            item = "values[1,i]"
            initial = "int[,] values = new int[2, 5]; values[1, 0] = 11; values[1, 1] = 22; values[1, 2] = 33; int count = 3;"
            insert = "Insert(values, 1, ref count, 1, 44);"
            remove = "Remove(values, 1, ref count, 2);"
        else:
            item = "values[1,0,i]"
            initial = "int[,,] values = new int[2, 2, 5]; values[1, 0, 0] = 101; values[1, 0, 1] = 202; values[1, 0, 2] = 303; int count = 3;"
            insert = "Insert(values, 1, 0, ref count, 1, 404);"
            remove = "Remove(values, 1, 0, ref count, 2);"
        active = 'string.Join(", ", System.Linq.Enumerable.Select(System.Linq.Enumerable.Range(0,count),i=>'+item+'))'
        for label, anchor in [("Initial",initial),("Insert",insert),("Remove",remove)]:
            code = after(code, anchor, row(label,"count",active))
    elif number == 79:
        code = after(code, "private List<StudentRecord> students = new List<StudentRecord>();", 'public string AuditState() { return students.Count==0?"[]":string.Join(", ",students.ConvertAll(s=>s.Id+":"+s.Name)); }')
        body = ["Register register=new Register();",row("Construct",literal("—"),"register.AuditState()")]
        for label,call in [("Add 1:Ada",'Add(new StudentRecord { Id=1, Name="Ada" })'),("Add 2:Ben",'Add(new StudentRecord { Id=2, Name="Ben" })'),("Remove 1","Remove(1)")]:
            body.append(row(label,"register."+call,"register.AuditState()"))
        code = main(code,"\n".join(body))
    elif number == 80:
        code = after(code, "private List<string> items = new List<string>();", 'public string AuditState() { return string.Join(", ",items); }')
        body = ["ShoppingList list=new ShoppingList();"]
        for label,call in [("Insert 0 Milk",'Insert(0,"Milk")'),("Insert 1 Bread",'Insert(1,"Bread")'),("Insert 1 Eggs",'Insert(1,"Eggs")'),("Remove 0","RemoveAt(0)")]:
            body.append(row(label,"list."+call,"list.AuditState()"))
        code = main(code,"\n".join(body))
    elif number == 81:
        code = after(code, "private List<(int x, int y)> points = new List<(int x, int y)>();", 'public string AuditState() { return string.Join(", ",points.ConvertAll(p=>"("+p.x+","+p.y+")")); }')
        body = ["CoordinateHistory history=new CoordinateHistory();"]
        for label,call in [("Insert 0 (2,3)","Insert(0,2,3)"),("Insert 1 (4,5)","Insert(1,4,5)"),("Replace 0 (7,8)","Replace(0,7,8)"),("Insert 1 (0,1)","Insert(1,0,1)"),("Remove 2","RemoveAt(2)")]:
            body.append(row(label,"history."+call,"history.AuditState()"))
        code = main(code,"\n".join(body))
    elif number == 82:
        stdin = "([])\n"
        code = replace(code, "            }\n        }\n        return openings.Count == 0;", "            }\n            "+emit("c",'openings.Count==0?"Empty":string.Join(" ",System.Linq.Enumerable.Reverse(openings))',"openings.Count")+"\n        }\n        return openings.Count == 0;")
    elif number == 83:
        active = 'count==0?"Empty":string.Join(" ",queue,0,count)'
        # Use Take for the integer array; string.Join's indexed overload is string-only.
        active = 'count==0?"Empty":string.Join(" ",System.Linq.Enumerable.Take(queue,count))'
        body = [row("Initial","count",active,literal("—"))]
        for value in [10,20,30]:
            body += [f"bool result{value}=Enqueue({value});",row(f"Enqueue {value}","count",active,f"result{value}")]
        body += ["int removed=Dequeue();",row("Dequeue","count",active,"removed")]
        code = main(code,"\n".join(body))
    elif number == 84:
        code = after(code, "private Stack<int> actions = new Stack<int>();", 'public string AuditState() { return string.Join(" ",System.Linq.Enumerable.Reverse(actions)); }')
        body = ["UndoHistory h=new UndoHistory();","h.Push(4);",row("Push 4","h.AuditState()",literal("—")),"h.Push(7);",row("Push 7","h.AuditState()",literal("—")),"int peek=h.Peek();",row("Peek","h.AuditState()","peek"),"int pop=h.Pop();",row("Pop","h.AuditState()","pop"),"h.Display();",row("Display","h.AuditState()",literal("—"))]
        code = main(code,"\n".join(body))
    elif number == 85:
        code = after(code, "private Queue<int> customers = new Queue<int>();", 'public string AuditState() { return string.Join(" ",customers); }')
        body = ["CustomerQueue q=new CustomerQueue();","q.Enqueue(11);",row("Enqueue 11","q.AuditState()",literal("—")),"q.Enqueue(22);",row("Enqueue 22","q.AuditState()",literal("—")),"int peek=q.Peek();",row("Peek","q.AuditState()","peek"),"int removed=q.Dequeue();",row("Dequeue","q.AuditState()","removed"),"q.Display();",row("Display","q.AuditState()",literal("—"))]
        code = main(code,"\n".join(body))
    elif number == 86:
        code = after(code, 'private string current = "Home";', 'public string AuditBack() { return back.Count==0?"Empty":string.Join(", ",System.Linq.Enumerable.Reverse(back)); } public string AuditForward() { return forward.Count==0?"Empty":string.Join(", ",System.Linq.Enumerable.Reverse(forward)); }')
        def state(label):
            return row(label,"h.AuditBack()","h.Current()","h.AuditForward()")
        body = ["BrowserHistory h=new BrowserHistory();",state("Initial")]
        for label,call in [("Visit News",'Visit("News")'),("Visit Sport",'Visit("Sport")'),("Back","Back()"),("Forward","Forward()"),("Back","Back()"),("Visit Music",'Visit("Music")'),("Forward","Forward()")]:
            body += ["h."+call+";",state(label)]
        code = main(code,"\n".join(body))
    elif number == 87:
        code = after(code, "private int front, rear, count;", 'public int AuditFront()=>front; public int AuditRear()=>rear; public int AuditCount()=>count; public string AuditQueue() { var result=new List<int>(); for(int i=0;i<count;i++) result.Add(values[(front+i)%values.Length]); return count==0?"Empty":string.Join(" ",result); }')
        def state(label):
            return row(label,"q.AuditFront()","q.AuditRear()","q.AuditCount()","q.AuditQueue()")
        body=["CircularQueue q=new CircularQueue();",state("Initial")]
        for label,call in [("Enqueue 10","Enqueue(10)"),("Enqueue 20","Enqueue(20)"),("Enqueue 30","Enqueue(30)"),("Enqueue 40","Enqueue(40)"),("Dequeue","Dequeue()"),("Enqueue 50","Enqueue(50)")]:
            body += ["q."+call+";",state(label)]
        code = main(code,"\n".join(body))
    elif number in (88,89):
        def state(label):
            return row(label,"head",'string.Join(",",next)',"Values()")
        body = [state("Initial")] if number==88 else []
        calls = [("AddFirst 10","AddFirst(10)"),("AddFirst 20","AddFirst(20)"),("AddFirst 30","AddFirst(30)")] if number==88 else [("AddFirst 8","AddFirst(8)"),("AddFirst 4","AddFirst(4)"),("InsertAfter 4,6","InsertAfter(4,6)"),("Remove 8","Remove(8)"),("InsertAfter 6,9","InsertAfter(6,9)")]
        for label,call in calls:
            body += [call+";",state(label)]
        code = main(code,"\n".join(body))
    elif number in (90,91):
        code = after(code, "private Node head, tail;", "public int AuditHead()=>head.Value; public int AuditTail()=>tail.Value;")
        def state(label):
            return row(label,"list.AuditHead()","list.AuditTail()","list.Forward()","list.Backward()")
        body = ["DoublyList list=new DoublyList();"]
        if number == 90:
            calls=[("AddLast 4","AddLast(4)"),("AddLast 8","AddLast(8)"),("InsertAfter 4,6","InsertAfter(4,6)")]
        else:
            body += ["list.AddLast(1); list.AddLast(2); list.AddLast(3); list.AddLast(4);",state("Initial")]
            calls=[("Remove 2","Remove(2)"),("Remove 1","Remove(1)"),("Remove 4","Remove(4)")]
        for label,call in calls:
            body += ["list."+call+";",state(label)]
        code = main(code,"\n".join(body))
    elif number == 92:
        code = after(code, "class Program\n{", "static List<string> preRows=new List<string>(), inRows=new List<string>();")
        code = replace(code, "if (pre) output.Add(value[index]);", 'if (pre) { output.Add(value[index]); preRows.Add(index+"\\t"+string.Join(",",output)); }')
        code = replace(code, "if (!pre) output.Add(value[index]);", 'if (!pre) { output.Add(value[index]); inRows.Add(index+"\\t"+string.Join(",",output)); }')
        code = after(code, "Console.WriteLine(InOrder(v,l,r,0));", 'for(int i=0;i<preRows.Count;i++) Console.WriteLine("TRACE\\t"+(i+1)+"\\t"+preRows[i]+"\\t"+inRows[i]);')
    elif number == 93:
        slots = 'string.Join(",",System.Linq.Enumerable.Where(System.Linq.Enumerable.Range(0,used.Length),i=>used[i]))'
        def state(label):
            return row(label,"root","keys[root]",slots,"InOrder()")
        code = after(code, "foreach (int key in new int[]{8,3,12,10,14,11}) Insert(key);", state("After six inserts"))
        code = replace(code, "Delete(8); Insert(9);", "Delete(8); "+state("Delete 8")+"\n        Insert(9); "+state("Insert 9"))
    elif number == 94:
        code = after(code, "private Node root;", "public List<string> AuditPre=new List<string>(), AuditIn=new List<string>();")
        code = replace(code, "if(pre) output.Add(n.Value);", 'if(pre) { output.Add(n.Value); AuditPre.Add(string.Join(",",output)); }')
        code = replace(code, "if(!pre) output.Add(n.Value);", 'if(!pre) { output.Add(n.Value); AuditIn.Add(string.Join(",",output)); }')
        code = after(code, "Console.WriteLine(t.PreOrder()); Console.WriteLine(t.InOrder());", 'for(int i=0;i<t.AuditPre.Count;i++) { '+emit("i+1","t.AuditPre[i]","t.AuditIn[i]")+" }")
    elif number == 95:
        body = ["GeneralTree t=new GeneralTree();",row("Initial","t.PreOrder()")]
        for label,call in [("Add A",'AddChild("Root","A")'),("Add B",'AddChild("Root","B")'),("Add C",'AddChild("A","C")'),("Add D",'AddChild("C","D")'),("Remove A",'Remove("A")')]:
            body += ["t."+call+";",row(label,"t.PreOrder()")]
        code = main(code,"\n".join(body))
    elif number == 96:
        code = after(code, "private Node root;", "private int auditCall=0;")
        audit = 'List<string> branches=new List<string>(); if(n.Key>low && n.Left!=null) branches.Add("Left"); if(n.Key<high && n.Right!=null) branches.Add("Right"); '
        audit += emit("++auditCall","n.Key",'n.Key>=low && n.Key<=high?"Yes":"No"','branches.Count==0?"None":string.Join(", ",branches)')
        code = after(code, "if(n==null) return;", audit)
    elif number == 97:
        def state(label):
            return row(label,"Neighbours(edges,0)","Neighbours(edges,1)","Neighbours(edges,2)")
        body = ["bool[,] edges=new bool[4,4];",state("Initial")]
        for label,call in [("Add 0–1","AddEdge(edges,0,1,false)"),("Add 0→2","AddEdge(edges,0,2,true)"),("Remove 0–1","RemoveEdge(edges,0,1,false)")]:
            body += [call+";",state(label)]
        code = main(code,"\n".join(body))
    elif number == 98:
        seen = 'string.Join(",",System.Linq.Enumerable.Where(System.Linq.Enumerable.Range(0,seen.Length),i=>seen[i]))'
        code = after(code, "order.Add(vertex);", emit("order.Count","vertex",seen,'string.Join(",",order)'))
        code = replace(code, "Console.WriteLine(DepthFirst(e,0));","")
    elif number == 99:
        code = after(code, "if(!seen[next]) { seen[next]=true; pending.Enqueue(next); }", emit("v",'pending.Count==0?"Empty":string.Join(",",pending)','string.Join(",",output)'))
        code = replace(code, "g.RemoveEdge(0,1); Console.WriteLine(g.Traverse(0));","")
    elif number == 100:
        seen = 'string.Join(",",System.Linq.Enumerable.Where(System.Linq.Enumerable.Range(0,seen.Length),i=>seen[i]))'
        code = after(code, 'output.Add(string.Join(",",group));', emit("v",'string.Join(",",group)',seen,'string.Join(";",output)'))
    elif number == 101:
        code = main(code,'foreach(int key in new int[]{10,17,24}) { Add(key); '+emit("key","key%keys.Length","Find(key)","Display()")+" }")
    elif number == 102:
        body = []
        for label,call in [("Add 6","Add(6)"),("Add 13","Add(13)"),("Add 20","Add(20)"),("Remove 13","Remove(13)"),("Find 20","Find(20)"),("Add 27","Add(27)")]:
            body.append(row(label,call,"Display()"))
        code = main(code,"\n".join(body))
    elif number == 103:
        code = after(code, "private Entry[] buckets=new Entry[5];", 'public string AuditChain() { List<int> ids=new List<int>(); for(Entry e=buckets[2];e!=null;e=e.Next) ids.Add(e.Id); return string.Join("->",ids); }')
        body = ["ChainedDictionary d=new ChainedDictionary();"]
        for label,call in [("Add 2",'Add(2,"Ada")'),("Add 7",'Add(7,"Ben")'),("Add 12",'Add(12,"Cal")'),("Remove 7","Remove(7)"),("Find 12","Find(12)")]:
            body.append(row(label,"d."+call,"d.AuditChain()"))
        code = main(code,"\n".join(body))
    elif number == 104:
        code = after(code, "private int count;", "public int AuditCount()=>count;")
        code = main(code,'GrowingHashTable t=new GrowingHashTable(); foreach(int key in new int[]{2,5,8,11}) { t.Add(key); '+emit("key","t.Capacity()","t.AuditCount()","t.Display()")+" }")
    elif number == 105:
        code = replace(code, "foreach(Entry e in records)\n            if(e.Key==key) return e.Name;", 'int auditIndex=0; foreach(Entry e in records) { '+emit("auditIndex","e.Key","e.Name",'e.Key==key?"Found":"Continue"')+' if(e.Key==key) return e.Name; auditIndex++; }')
    elif number == 106:
        code = after(code, "int mid=low+(high-low)/2;", emit("low","high","mid","records[mid].Key",'records[mid].Key==key?"Found":records[mid].Key<key?"Right":"Left"'))
    elif number == 107:
        code = after(code, "public void Sort()\n    {", row("Initial","Display()"))
        code = replace(code, "records[i+1]=temp;\n                }\n        }", "records[i+1]=temp;\n                }\n            "+emit('"Pass "+(records.Length-end)',"Display()")+"\n        }")
    elif number == 108:
        code = after(code, "records[k+1]=item;", emit("i","Display()"))
    elif number == 109:
        code = after(code, "for(int k=0;k<merged.Count;k++) records[lo+k]=merged[k];", emit('lo+"–"+hi','string.Join(",",merged.ConvertAll(e=>e.Key+":"+e.Name))'))
    elif number == 110:
        code = after(code, "Swap(boundary,hi);", emit('lo+"–"+hi',"pivot","Display()"))
    elif number == 111:
        state = 'selected.Count==0?"Empty":string.Join(",",selected)'
        code = after(code, "selected.Add(choices[index]);", emit('"Include "+choices[index]',state,"remaining-choices[index]"))
        code = after(code, "selected.RemoveAt(selected.Count-1);", emit('"Undo "+choices[index]',state,"remaining"))
    elif number == 112:
        distances = 'string.Join(",",Array.ConvertAll(distance,d=>d==int.MaxValue?"INF":d.ToString()))'
        predecessors = 'string.Join(",",Array.ConvertAll(previous,p=>p==-1?"-":p.ToString()))'
        state = emit("u",distances,predecessors)
        code = replace(code, "if(u==goal) break;", "if(u==goal) { "+state+" break; }")
        code = replace(code, "if(candidate<distance[v]) { distance[v]=candidate; previous[v]=u; }\n                }\n        }", "if(candidate<distance[v]) { distance[v]=candidate; previous[v]=u; }\n                }\n            "+state+"\n        }")
    elif number == 113:
        code = after(code, 'if(u==-1) return "No route";', emit("u","g[u]","H(u,goal,width)","g[u]+H(u,goal,width)"))
    elif number == 114:
        code = after(code, "private HashSet<int> hired=new HashSet<int>();", 'public string AuditHired() { return string.Join(",",System.Linq.Enumerable.OrderBy(hired,i=>i)); }')
        body = ["HireShop s=new HireShop(); s.Add(new Bike(1)); s.Add(new Camera(2));"]
        for label,call in [("Hire 1,2","Hire(1,2)"),("Hire 2,2","Hire(2,2)"),("Hire 1,2","Hire(1,2)")]:
            body.append(row(label,"s."+call,"s.AuditHired()"))
        code = main(code,"\n".join(body))
    elif number == 115:
        code = after(code, "int food=sandwiches*250;", row("Food","food",literal("—"),literal("—")))
        code = after(code, "int beverage=drinks*120;", row("Drink","food","beverage",literal("—")))
        code = replace(code, "return food+beverage;", "int result=food+beverage; "+row("Return","food","beverage","result")+" return result;")
    elif number == 116:
        code = replace(code, "for(int i=0;i<marks.Length;i++) sum+=marks[i];", "for(int i=0;i<marks.Length;i++) { sum+=marks[i]; "+emit("i","marks[i]","sum")+" }")
    elif number == 117:
        code = after(code, "int comparisons=0,swaps=0;", "int auditPass=0;")
        code = replace(code, "if(!swapped) break;", emit("++auditPass",'string.Join(",",values)',"comparisons","swaps")+" if(!swapped) break;")
        code = main(code,"Console.WriteLine(Measure(new int[]{4,3,2,1}));")
    elif number == 118:
        code = replace(code, "calls++;\n        if(cache.ContainsKey(n)) return cache[n];", "calls++;\n        "+emit("n",'cache.ContainsKey(n)?"Yes":"No"',"calls")+"\n        if(cache.ContainsKey(n)) return cache[n];")
    elif number == 119:
        code = main(code,"\n".join(["Account a=new Account(500);",row("Construct a","a.Balance()",literal("—")),"Account b=new Account(200);",row("Construct b","a.Balance()","b.Balance()"),"a.Spend(100);",row("a.Spend(100)","a.Balance()","b.Balance()")]))
    elif number == 120:
        code = after(code, "private int[] values;", "private List<int> auditLinear=new List<int>(); private List<int> auditHash=new List<int>();")
        code = replace(code, "probes++;\n            if(value==id) return true;", "probes++; auditLinear.Add(probes-1);\n            if(value==id) return true;")
        code = replace(code, "probes++;\n            if(!used[index]) return false;", "probes++; auditHash.Add(index);\n            if(!used[index]) return false;")
        audit = 'for(int i=0;i<auditLinear.Count && i<auditHash.Count;i++) { int a=auditLinear[i], b=auditHash[i]; if(!used[b] || values[a]!=keys[b]) throw new InvalidOperationException("Trace structures differ"); '+emit("i+1","a","b","keys[b]",'keys[b]==id?"Yes":"No"')+" }"
        code = after(code, "bool hashed=Hashed(id,out int hash);", audit)
        code = main(code,"LookupComparison c=new LookupComparison(new int[]{10,17,24,3}); Console.WriteLine(c.Compare(24));")
    else:
        raise ValueError(f"No independent instrumentation for {number}")
    return code, stdin

def run():
    bank = json.loads(BANK.read_text())
    audited = [v for v in bank["implementations"] if 1 <= int(v["challenge_id"].split("-")[-1]) <= 120]
    assert len(audited) == 120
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
    # Pin the release baseline so missing worked rows cannot silently reduce coverage.
    assert (rows, cells) == (477, 1250), (rows, cells)
    print(f"Independent trace audit: {len(audited)} challenges, {rows} rows, {cells} answer cells")

if __name__ == "__main__":
    run()
