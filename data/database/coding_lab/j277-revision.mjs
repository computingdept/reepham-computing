// Editorial specification index only. All questions, hints and solutions are loaded from the canonical bank.
export const revisionGroups=[
  {
    "id": "1.2",
    "label": "Memory and storage"
  },
  {
    "id": "1.4",
    "label": "Network security"
  },
  {
    "id": "2.1",
    "label": "Algorithms"
  },
  {
    "id": "2.2",
    "label": "Programming fundamentals"
  },
  {
    "id": "2.3",
    "label": "Producing robust programs"
  },
  {
    "id": "2.4",
    "label": "Boolean logic"
  }
];
export const revisionEntries=[
  {
    "challengeId": "j277-171",
    "group": "1.2",
    "specPoint": "1.2.4",
    "label": "Image file size",
    "theory": "Image size in bits = width × height × colour depth. Divide by 8 to convert bits to bytes. Allocation in 64-byte blocks is a programming extension, not additional required theory.",
    "refs": [
      "cast",
      "multiply",
      "division",
      "output"
    ]
  },
  {
    "challengeId": "j277-177",
    "group": "1.2",
    "specPoint": "1.2.4",
    "label": "Binary to denary",
    "theory": "Each binary digit has a positional weight that is a power of two. Multiply each digit by its weight and add the results.",
    "refs": [
      "cast",
      "for",
      "power",
      "output"
    ]
  },
  {
    "challengeId": "j277-49",
    "group": "1.4",
    "specPoint": "1.4.2",
    "label": "Password authentication",
    "theory": "Authentication checks a claimed identity. This fictional hard-coded password is only a classroom demonstration, not a secure real login system.",
    "refs": [
      "input",
      "selection"
    ]
  },
  {
    "challengeId": "j277-511",
    "group": "1.4",
    "specPoint": "1.4.2",
    "label": "Authentication checks",
    "theory": "Access decisions can check multiple credentials and time limits. This exercise simulates a decision; it does not implement secure code delivery or a production authentication system.",
    "refs": [
      "input",
      "cast",
      "selection",
      "logic"
    ]
  },
  {
    "challengeId": "j277-13",
    "group": "2.1",
    "specPoint": "2.1.3",
    "label": "Bubble sort and linear search",
    "theory": "Bubble sort repeatedly compares neighbouring values; linear search examines entries one at a time. Parallel arrays must preserve the association between a name and its score.",
    "refs": [
      "arrays",
      "for",
      "selection",
      "logic"
    ]
  },
  {
    "challengeId": "j277-267",
    "group": "2.1",
    "specPoint": "2.1.3",
    "label": "Linear search",
    "theory": "Linear search examines values in sequence. This challenge uses a sentinel as a programming extension to ensure the loop terminates.",
    "refs": [
      "arrays",
      "while",
      "selection"
    ]
  },
  {
    "challengeId": "j277-287",
    "group": "2.1",
    "specPoint": "2.1.3",
    "label": "Insertion into a sorted list",
    "theory": "Insertion sort builds a sorted portion by inserting a value in the correct position. This task practises a single insertion step, not a complete insertion sort.",
    "refs": [
      "arrays",
      "while"
    ]
  },
  {
    "challengeId": "j277-28",
    "group": "2.2",
    "specPoint": "2.2.1",
    "label": "Sequence",
    "theory": "Sequence executes instructions in order. Variables store values and assignment updates them.",
    "refs": [
      "cast",
      "multiply",
      "output"
    ]
  },
  {
    "challengeId": "j277-32",
    "group": "2.2",
    "specPoint": "2.2.1",
    "label": "Selection",
    "theory": "Selection chooses which statements execute according to a condition.",
    "refs": [
      "cast",
      "selection",
      "output"
    ]
  },
  {
    "challengeId": "j277-34",
    "group": "2.2",
    "specPoint": "2.2.1",
    "label": "Count-controlled iteration",
    "theory": "Count-controlled iteration repeats a known number of times. A running total is updated inside the loop.",
    "refs": [
      "cast",
      "for",
      "output"
    ]
  },
  {
    "challengeId": "j277-118",
    "group": "2.2",
    "specPoint": "2.2.2",
    "label": "Data types and casting",
    "theory": "String concatenation joins text; integer addition adds numbers. Casting converts a value to another type.",
    "refs": [
      "input",
      "cast",
      "output"
    ]
  },
  {
    "challengeId": "j277-46",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "String manipulation",
    "theory": "A string is a sequence of characters. Its length includes spaces.",
    "refs": [
      "input",
      "length",
      "output"
    ]
  },
  {
    "challengeId": "j277-37",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "One-dimensional arrays",
    "theory": "An array stores related elements accessible by index. OCR ERL indexing starts at zero.",
    "refs": [
      "arrays",
      "for",
      "output"
    ]
  },
  {
    "challengeId": "j277-65",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "Two-dimensional arrays",
    "theory": "A two-dimensional array uses a row and column index to access an element.",
    "refs": [
      "grid",
      "for",
      "cast"
    ]
  },
  {
    "challengeId": "j277-40",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "Procedures",
    "theory": "A procedure is a named reusable subprogram that can be called from the main program.",
    "refs": [
      "procedure",
      "output"
    ]
  },
  {
    "challengeId": "j277-43",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "Functions",
    "theory": "A function returns a value. Parameters allow information to be passed into a subprogram.",
    "refs": [
      "function",
      "selection",
      "for"
    ]
  },
  {
    "challengeId": "j277-52",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "File handling",
    "theory": "Open a file, read or write using its handle, then close it. File operations allow data to persist outside a program.",
    "refs": [
      "file",
      "output"
    ]
  },
  {
    "challengeId": "j277-67",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "Reading until end of file",
    "theory": "A condition-controlled loop can continue reading while the end of a file has not been reached.",
    "refs": [
      "file",
      "while",
      "output"
    ]
  },
  {
    "challengeId": "j277-53",
    "group": "2.2",
    "specPoint": "2.2.3",
    "label": "Random numbers",
    "theory": "Random number generation can model an unpredictable event such as rolling a die.",
    "refs": [
      "random",
      "output"
    ]
  },
  {
    "challengeId": "j277-63",
    "group": "2.3",
    "specPoint": "2.3.1",
    "label": "Length validation",
    "theory": "A length check rejects input that does not have the required number of characters. Validation does not prove the input is correct.",
    "refs": [
      "input",
      "length",
      "selection"
    ]
  },
  {
    "challengeId": "j277-70",
    "group": "2.3",
    "specPoint": "2.3.1",
    "label": "Repeated validation",
    "theory": "A condition-controlled loop can repeat input until it meets a validation rule.",
    "refs": [
      "input",
      "length",
      "while"
    ]
  },
  {
    "challengeId": "j277-468",
    "group": "2.3",
    "specPoint": "2.3.1",
    "label": "Range validation",
    "theory": "A range check tests that a value is within specified inclusive or exclusive limits.",
    "refs": [
      "cast",
      "logic",
      "selection"
    ]
  },
  {
    "challengeId": "j277-198",
    "group": "2.4",
    "specPoint": "2.4.1",
    "label": "AND, OR and NOT",
    "theory": "AND is true when both inputs are true; OR is true when at least one input is true; NOT reverses a Boolean value. Combine these operators to model a logical condition.",
    "refs": [
      "cast",
      "logic",
      "output"
    ]
  }
];
export const revisionReferences={
  "input": {
    "syntax": "name = input(\"Name\")",
    "meaning": "Input a string"
  },
  "cast": {
    "syntax": "number = int(input(\"Number\"))",
    "meaning": "Read and cast to an integer"
  },
  "multiply": {
    "syntax": "area = length * width",
    "meaning": "Multiplication"
  },
  "division": {
    "syntax": "a DIV b\na MOD b",
    "meaning": "Integer division and remainder"
  },
  "power": {
    "syntax": "2 ^ n",
    "meaning": "Exponentiation"
  },
  "output": {
    "syntax": "print(value)",
    "meaning": "Display a value"
  },
  "selection": {
    "syntax": "if score >= 10 then\n    print(\"High\")\nelse\n    print(\"Low\")\nendif",
    "meaning": "Selection"
  },
  "for": {
    "syntax": "for i = 0 to 2\n    print(i)\nnext i",
    "meaning": "Count-controlled iteration"
  },
  "while": {
    "syntax": "while number < 10\n    number = number + 1\nendwhile",
    "meaning": "Condition-controlled iteration"
  },
  "logic": {
    "syntax": "(a AND b) OR NOT c",
    "meaning": "Combine Boolean operators"
  },
  "arrays": {
    "syntax": "array values[3]\nvalues[0] = 7",
    "meaning": "Declare a one-dimensional array and access an index"
  },
  "grid": {
    "syntax": "array grid[2,3]\ngrid[0,1] = 7",
    "meaning": "Declare a two-dimensional array and access an element"
  },
  "length": {
    "syntax": "size = name.length",
    "meaning": "String length"
  },
  "procedure": {
    "syntax": "procedure greet()\n    print(\"Hello\")\nendprocedure\ngreet()",
    "meaning": "Define and call a procedure"
  },
  "function": {
    "syntax": "function double(value)\n    return value * 2\nendfunction\nresult = double(3)",
    "meaning": "Define and call a function with a return value"
  },
  "file": {
    "syntax": "file = open(\"example.txt\")\nline = file.readLine()\nfile.close()",
    "meaning": "Open, read and close a text file; endOfFile() checks for the end"
  },
  "random": {
    "syntax": "number = random(1,10)",
    "meaning": "Generate a random integer in a range"
  }
};
