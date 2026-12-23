/* story.js: the main series issue by issue */

// Scenes of each issue as domain and heading and text (0 when no place is shown)
const STORY = [
  0,
  [
    [
      0,
      "The end",
      "Two Earths are left. One is the main Marvel Earth. The other is Earth from the Ultimate comics. They crash into each other and everything is destroyed.",
    ],
    [
      0,
      "The first raft",
      "Reed Richards, who is {Mister Fantastic}, built a life raft on the main Earth. On the way out, part of it breaks off. Reed watches his wife Sue, his children Franklin and Valeria, his brother-in-law Johnny Storm and his best friend Ben Grimm, the Thing, disappear. Seven people make it: Reed, {Black Panther}, {Captain Marvel}, {Cyclops}, {Spider-Man}, {Star-Lord} and {Thor}. This Thor is Jane Foster.",
    ],
    [
      0,
      "The second raft",
      "The Ultimate Earth has its own Reed Richards. He turned evil and calls himself {The Maker}. He leaves on a raft of his own with the Cabal, a group of villains who came over from the main Earth. {Miles Morales}, a teenage Spider-Man from that Earth, hides on board.",
    ],
  ],
  [
    [
      19,
      "Eight years later",
      "{Doctor Doom} saved pieces of the dead Earths and made Battleworld. People there think he is a god. A version of Sue, the {Invisible Woman}, is his wife. {Valeria Richards} and {Franklin Richards} are his children.",
    ],
    [
      19,
      "The trial",
      "Each domain has a Baron who runs it for Doom. {Mister Sinister} is one of them, and his army is all clones of him. He is on trial for plotting against a neighbor, Higher Avalon. Then the Baron of Higher Avalon, {Jamie Braddock}, admits that he is a traitor himself. He does it to protect his brother. Doom sends him to the Shield, the wall that keeps the zombies out. He jumps down on the other side and dies fighting them.",
    ],
    [
      12,
      "The raft in Utopolis",
      "Valeria’s scientists dig up the second raft. {Thanos}, {Namor}, {Black Swan}, {Maximus} and the rest of the Cabal walk out. They kill one of the Thors, who are Doom’s police.",
    ],
  ],
  [
    [
      12,
      "The stowaway",
      "{Doctor Strange} survived with Doom and is his Sheriff now. He goes to look at the raft and finds {Miles Morales} hiding.",
    ],
    [
      19,
      "The sun",
      "Johnny Storm is Sue’s brother. On Battleworld he once stood up to Doom, and Doom turned him into the sun.",
    ],
    [
      18,
      "Strange’s secret",
      "Strange found the first raft three years ago and never told Doom. He takes Miles to his island and opens it. {Mister Fantastic} and the other six wake up. They have been asleep for eight years.",
    ],
  ],
  [
    [
      18,
      "Where Doom got his power",
      "Strange tells them that beings called the Beyonders were destroying every universe. He and Doom went to face them. They had help from {Molecule Man}, who can control all matter, and Doom took the Beyonders’ power.",
    ],
    [
      12,
      "The fight",
      "The Thors are fighting the Cabal in Utopolis, and they are losing. Strange brings the heroes there. Then Doom arrives. {Cyclops} attacks him, and Doom breaks his neck.",
    ],
    [
      12,
      "Strange’s choice",
      "Strange sends the survivors away to different places so Doom can’t reach them. Doom kills him for it.",
    ],
  ],
  [
    [
      19,
      "The funeral",
      "Doom gives Strange a funeral. He doesn’t say who killed him. He tells {Valeria Richards} to find the survivors.",
    ],
    [
      19,
      "Under the statue",
      "{Molecule Man} is hidden below the castle, and Doom’s power depends on him. He isn’t really good or bad. He is strange and lonely, and he thinks of Doom as a friend. Doom goes to see him, and we learn how the two of them beat the Beyonders.",
    ],
    [
      0,
      "The survivors",
      "{Thor} is hiding among the Thors. {Black Panther} and {Namor} are in Egyptia. {Captain Marvel} is a prisoner in Bar Sinister. {Star-Lord} and {Miles Morales} are in Manhattan. {Black Swan}, one of the Cabal, goes to Doomstadt and offers to work for Doom. {Thanos} is at the Shield.",
    ],
  ],
  [
    [
      4,
      "Three weeks later",
      "There is a rebellion against Doom. Its leader calls himself the Prophet. Doom sends his Barons to stop it.",
    ],
    [
      18,
      "What Strange left behind",
      "{Black Panther} and {Namor} go back to Strange’s island. The two are old enemies, but they both want Doom gone. They find an Infinity Gauntlet there. It’s a glove with six stones, and it gives you enormous power.",
    ],
    [
      19,
      "The hamburger",
      "{Spider-Man} and {Miles Morales} sneak into the castle and meet {Molecule Man}. He is hungry. Miles gives him an old hamburger from his pocket.",
    ],
    [
      0,
      "Two Reeds",
      "{Mister Fantastic} and {The Maker} have found each other. They don’t like each other, but they work on a plan together in a hidden base.",
    ],
    [
      41,
      "The wall stands up",
      "The Shield is a person. It’s {The Thing}, Battleworld’s own Ben Grimm, and he has been the wall this whole time. {Thanos} tells him Doom has lied to him. He stands up, and the wall comes down.",
    ],
  ],
  [
    [
      19,
      "The battle",
      "The Prophet is {Maximus}, one of the Cabal. His army reaches Castle Doom. {Captain Marvel} talks {Mister Sinister} into changing sides. Then Apocalypse, the Baron of another domain, arrives, and Sinister loses his head.",
    ],
    [
      19,
      "The Thors",
      "{Thor} tells the other Thors what Doom did. Many of them turn against him.",
    ],
    [
      38,
      "An army of zombies",
      "{Black Panther} and {Namor} go over to the Deadlands. Panther is King of the Dead, so the zombies follow him.",
    ],
  ],
  [
    [
      19,
      "The crash",
      "{Star-Lord} flies {Mister Fantastic} and {The Maker} to the castle. They crash there.",
    ],
    [
      19,
      "The Thing",
      "{The Thing} comes to fight Doom. Then he learns that {Franklin Richards} is Sue’s son and stops fighting. Franklin has a pet, Galactus, a giant who used to eat planets. He has Galactus kill the Thing.",
    ],
    [
      19,
      "The toothpick",
      "{Black Swan} attacks {Star-Lord}. He has a toothpick with him that is a piece of Groot, his friend who is a tree. Star-Lord sticks it into the big tree at the castle, and a giant Groot grows out of it.",
    ],
    [19, "Thanos", "{Thanos} challenges Doom. It takes Doom a few seconds to kill him."],
    [
      19,
      "Help arrives",
      "{Valeria Richards} brings her mother to meet Reed. {Black Panther} shows up with the Infinity Gauntlet and the zombies.",
    ],
  ],
  [
    [
      19,
      "Buying time",
      "{Black Panther} and {Namor} fight Doom, and Doom kills Namor. While they fight, the two Reeds look for {Molecule Man}. Doom works out what they are doing and goes after {Mister Fantastic}.",
    ],
  ],
  [
    [
      0,
      "One Reed left",
      "The Maker turns on the other Reed, and {Molecule Man} kills him for it. Then Molecule Man makes {Doctor Doom} and {Mister Fantastic} equals, and they fight. Doom admits that Reed would have done more with the power.",
    ],
    [
      0,
      "Battleworld ends",
      "Molecule Man gives the power to Reed, and Battleworld comes apart.",
    ],
    [
      0,
      "Eight months later",
      "Earth is back. Reed has Sue, Franklin and Valeria again, and they leave to rebuild the other universes. {Black Panther} is home in Wakanda.",
    ],
    [
      0,
      "Miles goes home",
      "{Miles Morales} now lives in the same New York as Peter Parker, the first {Spider-Man}. His mother had died before all this. She is alive again. Molecule Man did that to thank him for the hamburger.",
    ],
    [
      0,
      "Doom",
      "In Latveria, Doom takes off his mask. His face is healed, and he laughs.",
    ],
  ],
];

// People on each raft
const RAFTS = [
  [
    "The first raft - from the main Earth",
    [
      "Mister Fantastic",
      "Black Panther",
      "Captain Marvel",
      "Cyclops",
      "Spider-Man",
      "Star-Lord",
      "Thor",
    ],
  ],
  [
    "The second raft - from the Ultimate Earth",
    [
      "The Maker",
      "Thanos",
      "Namor",
      "Black Swan",
      "Maximus",
      "Proxima Midnight",
      "Corvus Glaive",
      "Terrax",
      "Miles Morales",
    ],
  ],
  ["With Doom", ["Doctor Doom", "Doctor Strange", "Molecule Man"]],
];

// Notes in the list of survivors
const RAFT_NOTES = {
  "Mister Fantastic": "Reed Richards",
  "The Maker": "the evil Reed Richards",
  Thor: "Jane Foster",
  "Miles Morales": "hiding",
  Namor: "from Atlantis",
  Thanos: "leads the Cabal",
  "Proxima Midnight": "works for Thanos",
  "Corvus Glaive": "works for Thanos",
};

// Last issue a character appears in
const LAST_ISSUES = {
  "Jamie Braddock": 2,
  "Doctor Strange": 4,
  Cyclops: 4,
  "Mister Sinister": 7,
  Maximus: 7,
  Thanos: 8,
  "The Thing": 8,
  "Black Swan": 8,
};

// Issue a character dies in
const DEATHS = {
  "Jamie Braddock": 2,
  Cyclops: 4,
  "Doctor Strange": 4,
  "Mister Sinister": 7,
  "The Thing": 8,
  Thanos: 8,
  Namor: 9,
  "The Maker": 9,
};

// Comics to read next to an issue
const SIDE_READING = {
  4: [["Thors", "#1-3"]],
  5: [["Siege", "#1-3"]],
  6: [
    ["Siege", "#4"],
    ["Thors", "#4"],
  ],
};

// Characters who arrive without a path
const LOST_FROM_VIEW = [
  "Mister Sinister",
  "Spider-Man",
  "Mister Fantastic",
  "The Maker",
  "Maximus",
];

// Issues where a character is off the map
const AWAY_ISSUES = {
  Namor: [],
  "Spider-Man": [5],
  "Mister Fantastic": [5, 6, 7],
  "The Maker": [5, 6, 7],
  "Star-Lord": [7, 9],
  Maximus: [5],
  "Mister Sinister": [3, 4],
  Thanos: [7],
  "The Thing": [7],
  "Captain Marvel": [9],
  Thor: [9],
};
