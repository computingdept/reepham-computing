# H446 Do Now Q4 — proposed questions and model answers

Status: draft review, not published. Authority for allocation: [balanced v3](do-now-q4-practical-skills.md); compare [existing master question map](do-now-question-map.md). Preserve Q1–Q3, shared presentation, NEA 161–180 and guided/specialist routes. Only use earlier taught content. Each question is a 2–3 minute target, with separate answer reveal. Retain matching existing prompts/answers where useful; RHS-authored retrieval, not attributed as actual OCR exam questions. Exact displayed content still requires browser/runtime check.

## Approved Q4 programming rule — 12 December 2026

For code-writing challenges, use a short meaningful scenario, clear requirements and only necessary inputs/assumptions. Students select the construct and write the C# code independently. Do not supply the algorithm or starter code unless tracing, debugging or code completion is the intended skill. Keep questions achievable within 2–3 minutes, and model formatted code and useful test cases on the separate answer screen. Retain non-programming practical challenge types unchanged.

**Test-data rule (approved 12 December 2026):** Supply meaningful input values on the question screen where appropriate; include boundary values for selection and validation, and representative inputs for functions and other code-writing tasks. Put expected outputs or return values on the answer screen only. Do not add artificial test inputs to tracing questions or self-contained output tasks. Test data must not supply the algorithm.

## Batch 001–010 — 2026-12-12

Source evidence: direct New Learning checks in 001, 002, 003, 006, 007, 009, 010; authored Do Now answers in 001, 002, 003, 006, 007, 009, 010; current conditional bank prompts/answers read from master map. H446 specification clauses checked against [official OCR PDF](https://www.ocr.org.uk/images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf) text (1.4.1(b)–(i), 2.2.1(a)); H446 spec screenshot request failed, parsed text accessible. [J277 specification](https://www.ocr.org.uk/Images/558027-specification-gcse-computer-science-j277.pdf), 1.2.4 numbers, confirms GCSE unsigned range, conversions, addition/overflow; actual individual prerequisites not guaranteed. [H446/01 June 2017 mark scheme](https://www.ocr.org.uk/Images/472539-mark-scheme-computing-principles.pdf), Q6(a)–(d), supports conversion, shift and floating-point subtraction working including normalisation (page 13 screenshot checked); [H446/01 SAM](https://www.ocr.org.uk/Images/170852-unit-h446-1-computer-systems-sample-assessment-materials.pdf) search evidence supports integer two’s-complement subtraction; exact Paper 2 selection question/mark scheme evidence pending. No claim that every task was individually matched to an OCR question. No lesson or live bank changes. All answers checked by arithmetic or reasoning.

| Destination | Source | Spec | Decision | Teaching evidence |
|---|---|---|---|---|
| 001 | KS4 diagnostic | J277 1.2.4 | Retain | GCSE unsigned range; diagnostic exception |
| 002 | 001 | 1.4.1(b),(f) | Retain | NL steps 2–4 conversion/range |
| 003 | 002 | 1.4.1(c),(d) | Retain | NL steps 2–4 two’s complement, overflow |
| 004 | 003 | 1.4.1(i) | Retain | NL steps 2–4 shifts/range |
| 005 | 003 | 1.4.1(f),(i) | Refine answer | NL steps 1,5 AND mask/hex |
| 006 | 003 | 1.4.1(f),(i) | Retain | NL steps 1–2 conversion and shifts |
| 007 | 002 | 1.4.1(c),(d) | Retain | NL steps 2–4 negate/add |
| 008 | 007 | 1.4.1(g),(h) | Retain | NL steps 1–4 align, subtract, normalise |
| 009 | 002 | 1.4.1(c) | Refine question and answer | NL step 2; exact existing value duplicated in 006 Q3 |
| 010 | 009 | 2.2.1(a) | Refine question and answer | NL steps 3–4 selection syntax and condition order |

### 001 — entry diagnostic (authored; retain)
**Question:** A student says: “The largest unsigned 8-bit value is 256 because 2⁸ = 256.” Explain the mistake.

**Model answer:** There are 256 different bit patterns. The range starts at zero, so the largest value is 255. The value 256 needs nine bits: 100000000₂.

### 002 — unsigned conversion (conditional bank; retain)
**Question:** Write 200 as unsigned 8-bit binary. Explain why 300 cannot fit in eight bits.

**Model answer:** 200 = 128 + 64 + 8 = 11001000. Eight unsigned bits represent 0–255. The value 300 needs at least nine bits.

### 003 — signed overflow (conditional bank; retain)
**Question:** Add 01110000 and 00100000 as 8-bit two’s-complement integers. Give the stored result and explain any overflow.

**Model answer:** 10010000. The denary sum is 112 + 32 = 144, outside the signed range −128 to 127. Signed overflow occurs; the stored result represents −112.

### 004 — logical shift (conditional bank; retain)
**Question:** Logically shift unsigned 10110000 left by one bit. Give the stored result and explain why it is not twice the original value.

**Model answer:** 01100000 = 96. The leftmost 1 is discarded. The mathematical result, 176 × 2 = 352, exceeds the unsigned 8-bit maximum of 255.

### 005 — bitwise mask (conditional bank; refine answer only)
**Question:** Calculate 10110110 AND 00001111. Give the result in binary and hexadecimal.

**Model answer:** 00000110₂ = 06₁₆. The mask clears the upper four bits and keeps the lower four bits.

Reason: remove unnecessary use of nibble in this answer; do not change the 003 teaching or its exam-evidence explanation.

### 006 — hexadecimal and logical shift (authored; retain)
**Question:** Convert AD₁₆ to binary, then logically shift the 8-bit value right once. Give the final denary value.

**Model answer:** AD₁₆ = 10101101₂ → 01010110₂ = 86. A logical right shift inserts 0 on the left and discards the rightmost bit.

### 007 — integer subtraction (authored; retain)
**Question:** Use 8-bit two’s complement to calculate 18 − 29. Show how subtraction becomes addition.

**Model answer:** +18 = 00010010. +29 = 00011101. Negate 29: invert to 11100010, then add 1 = 11100011. Add 00010010 + 11100011 = 11110101, representing −11.

### 008 — floating-point subtraction (conditional bank; retain)
**Question:** Subtract 010000 0010 from 011000 0010. Use a 6-bit two’s-complement fractional mantissa and 4-bit two’s-complement exponent. Give the normalised result.

**Model answer:** Both exponents are 2. Subtract the mantissas: 011000 − 010000 = 001000. Shift the mantissa left once and decrease the exponent to 1. Result: 010000 0001 (3 − 2 = 1).

### 009 — signed binary (authored; refine)
**Proposed question:** Represent −45 as an 8-bit two’s-complement binary number. Show your working.

**Model answer:** +45 = 00101101. Invert the bits: 11010010. Add 1: 11010011. Check: −128 + 64 + 16 + 2 + 1 = −45.

Reason: existing 11110110 conversion is identical to 006 Q3. Retain the signed-binary skill, vary the method.

### 010 — C# selection (conditional bank; refine)
**Implemented question:** A school uses a program to award students a result based on their mark. 80 or above: Distinction. 50–79: Pass. Below 50: Fail. Write C# code that displays the correct result. Assume the integer variable mark already contains the student’s mark.

**Model answer:**
```csharp
if (mark >= 80)
{
    Console.WriteLine("Distinction");
}
else if (mark >= 50)
{
    Console.WriteLine("Pass");
}
else
{
    Console.WriteLine("Fail");
}
```
Test: 80 → Distinction; 50 → Pass; 49 → Fail. Check highest threshold first.

Reason: preserve scenario and selection concept; replace tracing one branch with writing short C# fragment. Keep exact code layout for separate answer reveal; runtime formatting uses the approved worked-answer style; local browser verification pending.

## Batch 011–020 — 12 December 2026

Balanced v3 sources retained, not a new mapping audit. All ten Q4 tasks replace the existing less practical prompts. Teaching evidence directly rechecked in 004, 005, 006, 007, 010, 011, 012, 017 (and 009 from batch 001–010). Exact OCR spec references use previously checked H446 1.4.1(g),(h), 2.2.1(a),(b),(c),(d), 1.4.2(a); question-specific mark scheme matching for programming remains pending. Questions are RHS-authored, not OCR quotations. Q1–Q3 remain untouched. Known existing Q3 sequencing concerns in 013/014/019 logged in the master map; outside Q4 scope.

| Destination | Source | Skill | Spec | Evidence |
|---|---|---|---|---|
| 011 | 006 | Floating-point addition | 1.4.1(g),(h) | NL 1–4 align, widen, add, normalise |
| 012 | 004 | Floating-point normalisation | 1.4.1(g),(h) | NL 2–3 signed fields and shift |
| 013 | 005 | Floating-point conversion | 1.4.1(g) | NL 1–4 signed fraction and exponent |
| 014 | 007 | Floating-point subtraction | 1.4.1(g),(h) | NL 1–4 align, negate, add, normalise |
| 015 | 009 + 010 | Selection/iteration | 2.2.1(a) | 009 NL 3–4, 010 NL 2 count-controlled loop |
| 016 | 012 | Parameter passing | 2.2.1(d) | NL 3–4 value and ref |
| 017 | 010 | Iteration | 2.2.1(a) | NL 2 count-controlled loop |
| 018 | 006 | Floating-point addition | 1.4.1(g),(h) | NL 1–4 signed arithmetic |
| 019 | 011 | Functions | 2.2.1(c),(d) | NL 3–4 return and parameter |
| 020 | 017 + 009 | Array access and selection | 1.4.2(a), 2.2.1(a) | 017 NL 1 access; 009 NL 3 selection |

### 011 — floating-point addition
**Question:** Add 010000 0011 and 011000 0010. Use a 6-bit two’s-complement fractional mantissa and a 4-bit two’s-complement exponent. Give the normalised result. Show your working.

**Model answer:** Align to exponent 3: 011000 at exponent 2 becomes 001100 at exponent 3. Sign-extend both to seven bits, add 0010000 + 0001100 = 0011100. Remove the redundant extra sign bit. Result: 011100 0011. Check: 4 + 3 = 7.

### 012 — floating-point normalisation
**Question:** Normalise 001100 0011. Use a 6-bit two’s-complement fractional mantissa and a 4-bit two’s-complement exponent. Show how both fields change.

**Model answer:** Mantissa begins 00. Shift left once: 001100 → 011000. Decrease exponent: 0011 → 0010. Result 011000 0010. Value remains 3.

### 013 — floating-point conversion
**Question:** Convert 101000 0010 to denary. Use a 6-bit two’s-complement fractional mantissa and a 4-bit two’s-complement exponent. Show your working.

**Model answer:** Mantissa = −1 + 1/4 = −0.75. Exponent = 2. Value = −0.75 × 2² = −3.

### 014 — floating-point subtraction
**Question:** Subtract 010000 0001 from 011000 0010. Use a 6-bit two’s-complement fractional mantissa and a 4-bit two’s-complement exponent. Give the normalised result.

**Model answer:** Align to exponent 2: second mantissa 010000 → 001000. Negate aligned mantissa using seven working bits: 0001000 → 1111000. Add 0011000 + 1111000 = 0010000 (discard carry). Remove extra sign bit. Result 010000 0010. Check: 3 − 1 = 2.

### 015 — count passes
**Question:** A school records five test marks. Write C# code to input each integer mark and display how many are 50 or above.

**Model answer:**
```csharp
int passes = 0;
for (int i = 0; i < 5; i++)
{
    int mark = int.Parse(Console.ReadLine());
    if (mark >= 50)
        passes++;
}
Console.WriteLine(passes);
```
Test: 49, 50, 60, 30, 100 → 3. No array or untaught constructs required.

### 016 — parameter passing (intentional tracing)
**Question:** A program updates a game score. Trace the following C# fragment. Give the output after each call and explain the difference.

```csharp
int score = 10;
Add(score);
Console.WriteLine(score);
AddRef(ref score);
Console.WriteLine(score);

static void Add(int n) { n += 5; }
static void AddRef(ref int n) { n += 5; }
```
**Model answer:** Add receives a copy: local n becomes 15; score stays 10. AddRef accesses the original score, which becomes 15. Output 10 then 15. Snippet assumes both methods are defined in the same class or as local methods; no requirement to write a full program.

### 017 — count-controlled loop
**Question:** A cinema needs to display seat numbers 1 to 8, one per line. Write C# code to display these numbers without writing eight separate output statements.

**Model answer:**
```csharp
for (int seat = 1; seat <= 8; seat++)
{
    Console.WriteLine(seat);
}
```
Output starts at 1 and ends at 8; eight repetitions.

### 018 — signed floating-point addition
**Question:** Add 101000 0011 and 010000 0010. Use a 6-bit two’s-complement fractional mantissa and a 4-bit two’s-complement exponent. Give the normalised result.

**Model answer:** Align exponent 3: positive mantissa 010000 → 001000. Sign-extend to seven bits: 1101000 + 0001000 = 1110000. Remove extra sign bit: 110000. Shift left to normalise: 100000; exponent decreases to 0010. Result 100000 0010. Check: −6 + 2 = −4.

### 019 — function
**Question:** A shop awards two loyalty points for each whole pound spent. Write a C# function called Points that accepts an integer amount and returns the number of points earned.

**Model answer:**
```csharp
public static int Points(int amount)
{
    return amount * 2;
}
```
Points(7) returns 14. Points(0) returns 0.

### 020 — array access
**Question:** A weather program stores three daily temperatures in an existing C# integer array called temperatures. Write code to display "Cold" if the second temperature is below 5, or "Not cold" otherwise.

**Model answer:**
```csharp
if (temperatures[1] < 5)
    Console.WriteLine("Cold");
else
    Console.WriteLine("Not cold");
```
Index 1 is the second element. Tests: second value 4 → Cold; 5 → Not cold. No array mutation required; taught access and selection only.


## Test-data refinement — 12 December 2026

001–020 reviewed for the new rule. Only 010, 015, 019 and 020 require refinement. 016 already provides trace inputs; 017 already specifies the required sequence. Calculation tasks unchanged. Live bank remains the sole authority.

- 010: Test data (one mark at a time): 49, 50, 79, 80. Expected: Test the highest threshold first. 49 → Fail; 50 → Pass; 79 → Pass; 80 → Distinction.
- 015: Test data (enter in this order): 49, 50, 60, 30, 100. Expected: 49, 50, 60, 30, 100 → 3.
- 019: Test data: Points(0) and Points(7). Expected: Points(0) returns 0. Points(7) returns 14.
- 020: Test data (two separate runs): [8, 4, 9] and [8, 5, 9]. Expected: Index 1 is the second element. [8, 4, 9] → Cold; [8, 5, 9] → Not cold.

## Checkpoint

20/300 drafted and implemented in the authoritative bank; first batch 7 retain, 1 answer-only refinement, 2 question/answer refinements; second batch 10 replacements. All proposed numbered sources earlier than destination; six early-course source overlaps retained as documented in v3. No new content introduced before teaching. 001 GCSE diagnostic, not an assumption of universal prior attainment. Exact source-level bank and authored markup compatibility, OCR selection exam evidence and classroom fit remain pending before implementation. L001–020 Q4 migrated into the authoritative bank; L008 teacher-approved visual reference. L009 now uses the −45 task. L011–020 implemented; local visual checks pending. Next: 021–030.


## Batch 021–030 — implemented 12 December 2026

Balanced v3 allocation used, not the superseded preliminary list. Source New Learning directly inspected: L004,010,011,013,014,017,020,021,028. The specific programming constructs and data-structure operations are evidenced there. The questions are RHS-authored, not attributed to exam papers. Preserve Q1–Q3. Test data supplied for code-writing tasks where useful, trace data provided for L024. Model code and expected results table use the shared renderer. L025 and L030 show text-aligned matrix/map rather than SVG; grouping described explicitly in L030. Visual QA outstanding.

| Lesson | Teaching source | Question | Expected result |
|---|---|---|---|
| 021 | L013 + L010 + L014 | A cinema stores seat numbers in an existing C# integer array called seats with 2 rows and 3 columns. Write nested loops to display all six seat numbers, one per line, in row order. Test data: row 0 = 10, 11, 12; row 1 = 20, 21, 22. | 10, 11, 12 / 20, 21, 22 → 10, 11, 12, 20, 21, 22 |
| 022 | L011 | A garden designer needs to calculate the area of a square plot. Write a C# function called Area that accepts an integer side length and returns the area in square metres. Test data: Area(3) and Area(5). | Area(3) → 9; Area(5) → 25 |
| 023 | L020 | An empty linear queue has front = 0 and rear = −1. Apply these operations in order: enqueue 6, enqueue 9, dequeue, enqueue 12. Give the removed value, remaining queue from front to rear, and final front and rear indexes. | 9, 12 |
| 024 | L014 | A program displays row and column indexes using nested loops. Trace the code. Write the four output lines in the correct order. | 4 output lines |
| 025 | L021 | A directed graph has vertices A, B and C. Its edges are A → B, B → C and C → A. Draw the 3 × 3 adjacency matrix using A, B, C as both row and column labels. A row is the starting vertex. | 3 directed edges |
| 026 | L020 | An empty stack has top = −1. Apply: push 5, push 8, pop, push 3, pop. Give the two values removed, the remaining stack and the final top index. | Remaining: 5 |
| 027 | L004 | Normalise 11100000 0011 using an 8-bit two’s-complement fractional mantissa and a 4-bit two’s-complement exponent. Show each change to the mantissa and exponent. | 10000000 0001 |
| 028 | L011 | A sports club displays a message when a member arrives. Write a C# procedure called Welcome that accepts a string name and displays Welcome followed by the name. Test data: Welcome("Sam") and Welcome("Alex"). | Welcome("Sam") → Welcome Sam; Welcome("Alex") → Welcome Alex |
| 029 | L017 | A science class records four whole-number temperatures: 12, 15, 18, 20. Write C# code to declare and initialise an integer array called readings with these values, then display its third element. | 12, 15, 18, 20 → 18 |
| 030 | L028 | The truth table below represents the output Q. [Truth table: 00→0, 01→1, 10→0, 11→1; labelled blank K-map.] a) Complete the Karnaugh map. b) Simplify the Boolean expression for Q using the Karnaugh map. Show your working. | Q = B |

Checkpoint: 30/300 structured Q4 records, 001–030. Next 031–040; no redesign or changes to shared renderer.

L030 later refined to structured truth table and blank map, OCR-style original task; existing worked SVG and final answer retained.

## Batch 031–040 — implemented 12 December 2026

Source New Learning directly checked in L002,003,007,012,020,023,025,029,038,039. Preserve Q1–Q3. L033 uses fixed collision slots already taught in L023, not linear probing. L035 moves from L030 to L003 to avoid repeating the Q2 adder topic. L039 and L040 retain recent sources but apply the concepts through original code-writing tasks. L037 uses the existing single-group K-map resource and stepper; overlapping and wrapped groups not introduced. L036 uses the approved six-column trace format. No shared renderer, CSS or JS changes. C# output reasoned, not executed. Classroom/mobile fit and deployment not verified.

| Lesson | Teaching source | Question | Expected result |
|---|---|---|---|
| 031 | L007 | Subtract 010000 0010 from 010100 0011. Use a 6-bit two’s-complement fractional mantissa and a 4-bit two’s-complement exponent. Give the normalised result. Show your working. | 011000 0010. Check: 5 − 2 = 3. |
| 032 | L002 | Represent −13 using 8-bit two’s complement and 8-bit sign and magnitude. Show your working. | 11110011 (two’s complement). 10001101 (sign and magnitude). |
| 033 | L023 | A hash table has five rows, each with three storage slots. The hash function is h(k) = k MOD 5. Insert 8, 13 and 6 in order. Values with the same hash index occupy the next free slot in that row. State each value’s row and slot, numbered from 0. | 8: (3, 0); 13: (3, 1); 6: (1, 0). 8 and 13 collide but are stored in separate slots. |
| 034 | L020 | A linear queue stores print job numbers. Initially, front = 0 and rear = −1. Enqueue 21, enqueue 34, dequeue, enqueue 18, dequeue. Give the removed values, remaining queue and final front and rear indexes. | Remaining: 18. Removed: 21, 34. Front = 2; rear = 2. |
| 035 | L003 | An 8-bit register contains 10100110. A program must toggle only bits 0 and 3. Bit 0 is the rightmost bit. State the bitwise operator and an 8-bit mask. Calculate the new register value. | XOR 00001001 → 10101111 |
| 036 | L025 | A sorted array contains 4, 9, 15, 21, 27, 32, 40, 55. Indexes start at 0. Trace a binary search for 40. Show the low, high and mid indexes at each step. | Found at index 6 after three comparisons. |
| 037 | L029 | The truth table below represents the output Q. a) Complete the Karnaugh map. b) Simplify the Boolean expression for Q using the Karnaugh map. Show your working. [Truth table and blank labelled map.] | Q = ¬A |
| 038 | L012 | A game increases a player’s score by 10. Write a C# procedure called Bonus that changes the original integer score passed to it. Test data: score = 0 and score = 25 (separate calls). | 0 → 10; 25 → 35. Use ref in the declaration and call. |
| 039 | L038 | An existing C# class called Book has public attributes Title (string) and Pages (int). Write code to create two separate Book objects called first and second. Set their titles to Sun and Moon and page counts to 80 and 120. Display the second book’s page count. | first.Pages → 80; second.Pages → 120. Output: 120. Each object has its own attributes. |
| 040 | L039 | A C# class called GamePlayer has a public integer attribute Score. Write an instance method called GivePoints that accepts another GamePlayer object and adds 5 to that object’s score. Test data: the other player starts with 0 or 12 points. | 0 → 5; 12 → 17. The calling object’s score does not change. |

Checkpoint: 40/300 Q4 records migrated. Next: 041–050.

## Batch 041–050 — implemented 12 December 2026

Prior teaching inspected in L011,013,014,020,025,030,031,038–043,045–046. L010 loop source retained for 046 Q3 from previous reviewed mapping. Q4 code tasks use C# and explicit test results where appropriate; recursion uses active-call stack states and aligned return values, and array/flip-flop traces use existing tables. L047 Q4 now cites both array and loop teaching. L050 Q4 remapped from L020 to L040 to avoid duplication with Q3. L044 Q3 duplicate removed; L047 Q3 removed untaught array-is-object assertion; L048 Q3 now uses taught recursion instead of aliasing. No changes to Q1/Q2, shared CSS/JS or guided lessons 036–037 (teacher-approved deferred exceptions). Entry scripts updated to the existing bst1 version. C# outputs reasoned, not executed. Classroom/mobile fit remains to be checked locally.

| Lesson | Teaching source | Question | Expected result |
|---|---|---|---|
| 041 | L038 | A library stores the title and page count of a book. Write a C# class called Book with public attributes Title (string) and Pages (int). Create an object called novel, set its title to River and its page count to 240, then display the title. | novel.Title → River; novel.Pages → 240 — Output: River. Object-use statements belong in the calling code. |
| 042 | L041 | An Account has a private integer balance. Write a public C# method Deposit that accepts an integer amount and adds it to balance only if it is greater than zero. Test data: starting balance 5; separate calls with 7, 0 and −4. | 7 → 12; 0 → 5; −4 → 5 |
| 043 | L042 | A class called Vehicle contains a public method Start(). Write a C# subclass called Bus with a public method Stop() that displays Stopping. Create a Bus object called schoolBus and call both methods. | schoolBus.Start() → Inherited Start runs; schoolBus.Stop() → Displays Stopping |
| 044 | L043 | The C# class Shape has a public virtual string method Name(). Write a subclass called Circle that overrides Name() to return Circle. Test data: Shape item = new Circle(); Console.WriteLine(item.Name()); | item.Name() → Circle — The actual object is a Circle. |
| 045 | L011 | A school club charges £3 per session. Write a C# function called Cost that accepts the number of sessions as an integer and returns the total cost. Test data: Cost(0), Cost(4) and Cost(7). | Cost(0) → 0; Cost(4) → 12; Cost(7) → 21 |
| 046 | L045 | The C# function below calculates a power of two. Trace PowerTwo(2). Show the order of calls and returns. [C# source supplied.] | 4 |
| 047 | L013 + L014 | An existing C# integer array called seats has 4 rows and 3 columns, initially all zero. Write a loop that stores the numbers 1 to 4 in the last column, in row order. | Last column: 1, 2, 3, 4 |
| 048 | L031 | A rising-edge D-type flip-flop initially stores Q = 0. At the first rising clock edge D = 1. D then changes to 0 before the falling edge. At the next rising edge D = 0. State Q after each of these four events. | Q: 1, 1, 1, 0 |
| 049 | L020 | A stack contains 4 and 7 from bottom to top (top = 1). Apply push(9), x = pop(), push(6), push(x), pop(). Give the final stack from bottom to top, the value of x and the final top index. | 4, 7, 6 — x = 9; top = 2. |
| 050 | L040 | A C# class called Ticket has a public integer attribute Price. Write a constructor that accepts an integer price and stores it in Price. Test data: new Ticket(0) and new Ticket(12). | new Ticket(0) → 0; new Ticket(12) → 12 |

Checkpoint: 50/300 Q4 records authored; 036–037 deferred for guided presentation integration. Next: 051–060.

## Batch 051–100 — authored 12 December 2026

Teacher approved 50-question production batches and a later image/visual pass. No new CSS/JS, lesson entry versions or guided presentation changes. Source mapping checked against the existing curriculum audit and selected source New Learning sections. Repetitive low-demand prompts replaced by varied previously taught practical tasks; selected Q3 source/duplication corrections included. Existing matrix, stack, BST, trace-table and C# expected-results formats reused. Newly required graphical resources deferred, not considered visually approved. Source-level shape checks passed; C# not executed, browser and classroom fit not verified. The 036–037 guided exceptions remain deferred. Existing local entry URLs unchanged; pull latest bank before review.

| Lesson | Source | Question | Expected result |
|---|---|---|---|
| 051 | L019 | A linked list uses next pointers. Index 0 points to 1; index 1 points to −1. Insert a new node at index 2 at the front. The start pointer is initially 0. Give both assignments and the new traversal order. | 2 → 0 → 1 → null — Set the new link before changing start. |
| 052 | L003 | An 8-bit register contains 11010110. Clear bits 7 and 2 without altering other bits. Bit 0 is the rightmost bit. Give the operator, mask and result. | AND 01111011 → 01010010 — Mask zeros clear the chosen bits. |
| 053 | L021 | An undirected graph has edges A–B, A–C and C–D. Draw its adjacency matrix using vertex order A, B, C, D. | Row C: 1, 0, 0, 1 — Each undirected edge appears twice. |
| 054 | L033 | An empty hash table has indexes 0–6. Use h(k) = k MOD 7 and linear probing to insert 13, 20 and 27 in order. Give the final index of each. | 13 → 6; 20 → 0; 27 → 1 — Wrap from index 6 to index 0. |
| 055 | L020 | A queue contains 4, 8, 2 from front to rear. Dequeue all three values and push each onto an empty stack. Give the stack's pop order. | 2, 8, 4 — The queue supplies 4, 8, 2; the stack reverses the order. |
| 056 | L053 | An undirected graph has edges A–B, A–C, B–D and C–E. Trace breadth-first traversal from A, visiting neighbours alphabetically. Show the queue after processing each vertex. | A, B, C, D, E |
| 057 | L013 + L014 + L047 | An existing integer array grid has 3 rows and 2 columns. Write C# nested loops to fill each cell with ten times its row index plus its column index. | 0 → 0, 1; 1 → 10, 11; 2 → 20, 21 |
| 058 | L052 | Insert 8, 3, 10, 6 into an empty binary search tree in the order shown. State the parent and child position of 6. | 6 is the right child of 3. |
| 059 | L025 | A sorted array contains 2, 4, 6, 8, 10. Trace a binary search for 4. Give low, high, mid and the checked value at each step. Indexes start at 0. | Found at index 1. |
| 060 | L031 | A rising-edge D-type flip-flop starts with Q = 1. At three successive rising edges, D is 0, 1 and 0 respectively. D changes to 1 between the first and second edges. State Q after each edge and after that change. | 0, 0, 1, 0 |
| 061 | L017 + L009 | An integer array a contains 2, 3, 5, 7. Trace the following C# statements and give the final array. [Source code supplied.] | [2, 7, 0, 7] — The second line reads the updated a[1]. |
| 062 | L020 | An empty stack performs push(3), push(5), x = pop(), push(8), push(x + 8). Give x, the final stack from bottom to top and top index. | 3, 8, 13 — x = 5; top = 2. |
| 063 | L027 | Simplify ¬(¬A ∨ B) using Boolean algebra. Name each law used. | A ∧ ¬B |
| 064 | L009 + L011 | A school checks whether a pupil is eligible for a trip. Write a C# function Eligible that accepts an integer age and a Boolean consent. Return true only if age is at least 16 and consent is true. Test: (15,true), (16,true), (16,false). | Eligible(15, true) → false; Eligible(16, true) → true; Eligible(16, false) → false |
| 065 | L025 | A sorted array contains 2, 4, 6, 8, 10, 12, 14. Trace a binary search for 11. Give low, high, mid and the checked value at each step. Indexes start at 0. | Not found (−1). |
| 066 | L010 + L017 | A sensor stores five readings in an existing integer array readings. Write C# code to count the readings greater than 20 and display the count. Test data: [20, 21, 18, 30, 20] and [0, 1, 2, 3, 4]. | 20, 21, 18, 30, 20 → 2; 0, 1, 2, 3, 4 → 0 |
| 067 | L021 | A directed graph has edges A→B, B→C and C→A. Remove B→C and add C→B. Give the revised adjacency matrix. | C has outgoing edges to A and B. |
| 068 | L012 | A game stores two integer scores. Write a C# procedure Swap that exchanges the original values of its two parameters. Test data: (4,9) and (0,0). | 4, 9 → 9, 4; 0, 0 → 0, 0 — Call Swap(ref a, ref b). |
| 069 | L002 | Calculate 27 − 46 using 8-bit two’s-complement arithmetic. Show how subtraction becomes addition. | 11101101 = −19 |
| 070 | L067 | Merge sort divides the list [8, 3, 6, 1] into single-item lists. Show the sorted pairs and then the final merge, including the comparisons. | 1, 3, 6, 8 |
| 071 | L011 + L009 | A cinema charges £5 for children under 12 and £8 otherwise. Write a C# function Price that returns the ticket price for an integer age. Test: 11, 12 and 18. | 11 → 5; 12 → 8; 18 → 8 |
| 072 | L013 + L014 | A classroom grid has an existing C# integer array scores with 3 rows and 2 columns. Write nested loops to calculate and display the total of all six values. Test rows: [1,2], [3,4], [5,6]. | 1,2 / 3,4 / 5,6 → 21 |
| 073 | L007 | Subtract 010000 0001 from 011000 0011. Use a 6-bit two’s-complement fractional mantissa and a 4-bit exponent. Give the normalised result. | 010100 0011 — Discard carry; already normalised. 6 − 1 = 5. |
| 074 | L045 | Write a recursive C# function SumTo that returns the sum of integers from 1 to n, for n ≥ 0. The result for 0 is 0. Test: SumTo(0), SumTo(3), SumTo(5). | SumTo(0) → 0; SumTo(3) → 6; SumTo(5) → 15 |
| 075 | L013 + L014 + L047 | An existing 4 by 3 C# integer array board contains zeros. Write a loop to set the first column to 1 and the last column to 9 in every row. | 0 → 1, 0, 9; 1 → 1, 0, 9; 2 → 1, 0, 9; 3 → 1, 0, 9 |
| 076 | L003 | An 8-bit two’s-complement integer is 11101000. Apply an arithmetic right shift by two places. Give the binary and denary result. | 11111010 = −6 |
| 077 | L017 + L010 | An existing integer array marks contains four values. Write C# code to find the largest mark and display it. Test data: [7,3,9,4] and [−5,−2,−8,−3]. | 7, 3, 9, 4 → 9; −5, −2, −8, −3 → −2 |
| 078 | L075 | Algorithm X performs n² operations. Algorithm Y examines 2ⁿ possibilities. Calculate both counts for n = 3, 6 and 9. State which grows more quickly. | Exponential growth (2ⁿ) — It overtakes quadratic growth as n increases. |
| 079 | L011 + L017 + L010 | Write a C# function Total that accepts an integer array of exactly three values and returns their sum. Test: [4,2,6] and [−2,2,0]. | 4, 2, 6 → 12; −2, 2, 0 → 0 |
| 080 | L022 | Insert 10, 15, 12 into an empty binary search tree in the order shown. State the parent and child position of 12. | 12 is the left child of 15. |
| 081 | L079 | Trace one full left-to-right ascending bubble sort pass on [6, 1, 4, 2]. Give the array after each comparison. | 1, 4, 2, 6 — Largest value is fixed at the right. |
| 082 | L080 | An insertion sort has a sorted section [2, 5, 8] and next value 4. Trace the shifts needed to insert 4 into [2, 5, 8, 4]. | 2, 4, 5, 8 |
| 083 | L053 | An undirected graph has edges A–B, A–C, B–D, C–D and D–E. Trace BFS from A, visiting neighbours alphabetically. Show the queue after each vertex. | A, B, C, D, E — Do not add D twice. |
| 084 | L083 | A directed graph has edges A→B (3), A→C (8), B→C (2), B→D (7), C→D (1). Use Dijkstra's algorithm to find the shortest path from A to D. Show the distances after each visited vertex. | A → B → C → D; cost 6 — Previous nodes: B←A, C←B, D←C. |
| 085 | L084 | A* has three candidates: B with g = 4, h = 3; C with g = 2, h = 7; D with g = 5, h = 1. Calculate f for each and state which candidate is selected next. | D (f = 6) — Select the lowest f score. |
| 086 | L041 + L009 | A class Counter has a private integer count. Write a public method Add that accepts an integer amount and only adds it if amount is between 1 and 10 inclusive. Test: start count 3; amounts 0, 1, 10, 11 separately. | 0 → 3; 1 → 4; 10 → 13; 11 → 3 |
| 087 | L081 | Merge two sorted lists [2, 6, 9] and [1, 5, 8]. Show each comparison and the resulting merged list. | 1, 2, 5, 6, 8, 9 |
| 088 | L040 | A class Product has public integer attributes Price and Stock. Write a C# constructor that initialises both attributes from integer parameters. Test: new Product(12, 4) and new Product(0, 9). | new Product(12, 4) → 12, 4; new Product(0, 9) → 0, 9 |
| 089 | L002 | Add 01100100 and 00101000 as 8-bit two’s-complement integers. Give the stored result and explain whether overflow occurs. | 10001100; signed overflow — 140 exceeds +127; stored value represents −116. |
| 090 | L030 | A full adder is used for one bit position. Complete the Sum and Carry-out values for input triples (A,B,Carry-in): (0,1,1), (1,1,1), (1,0,0). | Sum: 0, 1, 1; carry: 1, 1, 0 |
| 091 | L003 | A status register contains hexadecimal B6. Toggle its lowest two bits with an XOR mask. Give the mask and new value in binary and hexadecimal. | Mask 03; result B5 |
| 092 | L003 | Convert hexadecimal D8 to binary. Logically shift the result right by three places. Give the final denary value. | 00011011 = 27 |
| 093 | L092 | A processor reads the contents of memory address 240, which holds 73. State the value or signal carried by each of the three buses and its direction in this read. | Address 240; data 73 — Address identifies the location; data carries its contents. |
| 094 | L007 | Subtract 011000 0010 from 010000 0010 using a 6-bit two’s-complement fractional mantissa and 4-bit exponent. Give the normalised result. | 100000 0000 — −1; the exponent decreases for each left shift. |
| 095 | L009 + L010 + L017 | A computer room has an integer array temps of four readings. Write C# code to display Warning for every reading above 30, then display the number of warnings. Test: [30,31,28,35]. | 30, 31, 28, 35 → Warning; Warning; 2 |
| 096 | L090 | An accumulator-style CPU begins with ACC = 8. It executes ADD 5, then ADD 3. State the ACC after each instruction and identify the CPU component that performs the arithmetic. | ACC = 16; ALU performs arithmetic. |
| 097 | L096 | Trace the LMC program below with inputs 6 and 9. Give the accumulator and mailbox X after each instruction and the output. [Source code supplied.] | 15 |
| 098 | L096 | Trace the LMC program below with input 12. Give the accumulator and mailbox N after each instruction and the output. [Source code supplied.] | 24 — STA copies the accumulator into memory. |
| 099 | L027 | Simplify ¬(A ∧ ¬B) using Boolean algebra. Name the laws used. | ¬A ∨ B |
| 100 | L013 + L014 + L047 | An existing integer array image has 4 rows and 3 columns. Write nested loops to count how many cells contain zero. Test rows: [0,1,2], [3,0,0], [4,5,6], [0,7,8]. | 0,1,2 / 3,0,0 / 4,5,6 / 0,7,8 → 4 |

### Deferred visual pass

- L051: Linked-list pointer diagram.
- L054: Hash table probing diagram.
- L055: Queue-to-stack transfer sequence.
- L056: BFS graph and queue.
- L060: Clock / D / Q timing diagram.
- L067: Directed graph before/after.
- L070: Merge sort split/merge visual.
- L081: Bubble sort array states.
- L082: Insertion sort shifts.
- L083: BFS graph and queue.
- L084: Weighted graph / shortest path.
- L085: A* candidate graph if useful.
- L087: Merge sequence.
- L093: CPU/memory bus diagram.
- L096: Accumulator trace visual if useful.
- L097: LMC mailbox visual if useful.
- L098: LMC mailbox visual if useful.

Checkpoint: 100/300 Q4 records authored; 036–037 guided exceptions and listed new visuals deferred. Next: 101–150.

## Batch 101–150 — authored 12 December 2026

Teacher-approved content-first production approach. Prior teaching checked against existing source audit and selected New Learning sections (099, 101, 103–106, 134, 136, 143 and previously inspected sources). Replaced repeated low-demand Q4 prompts and corrected selected Q3 retrievals. Existing visual/trace formats reused where possible; new graphics deferred. No shared CSS, JS or lesson entry changes. Structural checks passed; actual C# execution, browser fit and full source-by-source review remain pending. 036–037 exceptions remain deferred.

| Lesson | Source | Question | Expected result |
|---|---|---|---|
| 101 | L013 + L014 + L047 | An existing C# integer array grid has 3 rows and 4 columns. Write nested loops to count the values greater than 5. Test rows: [1,6,2,8], [5,9,0,4], [7,5,3,6]. | 1,6,2,8 / 5,9,0,4 / 7,5,3,6 → 5 |
| 102 | L053 | An undirected graph has edges A–B, A–D, B–C, C–E and D–E. Trace breadth-first traversal from A, visiting neighbours alphabetically. Show the queue after processing each vertex. | A, B, D, C, E |
| 103 | L101 | A processor must complete 18 independent jobs. Each job takes 2 seconds. Calculate the ideal completion time on one core and on three identical cores. Assume no overhead. | 36 s versus 12 s — Ideal speed-up = 36 ÷ 12 = 3. |
| 104 | L009 + L010 + L017 | Four temperature readings are stored in the integer array readings. Write C# code to display the highest reading. Test: [24,18,29,21] and [−8,−3,−10,−6]. | 24,18,29,21 → 29; −8,−3,−10,−6 → −3 |
| 105 | L031 | A rising-edge D-type flip-flop starts with Q = 0. D = 1 at the first rising edge, then D changes to 0. The clock falls, then rises while D = 0. Give Q after each event. | 1, 1, 1, 0 — Only rising edges sample D. |
| 106 | L030 | Two full adders add the unsigned 2-bit values 11 and 10. The initial carry-in is 0. Give the sum bit and carry-out for each column, then the complete binary result. | 101₂ = 5 |
| 107 | L025 | A sorted array contains 3, 8, 12, 17, 24, 30, 41, 49. Trace a binary search for 18. Give low, high, mid and the checked value at each step. Indexes start at 0. | Not found (−1). |
| 108 | L022 | Insert 25, 10, 40, 32 and 50 into an empty binary search tree. State the parent and child position of 32 and 50. | 32: left of 40; 50: right of 40 |
| 109 | L077 | Trace a linear search for 14 in [9, 2, 14, 7, 14]. Give the indexes checked, return value and number of comparisons. | Index 2; 3 comparisons — The first matching value ends this search. |
| 110 | L002 | Represent −52 in 8-bit two’s complement. Then give its value after an arithmetic right shift by one position. | 11100110 = −26 — Copy the sign bit. |
| 111 | L026 + L027 | Complete a truth table for Q = ¬(A ∨ B) ∧ C for the four cases where C = 1. Then state Q for all cases where C = 0. | C = 1: 1, 0, 0, 0; C = 0: always 0 |
| 112 | L017 + L010 | An existing integer array values stores four readings. Write C# code to replace every negative value with 0. Test: [−2,4,0,−7] and [1,2,3,4]. | −2,4,0,−7 → 0,4,0,0; 1,2,3,4 → 1,2,3,4 |
| 113 | L020 | An empty stack receives push(12), push(5), x = pop(), push(7), push(x + 1). Give x, final top index and stack bottom to top. | 12, 7, 6 — x = 5; top = 2. |
| 114 | L019 | A linked list has start = 2 and next[2] = 0, next[0] = 3, next[3] = 1, next[1] = −1. Give the single assignment needed to remove the node immediately after index 0, then give the new traversal order. | next[0] = 1 — No array elements need to move. |
| 115 | L020 | An empty linear queue has front = 0 and rear = −1. Enqueue 5, enqueue 8, dequeue, enqueue 12, dequeue. Give the remaining value and final front and rear indexes. | 12 — Front = 2; rear = 2. |
| 116 | L003 | A register contains hexadecimal 9D. Set bits 6 and 1 without changing any other bits. Give the bitwise operator, binary mask and new hexadecimal value. | OR 01000010 → DF |
| 117 | L079 | Trace one complete left-to-right ascending bubble sort pass on [8, 3, 5, 2, 6]. Show the array after each comparison. | 3,5,2,6,8 |
| 118 | L022 | A BST contains root 30, left child 12 and right child 45. Node 12 has children 7 and 20. Delete leaf 7. State which child pointer changes and give the remaining tree in words. | 12's left pointer becomes −1 — 30 remains root; 12 and 45 are its children; 20 is right child of 12. |
| 119 | L011 + L017 + L010 | Write a C# function FindFirst that accepts an integer array of four elements and a target. Return the index of the first match, or −1 if there is no match. Test array [6,2,6,9]; targets 6 and 4. | 6 → 0; 4 → −1 |
| 120 | L006 | Add 010000 0010 and 010100 0001 using a 6-bit two’s-complement fractional mantissa and 4-bit exponent. Give the normalised result. | 011010 0010 — 2 + 1.25 = 3.25; already normalised. |
| 121 | L027 | Simplify ¬(¬A ∧ ¬B) using Boolean algebra. Name the laws applied. | A ∨ B |
| 122 | L013 + L014 + L047 | An existing C# integer array scores has 3 rows and 3 columns. Write a loop to add only the values on the main diagonal and display the sum. Test rows: [2,4,6], [1,5,3], [9,8,7]. | 2,4,6 / 1,5,3 / 9,8,7 → 14 — Diagonal row and column indexes are equal. |
| 123 | L033 | An empty hash table has indexes 0–4. Insert 9, 14, 4 and 6 using h(k) = k MOD 5 and linear probing. Give final index of each. | 9→4; 14→0; 4→1; 6→2 |
| 124 | L019 | An array-based linked list has start = 1, next[1] = 3, next[3] = 0 and next[0] = −1. Insert a new node at index 2 at the front. Give the pointer assignments in order and new list. | 2 → 1 → 3 → 0 → null |
| 125 | L090 + L092 | A simplified CPU has PC = 120 and memory location 120 contains ADD 7. After fetching and decoding, it adds 7 to ACC = 5. State the MAR, MDR, CIR and final ACC values. | ACC = 12 — The address 120 is not the instruction contents. |
| 126 | L011 + L009 | A delivery company charges £4 plus £2 for each parcel. Write a C# function Charge that returns the cost for an integer parcel count. Test: 0, 1 and 5 parcels. | 0 → 4; 1 → 6; 5 → 14 |
| 127 | L104 | A wildlife camera stores many photographs outdoors and is moved frequently. Choose HDD, optical disc or flash storage for the camera. Explain the choice using two physical properties and give one reason another medium is less suitable. | Flash storage — Retains photographs without power and is robust to movement. |
| 128 | L022 | Insert 50, 25, 75, 35 and 60 into an empty BST. State the parent and side of the last two inserted values. | 35: right of 25; 60: left of 75 |
| 129 | L003 | Apply XOR with mask 10101010 to 11001100. Apply the same mask again to the result. Give both results and explain the effect. | First: 01100110; second: 11001100 — Each selected bit is toggled twice. |
| 130 | L053 | An undirected graph has edges A–C, A–D, C–B and D–B. Trace BFS starting at A, visiting neighbours alphabetically. Show how duplicate visits are avoided. | A, C, D, B — B was discovered when C was processed. |
| 131 | L001 + L003 | Convert hexadecimal 3E and 27 to unsigned binary, add them using 8 bits and give the result in hexadecimal. | 65₁₆ (101 denary) |
| 132 | L075 | Two algorithms perform n² and 2ⁿ operations respectively. Complete the operation counts for n = 4, 5 and 8. Which has the lower count at n = 8? | n² at n = 8 — Exponential growth increases faster. |
| 133 | L011 + L017 + L010 | Write a C# function CountMatches that takes an integer array of five elements and a target, returning how many times the target occurs. Test array [2,7,2,9,2]; targets 2 and 4. | 2 → 3; 4 → 0 |
| 134 | L021 | An undirected graph has vertices P, Q, R and S with edges P–Q, Q–R and R–S. Add P–S and remove Q–R. Draw the updated adjacency matrix. | P–Q, P–S, R–S — Each edge has two matching matrix entries. |
| 135 | L012 | Write a C# procedure Increase that accepts an integer by reference and increases it by 4 only if its current value is below 10. Test separate calls: 9, 10 and 15. | 9 → 13; 10 → 10; 15 → 15 — Use ref in both the method declaration and call. |
| 136 | L025 | A sorted array contains 4, 9, 15, 19, 23, 31, 42, 50, 68. Trace a binary search for 42. Give low, high, mid and the checked value at each step. Indexes start at 0. | Found at index 6. |
| 137 | L134 | A library flat file contains MemberID, MemberName and BookID. Rows are (7,Ada,B1), (7,Ada,B2), (9,Sam,B1). Split the data into Member and Loan tables. Identify the member primary key and loan foreign key. | Member.MemberID is PK; Loan.MemberID is FK — The member name is stored once. |
| 138 | L105 | A computer opens a program from a network drive, executes it, and then loses power. State which of RAM, ROM/firmware and virtual storage is used for each purpose and what is retained after power loss. | RAM is volatile — Virtual storage is not virtual memory. |
| 139 | L081 | Merge the sorted lists [1, 4, 10] and [2, 3, 7]. Show each comparison and the resulting list. | 1,2,3,4,7,10 |
| 140 | L020 | A stack initially contains 2 and 6 from bottom to top. Execute push(9), pop(), pop(), push(4), push(7). Give the two removed values and final stack. | 2, 4, 7 — Removed 9 then 6; top = 2. |
| 141 | L096 | Trace the LMC program below with inputs 17 and 8. Give ACC and mailbox N after each instruction, and the output. [Source code supplied.] | 25 |
| 142 | L010 + L073 | Trace the C# fragment below. Give the value of total after each iteration and the output. [Source code supplied.] | 30 |
| 143 | L007 | Subtract 011000 0001 from 010000 0010 using a 6-bit two’s-complement fractional mantissa and 4-bit exponent. Give the normalised result. | 010000 0000 — 2 − 1.5 = 0.5. |
| 144 | L002 | Add 10110000 and 11011000 as 8-bit two’s-complement numbers. Give the stored binary result, denary result and whether overflow occurred. | 10001000 = −120 — No overflow; −120 is within −128 to 127. |
| 145 | L028 | The truth table below represents the output Q. a) Complete the Karnaugh map. b) Simplify the Boolean expression for Q using the Karnaugh map. Show your working. | Q = ¬B |
| 146 | L027 | Simplify (A ∧ B) ∨ (A ∧ C) using a named Boolean law. Then apply De Morgan's law to the negation of your simplified result. | ¬A ∨ (¬B ∧ ¬C) — The last two steps use De Morgan. |
| 147 | L143 | A browser sends an HTTP request over TCP/IP. Identify what TCP adds, what IP adds, and what the local link adds. Explain which information changes at each link in the model taught. | The link frame changes at each hop — TCP ports identify communicating applications; IP addresses support network delivery. |
| 148 | L136 | A table Enrolment has rows (12,M,Ada,Maths), (12,A,Ada,Art), (14,M,Ben,Maths). Its composite key is StudentID + CourseID. Identify the two partial dependencies and split it into 2NF tables. | StudentName depends on StudentID; CourseTitle depends on CourseID |
| 149 | L083 | A directed graph has edges A→B (4), A→C (2), C→B (1), B→D (3), C→D (8). Use Dijkstra's algorithm to find the shortest route from A to D. Show the distance updates. | A → C → B → D; cost 6 — Previous nodes: C←A, B←C, D←B. |
| 150 | L040 | A class called Device has public integer attributes ID and Power. Write a C# constructor that initialises them using two integer parameters. Test: new Device(3,50) and new Device(8,0). | new Device(3,50) → 3,50; new Device(8,0) → 8,0 |

### Deferred visual pass

- L102: BFS graph and queue.
- L103: Multicore waves.
- L105: Clock / D / Q timing diagram.
- L106: Connected full adders.
- L111: Logic circuit if useful.
- L114: Linked-list removal.
- L117: Bubble sort array states.
- L118: BST before/after leaf removal.
- L123: Hash probing diagram.
- L124: Linked-list insertion.
- L125: CPU register transfer.
- L130: BFS graph and queue.
- L137: Related tables/key links.
- L139: Merge sequence.
- L141: LMC mailbox visual if useful.
- L147: TCP/IP encapsulation.
- L148: 2NF table relationships.
- L149: Weighted graph and route.

Checkpoint: 150/300 Q4 records authored. Next: 151–200.

## Batch 151–200 — authored 12 December 2026

30 eligible Do Now records (151–160, 181–200); 161–180 are NEA lessons and not in the 300-record bank. Teacher-approved content-first production approach. Existing mapping and selected source teaching inspected, including L107,132,140,148,181,182,184–186,198–199 and previously inspected sources. Replaced low-demand Q4 prompts and refined selected Q3 retrievals. No shared CSS, JS or lesson entry changes; new graphics deferred. Source-level shape checks passed; actual C# execution, browser fit and full source-by-source review pending. L036–037 guided exceptions remain deferred.

| Lesson | Source | Question | Expected result |
|---|---|---|---|
| 151 | L148 | A laptop sends data wirelessly to a printer on the same wired LAN, then sends a request to a server on another network. Identify which of an access point, switch and router is needed for each stage and the information used by the switch and router. | Switch: MAC; router: destination IP |
| 152 | L020 | A linear queue has capacity 4, front = 0, rear = 1 and active values 11, 16. Apply dequeue, enqueue 23, enqueue 30, dequeue. Give the removed values, remaining items and final front and rear indexes. | 23, 30 — Removed: 11 then 16; front = 2; rear = 3. |
| 153 | L090 + L092 | A simplified CPU has PC = 80; memory address 80 contains ADD 4, and ACC initially holds 9. State the MAR, MDR and CIR values during fetch, and ACC after execution. Name the bus used to carry ADD 4 from memory. | ACC = 13; data bus carries ADD 4 |
| 154 | L134 + L140 | Customer records have IDs 10 and 20. Orders contain (OrderID, CustomerID): (1,10), (2,30), (3,20). Identify the primary and foreign keys and the order that violates referential integrity. | Reject order 2 — Customer.CustomerID and Order.OrderID are primary keys; Order.CustomerID is a foreign key. |
| 155 | L011 + L010 + L017 | Write a C# function CountAbove that accepts an integer array of four readings and an integer threshold. Return how many readings are strictly greater than the threshold. Test [4,8,8,12] with thresholds 8 and 12. | 8 → 1; 12 → 0 |
| 156 | L003 | An 8-bit register contains 10111001. Clear bits 5 and 0, then set bit 2 without changing any other bits. Give the two masks and the final register value. | AND DE; OR 04; result 9C |
| 157 | L132 | A client and server have established a shared symmetric session key after server authentication. Identify the purpose of authentication, the session key and symmetric encryption. Explain why validating the connection does not prove the website operator is honest. | The connection is protected; the operator may still be dishonest. — Encryption protects data in transit, not the intentions of the recipient. |
| 158 | L107 | A system has fixed-size pages of 100 bytes. Its page table maps page 0 to frame 2, page 1 to frame 5 and page 2 to frame 0. For virtual addresses 135 and 214, identify the page, offset and RAM address. RAM address = frame × 100 + offset. | 135 → 535; 214 → 14 — The offset stays the same. |
| 159 | L075 | Algorithm P performs n² operations and algorithm Q performs 2ⁿ operations. Calculate the operation counts for n = 2, 6 and 10. Which is more efficient by operation count at n = 10? | P: 100 versus 1024 operations |
| 160 | L136 | An enrolment table has a composite key StudentID + SubjectID and attributes StudentName and SubjectName. Example rows: (2,M,Jo,Maths), (2,C,Jo,Computing), (5,C,Kim,Computing). Identify the partial dependencies and split the table into 2NF. | StudentName depends only on StudentID; SubjectName depends only on SubjectID. |
| 181 | L011 + L009 | Write a C# function called DiscountPrice that accepts an integer price and a Boolean member. Members receive £3 off, but the returned price must not be negative. Non-members pay the original price. Assume price is non-negative. Test (10,true), (2,true), (10,false). | (10,true) → 7; (2,true) → 0; (10,false) → 10 |
| 182 | L181 | Trace the recursive C# function below for TriplePower(2). Show the call order and returned values. [Source code supplied.] | 9 |
| 183 | L182 | Trace the recursive function below for AddOdds(3). Give the return value for each call as the calls finish. [Source code supplied.] | 9 — Each active call keeps its own n. |
| 184 | L079 | Perform one complete ascending bubble sort pass on [7, 2, 9, 1, 4]. Show the array after each comparison, including comparisons where no swap occurs. | 2,7,1,4,9 — 9 is now fixed at the end. |
| 185 | L184 | An ascending bubble sort with early exit starts with [1, 3, 2, 5]. Give the array after each pass, the number of comparisons and the pass on which it stops. | Stops on pass 2; 5 comparisons — The second pass makes no swaps. |
| 186 | L185 | Insertion sort has a sorted section [3, 6, 9] followed by the next value 4. Show the array after every shift and insertion. | 3,4,6,9 |
| 187 | L186 | Merge the two sorted sublists [2, 5, 9] and [3, 5, 7]. Show the comparisons and output as it grows. If values are equal, take the left value first. | 2,3,5,5,7,9 |
| 188 | L025 | A sorted array contains 2, 7, 11, 16, 22, 29, 35, 43, 51. Trace a binary search for 43. Give low, high, mid and the checked value at each step. Indexes start at 0. | Found at index 7. |
| 189 | L021 | A directed graph has edges A→B, A→D, B→C, C→A and D→C. Draw the adjacency matrix using vertex order A, B, C, D. | Row A: 0,1,0,1 — Directed edges do not imply a reverse edge. |
| 190 | L083 | A directed graph has edges A→B (6), A→C (3), C→B (1), B→D (2), C→D (7). Use Dijkstra's algorithm to find the shortest path from A to D. Show the updated distances after each visited vertex. | A → C → B → D; cost 6 — Previous nodes: C←A, B←C, D←B. |
| 191 | L010 + L017 | An existing integer array points holds five game scores. Write C# code to find and display the smallest score. Test [9,4,7,4,8] and [−3,0,−7,2,−1]. | 9,4,7,4,8 → 4; −3,0,−7,2,−1 → −7 |
| 192 | L011 + L009 | Write a C# function ValidPin that receives a string pin and returns true only when the supplied string equals "4826". Test "4826", "4827" and an empty string. | 4826 → true; 4827 → false; Empty string → false — Illustrative comparison only; not a secure real login. |
| 193 | L002 | Calculate −35 + 19 using 8-bit two’s-complement binary. Show conversion of −35 and the binary addition. | 11110000 = −16 — No signed overflow: operands have different signs. |
| 194 | L004 | Convert binary fixed-point 101.011 to denary, treating it as unsigned. Show each place value contributing to the total. | 5.375 |
| 195 | L006 | Add 010100 0010 and 011000 0001. Use 6-bit two’s-complement fractional mantissas and 4-bit two’s-complement exponents. Give the normalised result. | 010000 0011 — 2.5 + 1.5 = 4. |
| 196 | L013 + L014 + L047 | An existing C# integer array seats has 3 rows and 4 columns. Write nested loops to set every cell to 1 if its row index equals its column index and 0 otherwise. | 0 → 1,0,0,0; 1 → 0,1,0,0; 2 → 0,0,1,0 |
| 197 | L020 | A stack initially contains 3 and 8 from bottom to top. Apply x = pop(), push(5), push(x), pop(). Give the removed values, x and final top index. | 3,5 — Removed 8 twice; x = 8; top = 1. |
| 198 | L020 | A linear queue has capacity 5, front = 1 and rear = 2. It contains 6, 9 at indexes 1 and 2. Apply x = dequeue(), enqueue(12), enqueue(x), dequeue(). State the remaining queue and final front and rear indexes. | 12,6 — x = 6; front = 3; rear = 4. |
| 199 | L198 | An index-based linked list has head = 0, next[0] = 2, next[2] = 1 and next[1] = −1. Insert a new node at index 3 immediately after index 2. Give the two assignments in the correct order and new traversal order. | 0 → 2 → 3 → 1 → null |
| 200 | L199 | Insert 30, 14, 45, 8 and 22 into an empty binary search tree in the order given. State the parent and side of 8 and 22. | 8: left of 14; 22: right of 14 |

### Deferred visual pass

- L151: Network topology and forwarding.
- L153: CPU register transfer.
- L154: Related records and invalid FK.
- L157: Client/server encryption stages.
- L158: Page/frame mapping.
- L160: 2NF table relationships.
- L183: Recursive call and return states.
- L184: Bubble sort array states.
- L185: Bubble sort early exit passes.
- L186: Insertion sort shifts.
- L187: Merge sequence.
- L190: Weighted graph and shortest path.
- L199: Linked-list pointer changes.

Checkpoint: 180/300 Q4 records authored. Next: 201–250.

## Batch 201–250 — authored 12 December 2026

50 Q4 records. Existing curriculum mapping and selected New Learning sources checked (L201–203,216,218,220,225,233,237,240 and previously inspected sources). Quicksort tasks explicitly follow the taught separate-list partition method. Existing shared formats reused; no CSS, JS or lesson entry changes. Q3 duplicates and incorrect source mappings selectively corrected. Source-level shape checks passed; full individual source verification, C# execution, browser rendering and classroom fit pending. New graphics and 036–037 exceptions remain deferred.

| Lesson | Source | Question | Expected result |
|---|---|---|---|
| 201 | L033 | An empty hash table has six locations, 0–5. Insert 11, 17, 23 and 6 using h(k) = k MOD 6 and linear probing. Give the stored index of every key. | 11→5; 17→0; 23→1; 6→2 |
| 202 | L027 | Simplify ¬(¬A ∨ (B ∧ C)) using Boolean algebra. Name the laws. | A ∧ (¬B ∨ ¬C) — De Morgan; double negation; De Morgan. |
| 203 | L028 | The truth table below represents output Q. a) Complete the Karnaugh map. b) Simplify Q using the map. Show your working. | Q = B |
| 204 | L030 | Two connected full adders add unsigned 11 and 11 with initial carry-in 0. Give the sum and carry-out at each bit position, and the complete binary result. | 110₂ = 6 |
| 205 | L010 + L017 | A sensor array readings contains five integers. Write C# code to calculate and display the sum of the readings below zero. Test [−2,4,−5,0,3] and [1,2,3,4,5]. | −2,4,−5,0,3 → −7; 1,2,3,4,5 → 0 |
| 206 | L020 | An undo stack holds action IDs 10 and 20, oldest first. The user performs action 30, undoes twice, performs action 40, then undoes once. State which actions are undone and what remains. | 10 remains — Undone in order: 30,20,40. |
| 207 | L013 + L014 | An existing 3 by 4 C# integer array grid starts at zero. Write nested loops to store the product of the row and column indexes in each cell. | 0 → 0,0,0,0; 1 → 0,1,2,3; 2 → 0,2,4,6 |
| 208 | L009 + L010 + L017 | Write C# code to total only the even values in an existing array a of four integers. Display the total. Test [3,4,6,1] and [1,3,5,7]. | 3,4,6,1 → 10; 1,3,5,7 → 0 |
| 209 | L004 | Convert unsigned fixed-point binary 110.101 to denary. Then multiply the result by 2². Show the place values and calculation. | 26.5 |
| 210 | L017 + L011 + L009 | An existing C# integer array scores has exactly four elements. Write a function ReadScore accepting the array and an integer index. Return −1 for an invalid index; otherwise return the requested value. Test [8,3,6,9] with indexes −1, 3 and 4. | −1 → −1; 3 → 9; 4 → −1 |
| 211 | L201 | A seven-location hash table uses h(k) = k MOD 7 and linear probing. Index 5 contains 12, index 6 contains 19 and index 0 contains 26; all others are empty. Trace a lookup for 26 and then for 33. | 26 found; 33 absent — The lookup stops on a match or the first empty location. |
| 212 | L021 | A directed graph has edges A→C, B→A, C→D and D→B. Add A→D and remove C→D. Draw the updated adjacency matrix in order A,B,C,D. | A→C, A→D, B→A, D→B |
| 213 | L007 | Subtract 010100 0001 from 011000 0010 using 6-bit two’s-complement fractional mantissas and 4-bit exponents. Give the normalised result. | 011100 0001 — 3 − 1.25 = 1.75. |
| 214 | L002 | Add −70 and −65 as 8-bit two’s-complement integers. The encodings are 10111010 and 10111111. Give the stored result and explain overflow. | 01111001; signed overflow — −135 is outside −128 to 127; stored result is +121. |
| 215 | L202 | Simplify ¬(A ∨ ¬(B ∧ C)) using Boolean algebra. Name each law. | ¬A ∧ B ∧ C |
| 216 | L009 + L011 | Write a C# function InRange that accepts integer seconds and returns true only for values 1 to 60 inclusive. Test 0, 1, 60, 61. | 0 → false; 1 → true; 60 → true; 61 → false |
| 217 | L216 | Use the first item as pivot in the taught list-based quicksort. Partition [5,9,2,7,1,5] into smaller and greater-or-equal lists. Show the sorted sublists and combined result. | 1,2,5,5,7,9 — Values equal to the pivot go in the right list in this version. |
| 218 | L083 | A directed graph has edges A→B (2), A→C (7), B→C (3), B→D (8), C→D (1). Use Dijkstra's algorithm to find the shortest route from A to D. | A → B → C → D; cost 6 — Previous nodes: B←A, C←B, D←C. |
| 219 | L218 | A weighted undirected graph has edges S–A=4, S–B=7, A–B=1, A–G=8, B–G=2. Trace Dijkstra from S to G. Give the final route and cost. | S → A → B → G; cost 7 — Previous nodes: A←S, B←A, G←B. |
| 220 | L011 + L012 | Write a C# procedure Award that accepts an integer score by reference and an integer bonus. Add the bonus only if it is positive. Test starting score 10, bonuses −2, 0 and 5 in separate calls. | −2 → 10; 0 → 10; 5 → 15 — Use ref in the call for score. |
| 221 | L220 | A* candidates have the following g and h values: P (5,4), Q (3,2), R (6,1). Compute f for each and select the next candidate. Then Q finds a route to R with g=4. Recalculate R's f. | Select Q first; R's revised f = 5 |
| 222 | L216 | Trace the first two partition levels of list-based quicksort for [8,3,10,1,5]. Use the first item of each non-trivial list as pivot, placing smaller items left. | 1,3,5,8,10 — Lists of length 0 or 1 are already sorted. |
| 223 | L198 | A linked list has head=1, next[1]=4, next[4]=2 and next[2]=−1. Insert new node index 3 after node 1. Give the two pointer assignments, then the new traversal order. | 1 → 3 → 4 → 2 → null |
| 224 | L052 | Insert 10, 20, 30 into an empty binary search tree in the order shown. State the parent and side of 30. | 30 is the right child of 20; the tree is unbalanced. |
| 225 | L041 | A class Wallet has a private integer balance. Write a public C# method Spend that accepts an integer amount and subtracts it only if amount is positive and no greater than balance. Test starting balance 20; amounts 0, 20 and 21 separately. | 0 → 20; 20 → 0; 21 → 20 |
| 226 | L056 | A binary tree has root A, children B and C. B has children D and E; C has right child F. Give the post-order and breadth-first traversals. | Post-order: D,E,B,F,C,A; breadth-first: A,B,C,D,E,F |
| 227 | L011 + L073 | Trace the function below for Check(3) and Check(6). It is intended to return twice the input. Identify the incorrect line and give the corrected line. [Source code supplied.] | Replace return n + 2; with return n * 2; |
| 228 | L041 | A class Book has a private Boolean field onLoan. Write a C# method Borrow that returns false if the book is already on loan. Otherwise set onLoan to true and return true. Test separately with onLoan false and true. | false → true; true; true → false; true |
| 229 | L011 + L009 | Write a C# function Delivery that accepts an integer order total. Return 0 for totals of £50 or more and 4 otherwise. Test 49,50,51. | 49 → 4; 50 → 0; 51 → 0 |
| 230 | L012 | Trace the C# code below. State the two printed values and give the one-line change needed to make the first printed value 15. [Source code supplied.] | Output: 10 then 15 — Change the first call to balance = Add(balance, 5); |
| 231 | L012 | Write a C# procedure ClampMinimum that accepts an integer by reference. If it is negative, change the original value to zero. Test −1, 0 and 6. | −1 → 0; 0 → 0; 6 → 6 |
| 232 | L010 | Trace the following C# loop. Show n and total after each iteration and state the output. [Source code supplied.] | 30 — The loop stops when n is no longer greater than 1. |
| 233 | L117 | A school wants a new booking system. Staff can review a working version every fortnight, but requirements are likely to change. Compare a sequential development approach with iterative development and recommend one for this project. | Iterative development — The school can review working increments and refine requirements. |
| 234 | L011 + L009 | A club accepts membership applications from ages 12 to 17 inclusive. Write a C# function IsEligible returning a Boolean. Test ages 11,12,17,18. | 11 → false; 12 → true; 17 → true; 18 → false |
| 235 | L009 + L011 | A validation function accepts integer marks from 0 to 80 inclusive. Give four tests at or immediately outside the two boundaries and one ordinary valid test. State the expected Boolean result for each. | −1 and 81 rejected; 0,40,80 accepted |
| 236 | L017 + L010 | An existing C# integer array stock contains four values. Write code to subtract 1 from every positive value, leaving zero unchanged. Test [0,3,1,5] and [0,0,0,0]. | 0,3,1,5 → 0,2,0,4; 0,0,0,0 → 0,0,0,0 |
| 237 | L009 + L011 | A function should return true for scores from 0 to 100 inclusive. It currently returns score > 0 && score < 100. Choose tests that reveal both faults and write the corrected Boolean expression. | score >= 0 && score <= 100 |
| 238 | L083 | A directed graph has edges A→B (5), A→C (2), C→B (2), C→D (9), B→D (3). Use Dijkstra's algorithm to find the shortest path to D from A. | A → C → B → D; cost 7 |
| 239 | L013 + L014 | An existing 3 by 3 C# integer array board holds game scores. Write nested loops to count cells that contain 0 and cells that contain 1 separately. Test rows [0,1,2], [1,0,1], [2,2,0]. | 0 → 3; 1 → 3 |
| 240 | L009 + L026 | A validator incorrectly accepts seconds when seconds >= 1 \|\| seconds <= 60. Trace the expression for 0, 30 and 61, then correct it. | seconds >= 1 && seconds <= 60 — Both bounds must be satisfied. |
| 241 | L240 | A booking service uses ValidateRequest, CheckCapacity, SaveBooking and SendConfirmation. Give the execution order and state what should happen when capacity is unavailable or saving fails. | Validate → Check → Save → Confirm — Only confirm after a successful save. |
| 242 | L027 | Simplify (X ∨ Y) ∧ (X ∨ Z) using a named Boolean law. Then negate the simplified expression and apply De Morgan's law. | ¬X ∧ (¬Y ∨ ¬Z) |
| 243 | L030 | Two full adders add unsigned 10 and 11, with an initial carry-in of 1. Give the sum and carry-out in both columns and the complete result. | 110₂ = 6 |
| 244 | L025 | A sorted array contains 1, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40. Trace a binary search for 28. Give low, high, mid and the checked value at each step. Indexes start at 0. | Found at index 7. |
| 245 | L029 | The truth table below represents output Q. a) Complete the Karnaugh map. b) Simplify Q using the map. Show your working. | Q = A |
| 246 | L017 + L010 | An existing C# integer array x contains four values. Write a loop to double values at even indexes only. Display the total of the modified array. Test [2,4,6,8]. | 2,4,6,8 → 4,4,12,8; 28 |
| 247 | L020 | A stack contains 4,9,2 from bottom to top and a queue contains 7,8 from front to rear. Pop from the stack, enqueue the returned value, then dequeue once. Give both final structures and the removed queue value. | Stack: 4,9; queue: 8,2 — Queue removed 7. |
| 248 | L031 | A rising-edge D-type flip-flop starts at Q=1. At successive rising edges D=0,1,1. Between the second and third edges D briefly changes to 0 and returns to 1. Give Q at the three edges and during the brief change. | 0,1,1,1 — No rising edge occurs during the brief change. |
| 249 | L003 | An 8-bit register contains 00010110. Logically shift left twice, then use AND to keep only the four least significant bits. Give the final binary and denary value. | 00001000 = 8 |
| 250 | L025 | A sorted array contains 2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42. Trace a binary search for 25. Give low, high, mid and the checked value at each step. Indexes start at 0. | Not found (−1). |

### Deferred visual pass

- L201: Hash table insertion and probing.
- L204: Connected full adders.
- L211: Hash lookup probing.
- L217: List-based quicksort partition.
- L218: Weighted graph and path.
- L219: Weighted graph and previous nodes.
- L221: A* candidate updates.
- L222: Quicksort sublists.
- L223: Linked-list pointers.
- L226: Tree traversal diagram.
- L233: Development cycles.
- L238: Weighted graph and shortest path.
- L241: Booking dependency flow.
- L243: Connected full adders.
- L248: Clock / D / Q timing diagram.

Checkpoint: 230/300 Q4 records authored. Next: 251–300.

## Batch 251–300 — authored 12 December 2026

50 Q4 records. Existing curriculum mapping and selected New Learning sources checked (L109,114,128,138,141,145,147,153,155,157 and previously inspected sources). Broadened repeated Q4 prompts to scheduling, page mapping, compression, SQL, networking, data structures, code and calculations. Existing shared formats reused; no CSS, JS or lesson entry changes. Q3 source mappings selectively corrected. Source-level shape checks passed; full individual source verification, C# and SQL execution, browser rendering and classroom fit pending. New graphics and 036–037 exceptions remain deferred.

| Lesson | Source | Question | Expected result |
|---|---|---|---|
| 251 | L202 | Use Boolean algebra to simplify ¬(A ∨ ¬B) ∨ ¬(A ∨ ¬C). Name the laws used. | ¬A ∧ (B ∨ C) — De Morgan, double negation and distribution. |
| 252 | L031 | A rising-edge D-type flip-flop starts at Q=0. D is 1 at the first rising edge, changes to 0 before a falling edge, then changes to 1 before the next rising edge. State Q after each event. | 1,1,1,1,1 — Only a rising edge samples D. |
| 253 | L101 | Six independent tasks each take 4 seconds. A final task takes 3 seconds and needs every earlier result. Calculate ideal total time with one, two and three identical cores. | 27 s, 15 s, 11 s — The final dependent task cannot start early. |
| 254 | L030 | Two full adders add unsigned 01 and 11 with initial carry-in 1. Show the sum and carry-out at each bit position and the complete result. | 101₂ = 5 |
| 255 | L025 | A sorted array contains 3, 7, 12, 18, 25, 31, 39, 46, 54. Trace a binary search for 7. Give low, high, mid and the checked value at each step. Indexes start at 0. | Found at index 1. |
| 256 | L010 + L017 | An existing integer array a contains four values. Write C# code to replace only positive values at odd indexes with twice their original value. Test [3,4,6,−2] and [1,0,3,5]. | 3,4,6,−2 → 3,8,6,−2; 1,0,3,5 → 1,0,3,10 |
| 257 | L008 + L001 | A text file contains 120 characters stored using 8 bits each and 30 additional characters stored using 16 bits each. Ignoring headers, calculate the total storage in bits and bytes. | 180 bytes |
| 258 | L090 + L092 | A simplified processor has PC=64, ACC=11 and memory[64]=ADD 6. Give the MAR, MDR and CIR values during fetch, and the final ACC. Identify which bus carries the instruction from memory. | ACC = 17; data bus |
| 259 | L003 | An 8-bit status register contains 10101101. Clear its two most significant bits, then toggle bit 2. Give both masks and the final hexadecimal result. | AND 3F; XOR 04; result 29 |
| 260 | L079 | Trace one ascending bubble sort pass on [4,9,2,7,3]. Give the array after every comparison, including where no swap occurs. | 4,2,7,3,9 |
| 261 | L011 + L017 + L010 | Write a C# function CountNegative accepting an array of five integers. Return how many elements are negative. Test [−1,0,4,−3,2] and [0,1,2,3,4]. | −1,0,4,−3,2 → 2; 0,1,2,3,4 → 0 |
| 262 | L186 | Merge the sorted lists [1,6,8] and [2,4,9]. Show each comparison and the growing result. | 1,2,4,6,8,9 |
| 263 | L002 | Subtract 38 from 21 using 8-bit two’s-complement arithmetic. Show the conversion of −38 and the addition. | 11101111 = −17 |
| 264 | L109 | Three jobs arrive: A at 0 with burst 5, B at 1 with burst 2 and C at 2 with burst 1. Trace non-preemptive first come first served and shortest job first. Give each execution interval. | FCFS: A,B,C; SJF: A,C,B — Both finish at time 8. |
| 265 | L107 | A page size is 200 bytes. Page 0 maps to frame 3, page 1 to frame 0 and page 2 to frame 4. Translate virtual addresses 175, 260 and 425. Use physical address = frame × 200 + offset. | 775,60,825 |
| 266 | L013 + L014 | An existing 4 by 3 integer array grid contains scores. Write nested loops to set each negative value to zero, preserving every other value. Test rows [−1,2,0], [3,−4,5], [0,6,−2], [1,2,3]. | 0 → 0,2,0; 1 → 3,0,5; 2 → 0,6,0; 3 → 1,2,3 |
| 267 | L202 | Simplify (P ∧ Q) ∨ (P ∧ R), then negate your result and use De Morgan's law. | ¬P ∨ (¬Q ∧ ¬R) — Distribution followed by De Morgan. |
| 268 | L216 | Use the first item as pivot in the taught list-based quicksort. Show the first partition of [7,4,9,2,7,1] and the first partition of its smaller sublist. | Sorted result: 1,2,4,7,7,9 |
| 269 | L009 + L011 | A temperature alarm should activate when a reading is below 5 or above 30. Write a C# function Alarm returning a Boolean. Test 4,5,30,31. | 4 → true; 5 → false; 30 → false; 31 → true |
| 270 | L203 | A three-input Boolean output Q is 1 for ABC = 000, 001, 100 and 101, and 0 for all other combinations. Draw a Karnaugh map and simplify Q. Use A for rows and BC for columns in the order 00, 01, 11, 10. | Q = ¬B |
| 271 | L007 | Subtract 010000 0001 from 011100 0010 using 6-bit two’s-complement fractional mantissas and 4-bit exponents. Give the normalised result. | 010100 0010 — 3.5 − 1 = 2.5. |
| 272 | L013 + L014 | An existing C# integer array marks has 3 rows and 2 columns. Write nested loops to count all marks that are at least 50. Test rows [49,50], [72,12], [50,48]. | 49,50 / 72,12 / 50,48 → 3 |
| 273 | L096 | Trace the LMC program below for inputs 4 and 13. Give ACC and mailbox X after each instruction and the output. [Source code supplied.] | 17 |
| 274 | L114 | A developer is testing source code interactively, preparing a translated executable for release, and converting assembly mnemonics to machine instructions. Choose the appropriate translator for each and justify. | Interpreter; compiler; assembler |
| 275 | L199 | Insert 40, 20, 55, 30 into an empty binary search tree in order. State the parent and side of 30. | 30 is the right child of 20. |
| 276 | L134 + L140 | A Pupil table has IDs 2,4,6. Enrolment records (PupilID,CourseID) are (2,A), (5,B), (6,A). Identify the invalid foreign key, explain why it fails and give a valid replacement that links to pupil 4. | Change (5,B) to (4,B) — Pupil 5 does not exist in the parent table. |
| 277 | L136 | A table OrderLine has composite key OrderID + ProductID. It also stores ProductName, Quantity and OrderDate. ProductName depends only on ProductID; OrderDate depends only on OrderID. Split the table into 2NF. | Quantity remains in OrderLine — OrderID and ProductID also link to the parent tables. |
| 278 | L138 | Table Pupil contains (Name,Year): (Sam,12), (Ada,13), (Ben,12), (Jo,12). Write SQL to return the names of year 12 pupils in alphabetical order. Give the output. | Ben, Jo, Sam |
| 279 | L138 | Tables Pupil(PupilID,Name) and Enrolment(PupilID,Course) contain pupils (2,Ada),(5,Ben) and enrolments (2,Maths),(2,Art),(5,Computing). Write an INNER JOIN to return names and courses. | Three joined rows — The same pupil can have multiple enrolments. |
| 280 | L109 | Three processes A, B and C arrive at times 0,1,3 with CPU bursts 6,3,1. Trace shortest remaining time scheduling. Give the intervals, assuming a running job is not preempted on a tie. | A,B,C,A; all finish at 10 |
| 281 | L041 | A class Account has a private integer balance. Write a public C# method Withdraw returning false if amount is not positive or exceeds balance. Otherwise subtract amount and return true. Start balance 20; test 0,20,21 separately. | 0 → false; 20; 20 → true; 0; 21 → false; 20 |
| 282 | L025 | A sorted array contains 5, 11, 16, 24, 33, 41, 50, 62. Trace a binary search for 34. Give low, high, mid and the checked value at each step. Indexes start at 0. | Not found (−1). |
| 283 | L148 | A wireless laptop sends a document to a wired printer on the same LAN and later accesses a remote server. Explain the roles of the access point, switch and router and identify the address type each forwarding device uses. | Access point and switch for local delivery; router for remote network |
| 284 | L145 | A message is split into packets 1,2,3,4. Packets arrive in order 3,1,4; packet 2 is missing. Explain how reliable TCP delivery handles this and why packet switching can produce this arrival order. | Original data reconstructed in order — Packets can take different routes or experience different delays. |
| 285 | L147 | A school's server must accept a required web service but block other incoming connections. Explain how a firewall, encryption and authentication address different risks. | Use all three — Permitting required traffic does not by itself make the service secure. |
| 286 | L003 | An 8-bit register stores F2 in hexadecimal. Apply a logical right shift by two positions, then XOR with 00001111. Give the final hexadecimal and binary result. | 00110011 = 33₁₆ |
| 287 | L128 | Encode AAAAABBCCCCA using run-length encoding as a count followed by a symbol. Each count and symbol occupies one byte. Compare encoded and original sizes. | 5A2B4C1A; 4 bytes saved |
| 288 | L031 | A rising-edge D-type flip-flop starts at Q=1. D is 0 at rise 1, changes to 1 between edges, is 1 at rise 2, then 0 at rise 3. Give Q after each rise and after the intermediate change. | 0,0,1,0 |
| 289 | L002 + L003 | An 8-bit signed two’s-complement register contains 10010110. Represent its value in denary, then arithmetically shift right twice and give the result. | 11100101 = −27 |
| 290 | L030 | Two full adders add unsigned 10 and 10, initial carry-in 0. Show the input triple and output pair for each bit position, then combine the result. | 100₂ = 4 |
| 291 | L017 + L010 | An existing integer array a contains three values. Write C# code to create a new four-element array b, copy all values in order and append 12. Test a = [3,5,7]. | 3,5,7 → 3,5,7,12 |
| 292 | L083 | A directed graph has A→B (5), A→C (3), C→B (1), C→D (7), B→D (2). Trace Dijkstra from A to D and state the shortest route. | A → C → B → D; cost 6 |
| 293 | L013 + L014 | An existing C# integer array grid has 3 rows and 4 columns. Write nested loops to count non-zero cells on the perimeter (first or last row or column). Test rows [1,0,2,4], [0,1,0,0], [9,9,9,2]. | 1,0,2,4 / 0,1,0,0 / 9,9,9,2 → 7 |
| 294 | L199 | Insert 35, 18, 48, 12, 25 into an empty binary search tree in order. State the parent and side of 25. | 25 is the right child of 18. |
| 295 | L202 | Simplify ¬(¬A ∧ (B ∨ C)) using Boolean algebra. Name the laws used. | A ∨ (¬B ∧ ¬C) — De Morgan and double negation. |
| 296 | L020 | A stack begins with values 2,5 from bottom to top. Execute push(8), x=pop(), pop(), push(x+1). Give the removed values, x and final stack. | 2,9 — Removed 8 then 5; x = 8; top = 1. |
| 297 | L008 + L001 | A file uses 8-bit codes for 240 characters. A different encoding uses 16 bits for each of the same characters. Calculate the file size in bytes for both formats and the extra storage. | 240 bytes versus 480 bytes — Extra 240 bytes, ignoring headers. |
| 298 | L220 | A* has candidates B with g=3,h=5, C with g=6,h=1, and D with g=4,h=4. Calculate each f and select the next candidate. A new route reduces B's g to 1; give B's revised f. | Select C initially; B's revised f = 6 |
| 299 | L045 | Write a recursive C# function Power3 that returns 3 raised to the power n for a non-negative integer n. The result at n=0 is 1. Test n=0,2,3. | 0 → 1; 2 → 9; 3 → 27 |
| 300 | L033 | A hash table has indexes 0–6. Use h(k)=k MOD 7 with linear probing to insert 6,13,20,1 and 8 in that order. Give final indexes and explain where wrap-around occurs. | 6→6; 13→0; 20→1; 1→2; 8→3 — After index 6 the next check is index 0. |

### Deferred visual pass

- L252: Clock/D/Q timing diagram.
- L253: Parallel and dependent task timeline.
- L254: Connected full adders.
- L258: CPU register transfer.
- L260: Bubble sort array states.
- L262: Merge sequence.
- L264: Scheduling timeline.
- L265: Page/frame mapping.
- L268: Quicksort sublists.
- L270: Three-input blank K-map question resource.
- L273: LMC mailbox states.
- L276: Key relationships.
- L277: 2NF relationships.
- L279: Join links.
- L280: SRT scheduling timeline.
- L283: Network topology.
- L284: Packet reassembly.
- L285: Network defence layers.
- L288: Clock/D/Q timing diagram.
- L290: Connected full adders.
- L292: Weighted graph and path.
- L298: A* candidate updates.
- L300: Hash probing diagram.

Checkpoint: 280/300 Q4 records authored. Next: 301–320.

## Batch 301–320 — authored 12 December 2026

20 Q4 records. Existing curriculum mapping and selected New Learning sources checked, including L110,127,144,232,236 and previously inspected sources. Tasks cover complexity, C#, OCR A Level file-handling pseudocode as taught, SQL, Boolean algebra, full adders, bitwise masks, quicksort, recursion, RLE, Karnaugh maps, scheduling, floating point, paging, relational databases, networking, Dijkstra and queues. No shared CSS, JS or lesson entry changes. Nine Q3 retrievals refined. Final batch structural checks passed. Entire central bank inventory: 300 eligible lessons, 300 nonblank Q4 prompts, 300 structured worked/trace records; no missing records. 161–180 remain excluded NEA lessons. This inventory does not establish live rendering or full content verification. C#/SQL execution, individual source and answer review, graphical resource completion, renderer compatibility and classroom/mobile fit remain pending. 036–037 guided exceptions remain deferred.

| Lesson | Source | Question | Expected result |
|---|---|---|---|
| 301 | L075 | Algorithm A performs n² operations. Algorithm B performs 2ⁿ operations. Calculate both counts for input sizes 4, 7 and 10. Which algorithm performs fewer operations at n = 10? | Algorithm A: 100 versus 1024 operations |
| 302 | L011 + L017 + L010 | Write a C# function CountBetween that accepts an array of five integers and returns the number of values from 10 to 20 inclusive. Test [9,10,15,20,21] and [0,5,21,22,30]. | 9,10,15,20,21 → 3; 0,5,21,22,30 → 0 |
| 303 | L232 | A text file names.txt contains three lines: Ada, Bo and Cy. The OCR A Level examination pseudocode below reads the file. Trace the output and count after each iteration, then give the final output. [Source code supplied.] | Ada, Bo, Cy, 3 (on separate lines) — After the third read, endOfFile() is true. |
| 304 | L138 | Table Result contains (Name,Mark): (Ari,48), (Bo,72), (Cy,50), (Di,82). Write an SQL query returning Name and Mark for marks of at least 50, ordered by Mark from highest to lowest. Give the result. | Three records, ordered 82, 72, 50 |
| 305 | L202 | Simplify ¬(¬P ∨ (Q ∧ ¬R)) using Boolean algebra. Name the laws used. | P ∧ (¬Q ∨ R) |
| 306 | L030 | Two connected full adders add unsigned 01 and 10 with an initial carry-in of 1. Give the sum and carry-out for each column, then the complete binary result. | 100₂ = 4 |
| 307 | L003 | An 8-bit register contains hexadecimal C7. Clear bit 7, then set bit 4. Bit 0 is the rightmost bit. Give both masks and the final hexadecimal value. | AND 7F; OR 10; result 57₁₆ |
| 308 | L216 | Use the first item as pivot in the taught list-based quicksort. Partition [6,3,8,1,6,4]. Then partition the smaller sublist using the same rule. Give the final sorted list. | 1,3,4,6,6,8 — Equal values enter the right sublist. |
| 309 | L013 + L014 + L047 | An existing C# integer array grid has 3 rows and 3 columns. Write nested loops to calculate the sum of values in the first and last columns only. Test rows [1,2,3], [4,5,6], [7,8,9]. | 1,2,3 / 4,5,6 / 7,8,9 → 30 |
| 310 | L182 | Trace the recursive C# function below for SumEven(3). Give the order in which calls finish and the value each returns. [Source code supplied.] | 12 — Calls are made from n=3 down to n=0; returns occur in reverse order. |
| 311 | L128 | Encode AAABBBBBCCAAA using run-length encoding as count then symbol. Each count and symbol uses one byte. Calculate the original and encoded sizes, and the number of bytes saved. | 3A5B2C3A; 5 bytes saved |
| 312 | L203 | A three-input Boolean output Q is 1 for ABC = 010, 011, 110 and 111, and 0 for all other combinations. Draw a Karnaugh map and simplify Q. Use A for rows and BC for columns in the order 00, 01, 11, 10. | Q = B |
| 313 | L110 | Three processes A, B and C are ready at time 0, in that order. CPU bursts are 5, 3 and 2 time units. Use round-robin scheduling with a time quantum of 2. Give each execution interval. Ignore switching overhead. | Completion times: C=6, B=9, A=10 |
| 314 | L009 + L011 | A library charges a fine of 20 pence for each overdue day. Write a C# function Fine that accepts days overdue and returns the fine in pence, capped at 100 pence. Assume days is non-negative. Test 0, 4, 5 and 6. | 0 → 0; 4 → 80; 5 → 100; 6 → 100 |
| 315 | L007 | Subtract 011000 0001 from 010000 0011 using a 6-bit two’s-complement fractional mantissa and 4-bit exponent. Give the normalised result. | 010100 0010 — 4 − 1.5 = 2.5; discard the carry. |
| 316 | L107 | A virtual memory system has pages of 100 bytes. Page 0 maps to frame 4, page 1 to frame 2 and page 2 is not in RAM. Translate virtual addresses 35 and 168 into physical addresses; explain what happens when address 240 is accessed. Use frame × 100 + offset. | 435 and 268; page 2 must be loaded — The OS updates the page table when the required page is loaded. |
| 317 | L134 + L140 | A Member table has MemberID values 3 and 7. A Loan table contains (LoanID,MemberID): (11,3), (12,9), (13,7). Identify each primary key and the foreign key. Explain which loan violates referential integrity. | Loan 12 is invalid — MemberID 9 has no matching record in Member. |
| 318 | L144 + L148 + L143 | A browser requests a webpage from a named server on another network. Explain the roles of DNS, the destination IP address and the router. State which address a local switch uses to forward Ethernet frames. | DNS resolves names; routers use IP; switches use MAC |
| 319 | L218 | An undirected weighted graph has edges S–A=3, S–B=8, A–B=2, A–G=9, B–G=4. Use Dijkstra's algorithm from S to G. Show the updated distances and give the shortest route and cost. | S → A → B → G; cost 9 — Previous nodes: A←S, B←A, G←B. |
| 320 | L020 | A linear queue has capacity 5, front=0 and rear=1, with values 5 and 8. Dequeue into x, enqueue 12, enqueue x, then dequeue again. Give the final queue, the value of x and the final front and rear indexes. | 12,5 — x = 5; front = 2; rear = 3. |

### Deferred visual pass

- L303: File cursor and line-read states.
- L306: Connected full adders.
- L308: Quicksort partition states.
- L310: Recursive call stack and returns.
- L311: RLE runs and encoded storage.
- L312: Three-input blank K-map resource and literal comparison.
- L313: Round-robin scheduling timeline.
- L316: Page/frame mapping.
- L317: Database key relationships.
- L318: DNS and routing diagram.
- L319: Weighted graph and shortest path.

Checkpoint: 300/300 Q4 records authored. Question-writing phase complete. Next: consolidate deferred visual requirements and audit reusable renderer compatibility before visual implementation. Keep lesson navigation, source ownership and approved classroom presentation standard intact.
