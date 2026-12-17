# Coding Lab — independent problem statement audit
17 December 2026

## Scope and criteria
A learner must know the problem, relevant data, required behaviour, output and exceptional cases without opening I Do or We Do. A short context is not enough. A simple task may need only one or two sentences; do not add needless text or reveal implementation steps. Method signatures, mandated algorithm and other assessment constraints should be visible where genuinely required. Existing requirements, tests and solutions supply the source of truth. Do not infer new functionality or alter worked traces.

This is a review of the visible story, not a judgement that the underlying programming requirements are absent. Ready means the central input-to-output task is understandable, not that every contract detail or example is perfect. Partial means the task is identifiable but material details are missing. Context only means no usable task contract is stated.

Source blobs: H446 783e4ec8ad96e0e6dcfed3f0ac3383eb79a138bb; J277 challenges 966f5291e239c8185e8b3828bbba1308daf67ceb; J277 implementations 001–018 c36b467bab8a6f88f480313bd900656b8dd33f8e, 019–038 0e32af65aa62efac40a7b388b2fc73e967879444. H446 review mode hides the requirement list and J277 collapses detailed writing requirements, so the scenario is not always self-contained. Audit only: no live question, model, trace, test, renderer or booklet changes.

## Initial reviewed records
H446: all 48 stories. J277: first 38 stories; 477 not yet reviewed. Total 86/563 reviewed. Per-record classifications are editorial judgements.

| Bank | Ready | Partial | Context only | Reviewed |
|---|---:|---:|---:|---:|
| H446 | 1 | 38 | 9 | 48 |
| J277 | 3 | 15 | 20 | 38 |

## H446
| ID | Challenge | Original visible wording | Classification | Required clarification | Status |
|---|---|---|---|---|---|
| 001 | Running total | A games club records the points earned in three rounds. Calculate the total. | Partial | Explicit request to read three scores and display total. | Not edited |
| 002 | Find the first match | A club stores member numbers in an array. Find the index of the first matching number. The first array element has index 0. | Partial | Actual array, requested value, first-match output and missing result. | Not edited |
| 003 | Factorial calculator | A maths tool calculates the factorial of an integer between 0 and 10. | Partial | Input and output; invalid input rule. | Not edited |
| 004 | Circular print queue | A printer can hold three waiting jobs. Implement a bounded circular queue using an array, not a built-in Queue. | Partial | Queue operations, return values and test sequence. | Not edited |
| 005 | Player health system | Create a class for a player in a game. Each player has their own name and health. | Context only | Damage rule, independent objects and observable health. | Not edited |
| 006 | Digital wallet | A digital wallet protects its balance. Spending must never make the balance negative. | Context only | Starting balance, spend amount, accept/reject rules and outputs. | Not edited |
| 007 | Delivery charges | A shop offers standard and express deliveries. Different delivery types calculate their own charge. | Context only | Charges, mixed delivery objects and output. | Not edited |
| 008 | Library lending system | A small library needs a catalogue of books that can be borrowed and returned. Design cooperating classes. | Context only | Book IDs, add/borrow/return behaviour and observable results. | Not edited |
| 009 | Ticket category | A cinema uses a person's age to choose a ticket category. Ages must be whole numbers from 0 to 120. | Partial | Ticket threshold and exact messages. | Not edited |
| 010 | Score bonus | A game doubles a score for a display without changing the original, then adds a bonus to the original score. | Partial | Input, bonus of 3 and three displayed values. | Not edited |
| 011 | Find the locker | Locker numbers are stored in a sorted integer array. Find the zero-based index of a requested locker using binary search. | Partial | Actual array, target and absent result. | Not edited |
| 012 | Undo stack | An editor remembers up to three positive action IDs. Implement a last-in, first-out stack using an array. | Partial | Push/pop/peek behaviour and full/empty returns. | Not edited |
| 013 | Visitor counters | Two museum entrances each have their own visitor counter. The counters must keep separate totals. | Context only | Counter starting values, increment and observable independent totals. | Not edited |
| 014 | Seat reservation | A theatre seat can be available or reserved. Only valid state changes are allowed. | Context only | Reserve/cancel behaviour and returns. | Not edited |
| 015 | School members | A school stores a member's name. A pupil also has a year group. Use inheritance to share the name behaviour. | Context only | What to construct and display. | Not edited |
| 016 | Shape area collection | A design tool stores rectangles and squares together. Calculate the total area using a polymorphic collection. Dimensions are positive integers small enough to avoid overflow. | Partial | Shape types, dimensions/inputs and total output. | Not edited |
| 017 | Bubble sort | A leaderboard stores integer scores. Sort them into ascending order using bubble sort, without a built-in sorting method. | Partial | Concrete input example and output format. | Not edited |
| 018 | Insertion sort | A small set of integer readings needs sorting into ascending order using insertion sort. | Partial | Concrete input example and output format. | Not edited |
| 019 | Merge sort | Sort integer readings into ascending order using recursive merge sort and an auxiliary array. | Partial | Concrete input example and output format. | Not edited |
| 020 | Quicksort | Sort an integer array into ascending order using recursive quicksort and the final element as pivot. | Partial | Concrete input example and output format. | Not edited |
| 021 | Linked list | Build a singly linked list of integer values using your own nodes, not a built-in linked list. | Partial | Add/remove/list operations and empty result. | Not edited |
| 022 | Binary search tree | Store unique integer keys in a binary search tree using linked nodes. Insert values and search for a target. | Partial | Insert/search behaviour and return values. | Not edited |
| 023 | Breadth-first traversal | Visit every node in a binary tree in breadth-first order (level by level, from left to right). Return the visited values separated by commas, or the text empty for an empty tree. | Partial | Example tree and traversal result format. | Not edited |
| 024 | Depth-first post-order traversal | Visit every node in a binary tree in depth-first post-order (left subtree, right subtree, then the node itself). Return the visited values separated by commas, or the text empty for an empty tree. | Partial | Example tree and traversal result format. | Not edited |
| 025 | Shortest delivery route | Find the shortest route through a weighted graph using Dijkstra's algorithm. Vertices are numbered from zero. A zero matrix entry means no edge; positive weights and path sums are below 10000. | Partial | Concrete graph, start/goal and cost/path format. | Not edited |
| 026 | Heuristic route search | Use A* to find a shortest route on a weighted graph. The supplied heuristic is consistent and is zero at the goal. Zero matrix entries indicate no edge. Costs and estimates are non-negative and below 10000. | Partial | Concrete graph, heuristic values, start/goal and cost/path format. | Not edited |
| 027 | Maze explorer | A maze uses 0 for an open square, 1 for a wall and 2 for the goal. Starting at row 0, column 0, determine whether the goal is reachable by moving right, down, left or up. | Partial | Concrete maze and Boolean output. | Not edited |
| 028 | Weekly sales grid | A shop records daily sales in a two-dimensional array, with one row per department. Calculate each department's total. | Partial | Concrete grid and output format. | Not edited |
| 029 | Hash table with collisions | Store unique non-negative integer keys in a five-slot hash table. Resolve collisions with linear probing. Deletion is not required. | Partial | Add/find return values and example collision sequence. | Not edited |
| 030 | Recursive tree height | Find a binary tree's height measured in nodes along its longest root-to-leaf path. A leaf has height 1. | Partial | Example tree, recursive requirement and output. | Not edited |
| 031 | Undirected graph connections | Represent a simple undirected graph using adjacency lists. Vertex numbers are valid indices; edges connect distinct vertices. | Partial | Add edge and neighbour-list output. | Not edited |
| 032 | Folder size calculator | A folder contains a non-negative own file size and child folders. The folders form a tree with no cycles or shared children. Calculate the total size recursively. | Partial | Concrete hierarchy and total output. | Not edited |
| 033 | Read the scores file | A club stores one valid integer score per line in a text file. Write a procedure to create a sample file and a function to calculate the sum. The file may be empty. | Partial | Sample file data, display and cleanup behaviour. | Not edited |
| 034 | Competition records | Store competitors' names and scores as records. Find the name of the highest-scoring competitor; ties go to the first record. | Partial | Sample records, empty case and output. | Not edited |
| 035 | Local and global counters | Explore variable scope in C#. A local variable can have the same name as a class-level static field without changing that field. The static field starts at 10. | Context only | Input, operations and observable outputs. | Not edited |
| 036 | Vowel mask | Replace every English vowel in a string with an asterisk. Keep all other characters unchanged, including spaces. Return the result. | Ready | Core input-to-output transformation stated; example useful. | Not edited |
| 037 | Search comparison counter | Compare linear search and binary search on the same array of distinct integers in ascending order. Count one examination per array element checked, not every comparison operator. Both searches stop when the target is found or no candidates remain. | Partial | Concrete array/targets and count outputs. | Not edited |
| 038 | Shared playlist tracks | A track has a non-negative duration in seconds. A playlist stores references to existing Track objects; the same track can appear in several playlists. | Context only | Add tracks, shared-object example and duration output. | Not edited |
| 039 | Thermostat controls | A thermostat starts at 20 degrees. It accepts whole-number settings from 10 to 30 inclusive and rejects settings outside that range without changing its state. | Partial | Setting operations, accepted/rejected return and output. | Not edited |
| 040 | Notification interface | A notification service accepts different alert objects through a shared interface. Simulate messages by returning text; no real email or SMS is sent. | Partial | Exact message text and mixed object example. | Not edited |
| 041 | Warehouse stock cube | Each warehouse contains rows of shelves. A three-dimensional integer array stores item counts by warehouse, row and shelf. Find each warehouse total. | Partial | Concrete stock array and output order. | Not edited |
| 042 | Robot coordinates | Represent a robot's position as a tuple of integer coordinates. Each move is a tuple containing changes to x and y. Calculate the final position. | Partial | Initial coordinate, offsets and output. | Not edited |
| 043 | Factorial two ways | For a supplied integer n from 0 to 10, calculate n! recursively and iteratively. Compare recursive calls with loop iterations; explain why recursion uses additional call-stack space. | Partial | Count definition and output order. | Not edited |
| 044 | Growth-rate laboratory | For an integer n from 1 to 12, count operations in five short examples. Compare constant, logarithmic, linear, quadratic and exponential growth. | Partial | Precise counted operations and output order. | Not edited |
| 045 | One-way route network | Create a directed graph with adjacency lists and valid vertex indices. Add or remove individual one-way edges, then traverse the vertices reachable from a start vertex in breadth-first order. | Partial | Edge/vertex example, return values and traversal output. | Not edited |
| 046 | Linked list editing | Extend a singly linked list to insert a value after the first matching key, and remove the first matching key. Return false if the key is absent. | Partial | Initial list operations, output format and empty case. | Not edited |
| 047 | Delete a binary search tree node | Implement deletion in a binary search tree of unique integers. For a node with two children, replace its value with the smallest value in its right subtree. | Partial | Example tree, deletion and observable output. | Not edited |
| 048 | Hash table deletion markers | Maintain unique non-negative integer keys in a five-slot hash table. Use linear probing and deletion markers (tombstones) so that deleting one key does not hide other colliding keys. | Partial | Slot state rules, Add/Find/Remove outputs and example. | Not edited |

## J277 initial batch
| ID | Challenge | Original visible wording | Classification | Required clarification | Status |
|---|---|---|---|---|---|
| 01 | Access code checker · Library | A library needs to check whether an access code follows its rules. | Context only | Actual length, prefix, digit count and Valid/Invalid output. | Not edited |
| 02 | Access code checker · Sports centre | A sports centre needs to check whether an access code follows its rules. | Context only | Actual length, prefix, digit count and Valid/Invalid output. | Not edited |
| 03 | Access code checker · Arcade | An arcade needs to check whether an access code follows its rules. | Context only | Actual length, prefix, digit count and Valid/Invalid output. | Not edited |
| 04 | Score analyser · Bowling | A bowling competition needs a program to analyse five scores. | Context only | Range, retry, analysis outputs and qualifying score. | Not edited |
| 05 | Score analyser · Basketball | A basketball competition needs a program to analyse six scores. | Context only | Range, retry, analysis outputs and qualifying score. | Not edited |
| 06 | Score analyser · Quiz | A quiz competition needs a program to analyse seven scores. | Context only | Range, retry, analysis outputs and qualifying score. | Not edited |
| 07 | Ticket calculator · Cinema | A cinema needs a program to calculate the cost of group bookings. | Partial | Ticket prices, discount, valid counts and repeated bookings. | Not edited |
| 08 | Ticket calculator · Museum | A museum needs a program to calculate the cost of group bookings. | Partial | Ticket prices, discount, valid counts and repeated bookings. | Not edited |
| 09 | Ticket calculator · Ice rink | An ice rink needs a program to calculate the cost of group bookings. | Partial | Ticket prices, discount, valid counts and repeated bookings. | Not edited |
| 10 | Seat reservation · Theatre | A theatre needs a seat reservation program. | Context only | Grid size, booking rules, display and stopping. | Not edited |
| 11 | Seat reservation · Cinema | A cinema needs a seat reservation program. | Context only | Grid size, booking rules, display and stopping. | Not edited |
| 12 | Seat reservation · Concert | A concert needs a seat reservation program. | Context only | Grid size, booking rules, display and stopping. | Not edited |
| 13 | Competition leaderboard · Arcade | An arcade needs a leaderboard for 5 competitors. | Partial | Names/scores, sorting/ties and lookup output. | Not edited |
| 14 | Competition leaderboard · Quiz league | A quiz league needs a leaderboard for 6 competitors. | Partial | Names/scores, sorting/ties and lookup output. | Not edited |
| 15 | Competition leaderboard · Sports day | A sports day needs a leaderboard for 7 competitors. | Partial | Names/scores, sorting/ties and lookup output. | Not edited |
| 16 | File audit · Library | A library stores one reference per line in loans.txt. The file already exists but may be empty. Assume valid.txt does not exist at the start of each test. | Context only | Reference format, output file and counts. | Not edited |
| 17 | File audit · Sports club | A sports club stores one reference per line in entries.txt. The file already exists but may be empty. Assume valid.txt does not exist at the start of each test. | Context only | Reference format, output file and counts. | Not edited |
| 18 | File audit · Workshop | A workshop stores one reference per line in orders.txt. The file already exists but may be empty. Assume valid.txt does not exist at the start of each test. | Context only | Reference format, output file and counts. | Not edited |
| 19 | Grid navigation · Escape room | Guide a rover through a 5 × 6 escape room grid. It starts at (0,0) and must reach the exit at (4,5). Walls occupy (1,1), (1,2) and (2,1). Coordinates are given as (row, column). | Partial | Commands, invalid moves, symbols, display and move count. | Not edited |
| 20 | Grid navigation · Museum robot | Guide a museum robot through a 4 × 7 grid. It starts at (0,0) and must reach the exit at (3,6). Walls occupy (1,1), (1,2) and (2,1). Coordinates are given as (row, column). | Partial | Commands, invalid moves, symbols, display and move count. | Not edited |
| 21 | Grid navigation · Warehouse rover | Guide a warehouse rover through a 6 × 5 grid. It starts at (0,0) and must reach the exit at (5,4). Walls occupy (1,1), (1,2) and (2,1). Coordinates are given as (row, column). | Partial | Commands, invalid moves, symbols, display and move count. | Not edited |
| 22 | Stock manager · School shop | A school shop uses product codes 1 to 4. Each product starts with 8 items in stock. | Context only | Menu options, quantities, validation and report outputs. | Not edited |
| 23 | Stock manager · Games shop | A games shop uses product codes 1 to 5. Each product starts with 12 items in stock. | Context only | Menu options, quantities, validation and report outputs. | Not edited |
| 24 | Stock manager · Stationery store | A stationery shop uses product codes 1 to 6. Each product starts with 15 items in stock. | Context only | Menu options, quantities, validation and report outputs. | Not edited |
| 25 | Code breaker · Vault | A vault is protected by a 4-digit secret code. Each digit is randomly chosen from 1 to 4; repeats are allowed. | Partial | Valid guess rules, feedback, attempt limit and end behaviour. | Not edited |
| 26 | Code breaker · Spy mission | A spy mission is protected by a 5-digit secret code. Each digit is randomly chosen from 1 to 4; repeats are allowed. | Partial | Valid guess rules, feedback, attempt limit and end behaviour. | Not edited |
| 27 | Code breaker · Robot | A robot is protected by a 6-digit secret code. Each digit is randomly chosen from 1 to 4; repeats are allowed. | Partial | Valid guess rules, feedback, attempt limit and end behaviour. | Not edited |
| 28 | Calculate a total · School shop | A school shop sells pens for £2 each. Write a program to calculate the cost of a customer's order. | Ready | Price and objective sufficiently clear; specify quantity input and total output if polishing. | Not edited |
| 29 | Calculate a total · Cinema | Cinema tickets cost £7 each. Write a program to calculate the cost of a booking. | Ready | Price and objective sufficiently clear; specify quantity input and total output if polishing. | Not edited |
| 30 | Calculate a total · Café | A café sells sandwiches for £4 each. Write a program to calculate the cost of an order. | Ready | Price and objective sufficiently clear; specify quantity input and total output if polishing. | Not edited |
| 31 | Make a decision · Theme park | A theme park ride is only available to visitors who are at least 120 cm tall. | Partial | Explicit input and two output messages. | Not edited |
| 32 | Make a decision · Quiz | A player passes a quiz if their score is 5 or more. | Partial | Explicit input and two output messages. | Not edited |
| 33 | Make a decision · Sports trial | An athlete qualifies in a sports trial if their score is 10 or more. | Partial | Explicit input and two output messages. | Not edited |
| 34 | Running total · Football | A football team records the number of goals scored each day over five days. | Context only | What to input and what result to display. | Not edited |
| 35 | Running total · Reading club | A reading club records the number of pages read each day over four days. | Context only | What to input and what result to display. | Not edited |
| 36 | Running total · Weather station | A weather station records one temperature each day for seven days. | Context only | What to input and what result to display. | Not edited |
| 37 | Read an array · Arcade | An arcade stores these scores: 8, 3, 6, 1, 9. | Context only | What to do with the scores: display each in order. | Not edited |
| 38 | Read an array · Quiz | A quiz stores these scores: 4, 2, 7, 5. | Context only | What to do with the scores: display each in order. | Not edited |

## Proposed wording examples (not applied)
| Course / ID | Original | Proposed stand-alone challenge | Status |
|---|---|---|---|
| H446 006 | A digital wallet protects its balance. Spending must never make the balance negative. | Write a C# program using a Wallet class that stores a whole-number balance. The starting balance cannot be negative; treat a negative starting amount as zero. A customer requests a spend. Accept it only if the amount is positive and no greater than the balance. An accepted spend reduces the balance; a rejected spend leaves it unchanged. Spend returns True or False and GetBalance returns the remaining balance. Test a wallet starting at £50: spend £20, then attempt to spend £60 on the same wallet. Display the result and balance after each attempt. | Proposed |
| J277 01 | A library needs to check whether an access code follows its rules. | Write a program that asks the user to enter an access code. A valid library code has exactly six characters, starts with a capital L and contains at least two digits. Display Valid if all three rules are met; otherwise display Invalid. Use a for loop to count the digits. For example, L12XXX is valid and LXXXXX is invalid. | Proposed |

## Update record
For each approved change retain ID, original wording, replacement wording, reason, source requirement/test references, review status and commit. Do not mark an item updated until the database commit is verified. Existing homework links, code, test outputs and trace answers are protected. Check any existing printed booklet implications separately. 
