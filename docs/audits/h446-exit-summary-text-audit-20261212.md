# H446 Exit Summary — text-only audit (12 December 2026)

## Scope and safeguards
Lesson 225 is the approved model: Today we learned… (short recap), Next lesson… (mapped lesson title and a short first-objective preview). Preserve all other phases, shared CSS/JS, J277, protected NEA and assessment endings. No lesson or runtime assets changed by this audit.

The current shared renderer (assets/h446-lesson/exit-summary.js) reads the existing overview objectives for both the recap and the next-lesson preview. It has no independent text override. Changing a legacy exit section's text will not change the generated summary; changing an overview objective would affect another phase. Proposed wording below is therefore recorded only, not published to students.

## Coverage
300 mapped lessons (001–160 and 181–320); 161–180 are protected NEA slots. All adjacent mapped lesson pairs match the published H446 Q1 previous-lesson relationship (source audit, not a browser test). 036 and 037 are guided mind maps without the regular shared engine or exit section in their published route. The renderer also protects assessments and may omit a preview at a gap or the end of a year.

## Initial review: 001–020
All 20 have an overview objective list, exit section and shared lesson script; no assessment opt-out was found in these pages' You Do section. Source-based review only; classroom/browser checks outstanding. 021 first objective also checked for preview of 020.

| Lesson | Topic | Decision |
| --- | --- | --- |
| 001 | Data types and unsigned binary | Keep |
| 002 | Signed integers and binary arithmetic | Proposed concise recap |
| 003 | Hexadecimal, shifts and masks | Proposed concise recap |
| 004 | Denary to floating point | Proposed concise recap |
| 005 | Floating point to denary | Keep |
| 006 | Floating-point addition | Keep |
| 007 | Floating-point subtraction | Keep |
| 008 | ASCII and Unicode | Keep |
| 009 | Sequence and branching | Keep |
| 010 | Iteration | Keep |
| 011 | Modularity, functions and procedures | Keep |
| 012 | Scope and parameter passing | Keep |
| 013 | Noughts and Crosses 1 | Keep |
| 014 | Noughts and Crosses 2 | Keep |
| 015 | Noughts and Crosses 3 | Keep |
| 016 | Noughts and Crosses 4 | Keep |
| 017 | Arrays | Keep |
| 018 | Records, lists and tuples | Keep |
| 019 | Linked lists | Keep |
| 020 | Stacks and queues | Keep |

## Proposed text (not published)
002:
- Convert between denary, sign-and-magnitude and two's complement.
- Add binary integers and subtract using two's complement.
- Explain signed overflow and range; compare logical and arithmetic right shifts.

003:
- Convert between hexadecimal, binary and denary.
- Apply fixed-width logical shifts and compare logical and arithmetic right shifts.
- Use AND, OR and XOR masks to inspect, clear, set and toggle bits.

004:
- Convert denary fractions to binary.
- Represent positive and negative numbers using a two's-complement mantissa and exponent.
- Normalise floating-point numbers without changing their value.

Preview wording for 001 (next: 002): Convert between denary, sign-and-magnitude and two's complement.
Preview wording for 002 (next: 003): Convert positive integers between hexadecimal, binary and denary.
Preview wording for 003 (next: 004): Convert denary fractions to binary.

## Progress
20/300 wording review completed; 3 proposed recaps, 17 retained. Next batch: 021–030. No source lesson changes made. An exit-only text source would require separate approval of a narrowly scoped implementation, or retain the existing generated text unchanged.
