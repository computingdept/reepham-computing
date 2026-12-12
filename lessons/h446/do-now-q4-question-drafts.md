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
