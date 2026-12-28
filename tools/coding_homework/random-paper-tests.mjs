// Paper presentation only. The canonical test input, expected result and test type remain unchanged.
// Apply only to the 36 random-number challenges after teacher-preview validation.
export const randomPaperTestInstruction="For repeated runs, predict the allowed output or range. For temporary tests, replace random results with the listed values in order, using successive loop iterations where applicable. Restore the random calls afterwards. Predict the expected result and identify the test data type.";
export function randomPaperTestLabel(input){
 if(input==="Repeated normal runs (no input)")return "Repeated runs (no input)";
 const match=String(input).match(/^Temporary test: (?:replace random call\(s\) with|substitute random results) (-?\d+(?:, -?\d+)*) in order; restore (?:random calls )?afterwards(?: \((?:use the listed values in successive loop iterations|use successive values in the loop)\))?\.$/);
 if(!match)throw Error("Unrecognised random paper test setup: "+input);
 return "Substitute: "+match[1];
}
