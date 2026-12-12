# H446 Do Now Q4 — proposed questions and model answers

Status: draft review, not published. Authority for allocation: [balanced v3](do-now-q4-practical-skills.md); compare [existing master question map](do-now-question-map.md). Preserve Q1–Q3, shared presentation, NEA 161–180 and guided/specialist routes. Only use earlier taught content. Each question is a 2–3 minute target, with separate answer reveal. Retain matching existing prompts/answers where useful; RHS-authored retrieval, not attributed as actual OCR exam questions. Exact displayed content still requires browser/runtime check.

## Approved Q4 programming rule — 12 December 2026

For code-writing challenges, use a short meaningful scenario, clear requirements and only necessary inputs/assumptions. Students select the construct and write the C# code independently. Do not supply the algorithm or starter code unless tracing, debugging or code completion is the intended skill. Keep questions achievable within 2–3 minutes, and model formatted code and useful test cases on the separate answer screen. Retain non-programming practical challenge types unchanged.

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

## Checkpoint

10/300 drafted/reviewed; 7 retain, 1 answer-only refinement, 2 question/answer refinements. All proposed numbered sources earlier than destination; six early-course source overlaps retained as documented in v3. No new content introduced before teaching. 001 GCSE diagnostic, not an assumption of universal prior attainment. Exact source-level bank and authored markup compatibility, OCR selection exam evidence and classroom fit remain pending before implementation. L010 scenario-based Q4 implemented and committed; L009 remains draft. Other implementation decisions unchanged. Next: 011–020.
