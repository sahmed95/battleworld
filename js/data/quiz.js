/* quiz.js: the questions of the quiz */

// Questions with their answers and keys
const QUESTIONS = [
  [
    "Where would you rather be?",
    [
      ["A big city", "c"],
      ["A desert or a jungle", "w"],
      ["An island", "i"],
      ["Somewhere that makes no sense", "s"],
    ],
  ],
  [
    "How much danger is all right?",
    [
      ["None", "0"],
      ["Some", "1"],
      ["A lot", "2"],
    ],
  ],
  [
    "Who should live next door?",
    [
      ["The X-Men", "x"],
      ["Spider-People", "p"],
      ["The Avengers", "a"],
      ["Dinosaurs, monsters or a talking duck", "m"],
    ],
  ],
  [
    "What do you do all day?",
    [
      ["Solve crimes", "d"],
      ["Fight", "f"],
      ["Fly", "y"],
      ["Stay home", "h"],
    ],
  ],
  [
    "What kind of story do you like?",
    [
      ["Funny", "u"],
      ["Serious", "r"],
      ["An adventure", "v"],
    ],
  ],
];

// Keys that match each domain
const HOME_TRAITS = {
  32: "c0xhr",
  33: "c1xfu",
  23: "c1mdu",
  17: "c0ahu",
  8: "c1phr",
  16: "c1pfv",
  7: "c2pfv",
  1: "w2mfv",
  24: "wi2myu",
  31: "w2xdr",
  35: "i1ahv",
  10: "is2mfv",
  28: "c1ayr",
  6: "w1adr",
  11: "s1afv",
  29: "c1xhr",
  27: "c1afv",
  14: "s1adr",
  9: "w1mdv",
  37: "s2xfr",
  5: "c2adr",
  57: "s1myu",
};
