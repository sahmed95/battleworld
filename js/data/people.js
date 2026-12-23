/* people.js: the characters with their roles and emblems */

// One row per character: name and other names and role by domain and description and journey
const PEOPLE = [
  [
    "Molecule Man",
    "Owen Reece",
    {
      19: "not really good or bad, and Doom’s power depends on him",
    },
    "Molecule Man",
    [
      [19, MAIN_SERIES + "#5", "Doom comes to see him under the statue"],
      [19, MAIN_SERIES + "#6", "Miles gives him a hamburger"],
      [19, MAIN_SERIES + "#9", "Kills the Maker, then gives Doom’s power to Reed"],
    ],
  ],
  [
    "Captain America",
    "Steve Rogers, Cap, Roberta Mendez",
    {
      1: "a gladiator riding Devil Dinosaur",
      6: "Sheriff of Timely",
      22: "General America, leader of the Blue",
      27: "Roberta Mendez, Captain America of 2099",
    },
    "The gladiator Steve Rogers",
    [
      [19, "Planet Hulk #1", "Fights in the Killiseum, then is sent north by Doom"],
      [1, "Planet Hulk #1-5", "Crosses Greenland to look for Bucky"],
    ],
  ],
  [
    "Iron Man",
    "Tony Stark, Anthony Stark",
    {
      5: "Baron, and heir to the armor business",
      6: "the town drunk of Timely",
      22: "President, and leader of the Iron",
    },
  ],
  [
    "Spider-Man",
    "Peter Parker",
    {
      7: "fighting the Spider Queen",
      8: "retired, with a wife and daughter",
      20: "at home in the shared Manhattan",
      22: "on the side of the Blue",
    },
    "The Peter Parker who survived the old universe",
    [
      [18, MAIN_SERIES + "#3", "Wakes up on Strange’s island"],
      [12, MAIN_SERIES + "#4", "Goes with the survivors to Utopolis"],
      [19, MAIN_SERIES + "#6", "Gets inside Castle Doom with Miles"],
    ],
  ],
  [
    "Miles Morales",
    "Spider-Man, Ultimate Spider-Man",
    {
      20: "one of two Spider-Men here",
    },
    "Miles Morales",
    [
      [12, MAIN_SERIES + "#3", "Found hiding by the Cabal’s raft"],
      [18, MAIN_SERIES + "#3", "Taken to Strange’s island"],
      [12, MAIN_SERIES + "#4", "Returns with the others"],
      [20, MAIN_SERIES + "#5", "Sent to Manhattan"],
      [
        19,
        MAIN_SERIES + "#6",
        "Gets into the castle and shares a hamburger with Molecule Man",
      ],
    ],
  ],
  [
    "Spider-Gwen",
    "Gwen Stacy, Ghost-Spider, Spider-Woman",
    {
      16: "stuck far from home",
    },
  ],
  [
    "Mary Jane Watson",
    "MJ",
    {
      8: "married to Peter Parker",
    },
  ],
  [
    "Wolverine",
    "Logan, Old Man Logan, James Howlett",
    {
      31: "Old Man Logan",
      32: "one of the older X-Men",
      33: "the 1990s cartoon version",
      44: "a detective",
    },
    "Old Man Logan",
    [
      [31, "Old Man Logan #1", "Finds an Ultron head and sets out"],
      [3, "Old Man Logan #2", "Goes over the wall and falls into Apocalypse’s land"],
      [5, "Old Man Logan #3", "Falls into Technopolis and fights the local Thor"],
      [38, "Old Man Logan #4", "Is banished to the zombies and meets a She-Hulk"],
      [20, "Old Man Logan #5", "Is thrown to Manhattan and meets its X-Men"],
    ],
  ],
  [
    "Hulk",
    "Bruce Banner, Maestro, Doc Green, Red King",
    {
      1: "Doc Green, one Hulk among many",
      2: "the Maestro",
      6: "Bruce Banner, apothecary",
      31: "Bruce Banner Jr., a child",
    },
  ],
  [
    "She-Hulk",
    "Jennifer Walters, Jen Walters",
    {
      35: "Baroness",
      22: "on the side of the Iron",
    },
  ],
  [
    "Thor",
    "Jane Foster, The Mighty Thor",
    {},
    "Jane Foster",
    [
      [18, MAIN_SERIES + "#3", "Wakes up on Strange’s island"],
      [12, MAIN_SERIES + "#4", "Goes with the survivors to Utopolis"],
      [14, MAIN_SERIES + "#5", "Hides among the Thor Corps"],
      [19, MAIN_SERIES + "#7-8", "Turns many of the Thors against Doom"],
    ],
  ],
  [
    "Doctor Doom",
    "Victor von Doom, God Emperor Doom, Victor",
    {
      19: "God Emperor",
    },
    "God Emperor Doom",
    [
      [19, MAIN_SERIES + "#2", "Holds court"],
      [12, MAIN_SERIES + "#4", "Goes to deal with the survivors himself"],
      [19, MAIN_SERIES + "#5-9", "Returns to the capital"],
    ],
  ],
  [
    "Doctor Strange",
    "Stephen Strange, Sheriff Strange",
    {
      19: "Sheriff and right hand to Doom",
      18: "hiding survivors from Doom",
    },
    "Sheriff Strange",
    [
      [19, MAIN_SERIES + "#2", "At court with Doom"],
      [12, MAIN_SERIES + "#3", "Finds Miles by the Cabal’s raft"],
      [18, MAIN_SERIES + "#3", "Opens the life raft on his island"],
      [
        12,
        MAIN_SERIES + "#4",
        "Sends the survivors away to save them, and Doom kills him",
      ],
    ],
  ],
  [
    "Mister Fantastic",
    "Reed Richards, Reed",
    {},
    "Reed Richards from the main Marvel Earth",
    [
      [18, MAIN_SERIES + "#3", "Wakes up on Strange’s island"],
      [12, MAIN_SERIES + "#4", "Goes with the survivors to Utopolis"],
      [19, MAIN_SERIES + "#8-9", "Crashes at the castle, then takes on Doom"],
    ],
  ],
  [
    "The Maker",
    "Reed Richards, Ultimate Reed Richards",
    {},
    "The evil Reed Richards from the Ultimate comics",
    [
      [12, MAIN_SERIES + "#2-4", "Arrives with the Cabal"],
      [
        19,
        MAIN_SERIES + "#8-9",
        "Gets into Castle Doom with the other Reed, then turns on him",
      ],
    ],
  ],
  [
    "Invisible Woman",
    "Sue Storm, Susan Storm, Sue Richards, Susan",
    {
      19: "married to Doom here",
    },
    "Sue",
    [
      [19, MAIN_SERIES + "#2", "Sits beside Doom at the trial"],
      [19, MAIN_SERIES + "#3", "Remembers how her brother became the sun"],
      [19, MAIN_SERIES + "#8", "Meets Reed, who used to be her husband"],
      [
        19,
        MAIN_SERIES + "#9",
        "Leaves with Reed and the children to rebuild the other universes",
      ],
    ],
  ],
  [
    "Valeria Richards",
    "Valeria, Val",
    {
      19: "Doom’s daughter here, and she runs his scientists",
    },
    "Valeria",
    [
      [19, MAIN_SERIES + "#2", "Her scientists dig up the Cabal’s raft"],
      [19, MAIN_SERIES + "#5", "Doom tells her to find the survivors"],
      [19, MAIN_SERIES + "#8", "Brings her mother to meet Reed"],
      [19, MAIN_SERIES + "#9", "Leaves with her family to rebuild the other universes"],
    ],
  ],
  [
    "Franklin Richards",
    "Franklin",
    {
      19: "Doom’s son here",
    },
    "Franklin",
    [
      [19, MAIN_SERIES + "#3", "Plays on Galactus with Valeria"],
      [19, MAIN_SERIES + "#8", "Has Galactus kill the Thing"],
      [19, MAIN_SERIES + "#9", "Leaves with his family to rebuild the other universes"],
    ],
  ],
  [
    "The Thing",
    "Ben Grimm, Thunderbolt Ross",
    {
      2: "Thunderbolt Ross, rebel leader",
      41: "Ben Grimm, part of the Shield",
    },
    "Ben Grimm of the Shield",
    [
      [41, MAIN_SERIES + "#6", "Has been the wall all along, and stands up"],
      [19, MAIN_SERIES + "#8", "Goes after Doom, and won’t fight Franklin"],
    ],
  ],
  [
    "Human Torch",
    "Jim Hammond, The Human Torch",
    {
      56: "the android, co-founder of the refuge",
    },
  ],
  [
    "Black Panther",
    "T’Challa",
    {},
    "T’Challa",
    [
      [18, MAIN_SERIES + "#3", "Wakes up on Strange’s island"],
      [12, MAIN_SERIES + "#4", "Goes with the survivors to Utopolis"],
      [4, MAIN_SERIES + "#5", "Lands in Egyptia with Namor"],
      [18, MAIN_SERIES + "#6", "Finds the Infinity Gauntlet that Strange left"],
      [38, MAIN_SERIES + "#7", "Raises an army of zombies"],
      [19, MAIN_SERIES + "#8-9", "Brings them to Castle Doom and fights Doom"],
    ],
  ],
  [
    "Namor",
    "Sub-Mariner, Prince Namor",
    {
      29: "an ally in the plot against Magnus",
    },
    "The Namor of the Cabal",
    [
      [12, MAIN_SERIES + "#2-4", "Arrives with the Cabal"],
      [4, MAIN_SERIES + "#5", "Lands in Egyptia with Black Panther"],
      [18, MAIN_SERIES + "#6", "Visits Strange’s island"],
      [38, MAIN_SERIES + "#7", "Helps raise an army of zombies"],
      [19, MAIN_SERIES + "#8-9", "Fights Doom beside Black Panther"],
    ],
  ],
  [
    "Captain Marvel",
    "Carol Danvers, Ms. Marvel",
    {
      28: "leader of Banshee Squadron",
    },
    "The Carol Danvers who survived the old universe",
    [
      [18, MAIN_SERIES + "#3", "Wakes up on Strange’s island"],
      [12, MAIN_SERIES + "#4", "Goes with the survivors to Utopolis"],
      [36, MAIN_SERIES + "#5-6", "Held by Sinister, who ends up working with her"],
      [19, MAIN_SERIES + "#7-8", "Talks Sinister into turning against Doom"],
    ],
  ],
  [
    "Star-Lord",
    "Peter Quill, Starlord",
    {
      20: "singing in a club under a false name",
      40: "after the Infinity Stones",
    },
    "The Peter Quill who survived the old universe",
    [
      [18, MAIN_SERIES + "#3", "Wakes up on Strange’s island"],
      [12, MAIN_SERIES + "#4", "Goes with the survivors to Utopolis"],
      [20, "Star-Lord and Kitty Pryde #1-3", "Hides out in Manhattan"],
      [19, MAIN_SERIES + "#8", "Flies the two Reeds to Castle Doom"],
    ],
  ],
  [
    "Thanos",
    "The Mad Titan",
    {
      40: "after the Infinity Stones",
    },
    "The Thanos of the Cabal",
    [
      [12, MAIN_SERIES + "#2-4", "Arrives with the Cabal"],
      [41, MAIN_SERIES + "#5-6", "Talks the wall into standing up"],
      [19, MAIN_SERIES + "#8", "Challenges Doom and is killed"],
    ],
  ],
  [
    "Gamora",
    "",
    {
      40: "after the Infinity Stones with Star-Lord",
      57: "doesn’t think Doom is a god",
    },
  ],
  [
    "Rocket Raccoon",
    "Rocket",
    {
      57: "on the crew",
    },
  ],
  [
    "Mantis",
    "",
    {
      57: "on the crew",
    },
  ],
  [
    "Cyclops",
    "Scott Summers",
    {
      32: "one of the older X-Men",
      33: "team leader",
      37: "running the city outside",
    },
    "The Phoenix-powered Scott Summers",
    [
      [18, MAIN_SERIES + "#3", "Wakes up on Strange’s island"],
      [12, MAIN_SERIES + "#4", "Attacks Doom and is killed"],
    ],
  ],
  [
    "Jean Grey",
    "Phoenix, Marvel Girl, Jean",
    {
      33: "on the 1990s team",
    },
  ],
  [
    "Storm",
    "Ororo Munroe",
    {
      33: "on the 1990s team",
      14: "a member of the Thor Corps",
    },
  ],
  [
    "Rogue",
    "Anna Marie",
    {
      33: "on the 1990s team",
    },
  ],
  [
    "Gambit",
    "Remy LeBeau",
    {
      33: "on the 1990s team",
    },
  ],
  [
    "Beast",
    "Hank McCoy",
    {
      33: "on the 1990s team",
    },
  ],
  [
    "Jubilee",
    "Jubilation Lee",
    {
      33: "on the 1990s team",
      19: "a student at Doom’s school",
    },
  ],
  [
    "Molly Hayes",
    "Bruiser",
    {
      19: "a student at Doom’s school",
    },
  ],
  [
    "Magneto",
    "Erik Lehnsherr, Erik Magnus, Magnus",
    {
      3: "leads the resistance",
      29: "King",
      32: "Headmaster",
    },
  ],
  [
    "Colossus",
    "Piotr Rasputin, Peter Rasputin",
    {
      30: "with the resistance",
      37: "trying to rescue his sister",
    },
  ],
  [
    "Magik",
    "Illyana Rasputin, Illyana, Darkchilde",
    {
      37: "the Darkchilde",
      41: "a defender of the wall",
    },
  ],
  [
    "Kitty Pryde",
    "Kate Pryde, Shadowcat",
    {
      20: "on an errand in Manhattan",
      30: "Kate Pryde, resistance veteran",
    },
    "The Kitty Pryde from the Age of Apocalypse",
    [
      [3, "Star-Lord and Kitty Pryde", "Her home domain"],
      [20, "Star-Lord and Kitty Pryde #1-3", "Meets Star-Lord in Manhattan"],
    ],
  ],
  [
    "Emma Frost",
    "White Queen, Emma",
    {
      32: "one of the older X-Men",
    },
  ],
  [
    "Beak",
    "Barnell Bohusk",
    {
      32: "on the new team",
    },
  ],
  [
    "Angel Salvadore",
    "Angel",
    {
      32: "on the new team",
    },
  ],
  [
    "Scarlet Witch",
    "Wanda Maximoff, Wanda",
    {
      29: "Princess",
    },
  ],
  [
    "Quicksilver",
    "Pietro Maximoff, Pietro",
    {
      29: "Prince, and plotting",
    },
  ],
  [
    "Mister Sinister",
    "Nathaniel Essex, Mr. Sinister",
    {
      36: "Baron",
    },
    "Mister Sinister",
    [
      [36, MAIN_SERIES + "#2", "Arrested by the Thors"],
      [19, MAIN_SERIES + "#2", "Put on trial at Castle Doom"],
      [36, MAIN_SERIES + "#5-6", "Takes Captain Marvel prisoner"],
      [19, MAIN_SERIES + "#7", "Changes sides in the battle and loses his head"],
    ],
  ],
  [
    "Medusa",
    "Medusalith",
    {
      20: "Baroness of New Attilan",
      35: "on A-Force",
    },
  ],
  [
    "Black Bolt",
    "Blackagar Boltagon",
    {
      20: "working against Medusa",
    },
  ],
  [
    "Loki",
    "",
    {
      35: "living with Nico and America",
    },
  ],
  [
    "America Chavez",
    "Miss America, Ms. America",
    {
      35: "on A-Force",
      41: "sentenced to the wall",
    },
    "America Chavez",
    [
      [35, "A-Force #1", "Throws a shark over the border, which is illegal"],
      [41, "Siege", "Has to work on the wall"],
    ],
  ],
  [
    "Angela",
    "Aldrif",
    {
      9: "witch hunter",
      34: "a Thor stranded in the city",
      57: "a Thor sent to arrest Gamora",
    },
  ],
  [
    "Punisher",
    "Frank Castle",
    {
      4: "the Punisher of Egyptia",
      27: "possessed by Strange’s spirit",
      44: "Frank Castle Jr., on a murder case",
    },
  ],
  [
    "Ghost Rider",
    "Robbie Reyes",
    {
      19: "racing in the Killiseum",
    },
  ],
  [
    "Venom",
    "Flash Thompson, Agent Venom",
    {
      7: "leading the fight back",
    },
  ],
  [
    "Deadpool",
    "Wade Wilson",
    {
      20: "a ghost, following his wife Shiklah",
    },
  ],
  [
    "Daredevil",
    "Matt Murdock",
    {
      36: "in one Secret Wars Journal story",
    },
  ],
  [
    "Elektra",
    "Elektra Natchios",
    {
      36: "in one Secret Wars Journal story",
    },
  ],
  [
    "Kingpin",
    "Wilson Fisk",
    {
      6: "Mayor of Timely",
    },
  ],
  [
    "Iron Fist",
    "Danny Rand",
    {
      11: "sent to arrest Shang-Chi",
    },
  ],
  [
    "Winter Soldier",
    "Bucky Barnes, James Barnes",
    {
      1: "the man Steve Rogers is looking for",
    },
  ],
  [
    "Black Widow",
    "Natasha Romanoff, Natasha Barnes",
    {
      6: "Natasha Barnes, Bucky’s widow",
      27: "on the 2099 Avengers",
    },
  ],
  [
    "Hawkeye",
    "Kate Bishop, Clint Barton",
    {
      41: "Kate Bishop, archer on the wall",
      27: "on the 2099 Avengers",
    },
  ],
  [
    "Vision",
    "The Vision",
    {
      56: "co-founder of the refuge",
      27: "on the 2099 Avengers",
    },
  ],
  [
    "Wonder Man",
    "Simon Williams",
    {
      21: "Baron of Holy Wood",
      56: "co-founder of the refuge",
    },
  ],
  [
    "Green Goblin",
    "Norman Osborn",
    {
      16: "Mayor",
    },
  ],
  [
    "Howard the Duck",
    "Howard, Howard the Human",
    {
      23: "a human private detective",
    },
  ],
  [
    "Devil Dinosaur",
    "",
    {
      1: "partner to Steve Rogers",
      25: "at home",
    },
    "Devil Dinosaur",
    [
      [19, "Planet Hulk #1", "Fights in the Killiseum"],
      [1, "Planet Hulk #1-5", "Crosses Greenland with Steve Rogers"],
    ],
  ],
  [
    "Moon-Boy",
    "Moon Boy",
    {
      25: "at home",
    },
  ],
  [
    "Red Skull",
    "Johann Schmidt, Johann Shmidt",
    {
      38: "hunted beyond the wall",
    },
  ],
  [
    "Havok",
    "Alex Summers",
    {
      37: "the Goblin Prince",
      43: "leading the X-Men who stayed",
    },
  ],
  [
    "Elsa Bloodstone",
    "",
    {
      38: "monster hunter, stranded",
    },
    "Elsa Bloodstone",
    [
      [41, "Marvel Zombies #1", "On duty at the Shield"],
      [38, "Marvel Zombies #1-4", "Stranded beyond it"],
    ],
  ],
  [
    "Jamie Braddock",
    "James Braddock",
    {
      15: "Baron until his trial",
    },
    "Jamie Braddock",
    [
      [15, MAIN_SERIES + "#2", "Rules here"],
      [19, MAIN_SERIES + "#2", "Confesses to helping traitors"],
      [41, MAIN_SERIES + "#2", "Sent to the Shield as punishment"],
      [38, MAIN_SERIES + "#2", "Dies fighting zombies"],
    ],
  ],
  [
    "Captain Britain",
    "Brian Braddock, Faiza Hussain",
    {
      15: "Brian Braddock, Baron",
      21: "Faiza Hussain, in Yinsen City",
    },
  ],
  [
    "Maximus",
    "The Prophet, Maximus the Mad",
    {},
    "Maximus, calling himself the Prophet",
    [
      [12, MAIN_SERIES + "#2-4", "Arrives with the Cabal"],
      [4, MAIN_SERIES + "#6", "Raises an army in Egyptia as the Prophet"],
      [19, MAIN_SERIES + "#7", "Marches on Castle Doom"],
    ],
  ],
  [
    "Black Swan",
    "Yabbat Ummon Turru",
    {},
    "Black Swan",
    [
      [12, MAIN_SERIES + "#2-4", "Arrives with the Cabal"],
      [19, MAIN_SERIES + "#5-8", "Lands in the capital and offers Doom her help"],
    ],
  ],
  [
    "Blade",
    "Eric Brooks",
    {
      23: "hunting a vampire",
    },
  ],
  [
    "War Machine",
    "James Rhodes, Rhodey",
    {
      5: "the local Thor",
    },
  ],
  [
    "Moon Knight",
    "Marc Spector, The Moon Knights",
    {
      4: "an order of soldiers for Khonshu",
    },
  ],
  [
    "Psylocke",
    "Betsy Braddock",
    {
      30: "in one Secret Wars Journal story",
    },
  ],
  [
    "Misty Knight",
    "",
    {
      34: "in one Secret Wars Journal story",
    },
  ],
  [
    "Nova",
    "Anwen Bakian, Nova Corps",
    {
      40: "a new recruit",
    },
  ],
  [
    "Professor X",
    "Charles Xavier, Carlos Javier",
    {
      9: "Carlos Javier, leader of the Witchbreed",
    },
  ],
  [
    "Silver Surfer",
    "Norrin Radd",
    {
      2: "fighting the Maestro",
    },
  ],
  [
    "Boss Cage",
    "",
    {
      21: "lawkeeper of Mondo City",
    },
  ],
  [
    "Boss Hill",
    "Maria Hill",
    {
      21: "lawkeeper of Mondo City",
    },
  ],
  [
    "Leah",
    "",
    {
      41: "a defender of the wall",
    },
  ],
].map(([name, other_names, roles, about, journey]) => ({
  name,
  other_names: other_names ? other_names.split(", ") : [],
  roles,
  about,
  journey,
}));

// Path of each emblem
const EMBLEMS = {
  crown: "M-10 7V-6l5 5 5-9 5 9 5-5V7ZM-10 11H10",
  sword:
    "M-9 9L6-6M6-6l3-4 1 1-4 3M-10 4l6 6M-9 9l-2 2M9 9L-6-6l-4-4 1-1 4 4M10 4L4 10M9 9l2 2",
  badge: "M0-11l3 7 8 0-6 5 2 8-7-5-7 5 2-8-6-5 8 0Z",
  lens: "M-10-3a7 7 0 1014 0a7 7 0 10-14 0M2 3L10 11",
  flag: "M-7 11V-11M-7-10Q0-14 9-9L6-4 9 1Q1-3-7 1Z",
  home: "M-11 0L0-10 11 0M-8-2V10H8V-2M-2 10V3H3V10",
  prop: "M0 0Q-12-4-11-9T0 0Q12 4 11 9T0 0M-2.500 0a2.500 2.500 0 105 0a2.500 2.500 0 10-5 0",
  book: "M0-7Q-5-10-11-8V8Q-5 6 0 9 5 6 11 8V-8Q5-10 0-7V9",
  tower: "M-8 11V-10h4v3h2.500v-3h3v3H4v-3H8V11ZM-2 11V5a2 2 0 014 0V11",
  wheel:
    "M-10 0a10 10 0 1020 0a10 10 0 10-20 0M-10 0H10M0-10V10M-3 0a3 3 0 106 0a3 3 0 10-6 0",
  mic: "M-4-3V-6a4 4 0 018 0V-3a4 4 0 01-8 0M-8-3Q-8 5 0 5T8-3M0 5V11M-5 11H5",
  flask: "M-3-11H3M-2-11V-3L-9 9Q-9 11-7 11H7Q9 11 9 9L2-3V-11M-6 4H6",
  gem: "M-6-8H6L11-2 0 10-11-2ZM-11-2H11M-4-2L0 10 4-2 0-8Z",
  ghost: "M-8 11V-3a8 8 0 0116 0V11L4 7 0 11-4 7ZM-3-3v2M3-3v2",
  chain: "M-11 0a5 4 0 0110 0a5 4 0 01-10 0M1 0a5 4 0 0110 0a5 4 0 01-10 0M-4 0H4",
  scales: "M0-11V11M-6 11H6M-9-7H9M-9-7L-12 2H-6ZM9-7L6 2h6Z",
  dagger: "M0 11L-3-3H3ZM-7-3H7M0-3V-11",
  compass: "M-11 0a11 11 0 1022 0a11 11 0 10-22 0M4-5L2 2-4 5-2-2Z",
  team: "M-3-6a3 3 0 106 0a3 3 0 10-6 0M-6 10Q-6-1 0-1T6 10ZM-10-3a2 2 0 104 0M10-3a2 2 0 11-4 0M-11 8Q-11 2-7 2M11 8Q11 2 7 2",
  bottle: "M-3-11H3V-4Q6-2 6 1V11H-6V1Q-6-2-3-4ZM-6 3H6",
  lantern: "M-5-6H5L7 7H-7ZM-8 10H8M-4-6Q-4-11 0-11T4-6M0 4Q-3 1 0-3 3 1 0 4",
  key: "M-11 0a4.500 4.500 0 109 0a4.500 4.500 0 10-9 0M-2 0H11V5M7 0V4",
  raft: "M-11 4Q0 9 11 4L9 9Q0 12-9 9ZM0 5V-11M0-10L8-1H0",
  bag: "M-10-4H10V10H-10ZM-4-4V-8H4V-4M-10 2H10",
  track: "M0 11Q-7 4-5-1T5-1T0 11M-6-4L-9-10M0-5V-11M6-4L9-10",
  sun: "M-5 0a5 5 0 1010 0a5 5 0 10-10 0M0-8V-11M0 8V11M-8 0H-11M8 0H11M-6-6L-8-8M6-6L8-8M-6 6L-8 8M6 6L8 8",
  scroll: "M-7-10H8V7Q8 10 5 10H-9Q-6 10-6 7V-7Q-6-10-9-10M-2-5H4M-2-1H4M-2 3H2",
  fire: "M0 11Q-9 8-7 0-5-3-4-6-1-4-1-2 2-6 0-11 8-6 7 3 7 9 0 11M0 11Q-3 7 0 3 3 7 0 11",
  star: "M0-11L2-2 11 0 2 2 0 11-2 2-11 0-2-2Z",
  bow: "M-5-11Q10 0-5 11ZM-10 0H10M6-3L10 0 6 3",
  gear: "M-7 0a7 7 0 1014 0a7 7 0 10-14 0M-2.500 0a2.500 2.500 0 105 0a2.500 2.500 0 10-5 0M0-7V-11M0 7V11M-7 0H-11M7 0H11M-5-5L-8-8M5-5L8-8M-5 5L-8 8M5 5L8 8",
};

// Emblem for a role that matches a pattern
const ROLE_EMBLEMS = [
  [/working against/, "flag"],
  [/looking for|stranger here|stuck far|beyond the wall|passenger/, "compass"],
  [/rehab/, "book"],
  [/lawkeeper/, "scales"],
  [/frog Thor|to arrest|Bill|guards$/, "badge"],
  [
    /enforcer|soldiers for|fighting (the|her)|Punisher of|wanted for|work for him/,
    "sword",
  ],
  [/rescue|hiding$/, "lantern"],
  [/co-ruler|^the Maestro/, "crown"],
  [/a kid|a child|recruit|cartoon version|Yinsen/, "sun"],
  [/spider queen$/i, "sword"],
  [/drunk/, "bottle"],
  [/sheriff|deputy|police|thor corps|a thor|local thor|detective, |thorlief/i, "badge"],
  [/detective|private eye|on a murder|working on the same|investigator/, "lens"],
  [/gladiator|hired fighter|warlord/, "sword"],
  [/ghost/, "ghost"],
  [
    /\bking\b|baron(?!s)|baroness|god emperor|emperor$|queen|prince|president|mayor|goblin/i,
    "crown",
  ],
  [/married|wife|daughter|son here|retired|home|family/, "home"],
  [/school|headmaster|student/, "book"],
  [/wall|commander|sentenced|part of the shield/i, "tower"],
  [/pilot|squadron/i, "prop"],
  [/race|racing/i, "wheel"],
  [/club|singing/, "mic"],
  [/apothecary|scientist|clone|Alchemax/, "flask"],
  [/stones|powers|roman/i, "gem"],
  [/prison|arrest|captur/i, "chain"],
  [
    /rebel|resistance|leader|leads|leading|opponent|wants her|plan|plot|side of|fights/i,
    "flag",
  ],
  [/assassin/, "dagger"],
  [/monster|zomb|hunt|vampire/, "lantern"],
  [/archer/, "bow"],
  [/lost|stranded|stuck|looking for|surviv/, "compass"],
  [/sorcer|swamp|witch|darkchilde|moon|possess/i, "star"],
  [/refuge|co-founder/, "home"],
  [/dinosaur|rogers/i, "track"],
  [/anywhere|new here|knows/, "sun"],
  [/journal/i, "scroll"],
  [/team|x-men|avengers|a-force|crew|pack|kids|army|partner|guard|recruit/i, "team"],
  [/smuggl|errand|job/, "bag"],
  [/bar$|runs/, "gear"],
];

// Emblem of a character
const PERSON_EMBLEMS = {
  "Molecule Man": "gem",
  "The Thing": "tower",
  "Iron Man": "gear",
  Hulk: "fire",
  Deadpool: "ghost",
  Thorlief: "badge",
  "Black Panther": "crown",
  "Mister Fantastic": "flask",
  "The Maker": "lens",
  "Doctor Strange": "key",
  "Doctor Doom": "tower",
  Thanos: "gem",
  Namor: "raft",
  "Spider-Man": "home",
  "Miles Morales": "sun",
  "Captain Marvel": "prop",
  "Star-Lord": "mic",
  Thor: "badge",
  Cyclops: "fire",
  "Black Swan": "scroll",
  Wolverine: "compass",
  "Kitty Pryde": "bag",
  "America Chavez": "tower",
  "Elsa Bloodstone": "lantern",
  "Jamie Braddock": "chain",
  "Mister Sinister": "scales",
  Maximus: "flag",
  "Devil Dinosaur": "track",
  "Captain America": "sword",
  Apocalypse: "crown",
  Ultron: "gear",
  MODOK: "dagger",
  Arkon: "sword",
  Loki: "star",
  Medusa: "crown",
};

// Characters known from the movies
const MOVIE_CHARACTERS = {
  "Iron Man":
    "There are three. One is a Baron who sells armor, one is President and one is the town drunk in a Western.",
  "Spider-Man": "One is retired with a daughter. Another is fighting a Spider Queen.",
  "Captain America":
    "One rides a dinosaur into a country full of Hulks. Another is the Sheriff of a small town.",
  "Black Panther":
    "He survived the end of the old universe. You can follow him across the whole map.",
  Hulk: "A whole country is made of Hulks. The oldest and worst one rules his own city.",
  Thor: "There are hundreds of Thors, and they work as police. Jane Foster hides among them.",
  "Doctor Strange": "He is Doom’s Sheriff, and he is keeping a secret from him.",
  Wolverine: "Old Man Logan climbs over the walls and walks from place to place.",
  Thanos: "He gets here on a life raft with other villains.",
  "Doctor Doom": "He built this planet, and people here pray to him.",
};

// Short names for labels
const SHORT_NAMES = {
  "Mister Fantastic": "Reed",
  "Captain Marvel": "Carol",
  "Miles Morales": "Miles",
  "Black Swan": "Swan",
  "Invisible Woman": "Sue",
  "Valeria Richards": "Valeria",
  "Franklin Richards": "Franklin",
  "Jamie Braddock": "Jamie",
  "Mister Sinister": "Sinister",
  "Doctor Strange": "Strange",
  "Doctor Doom": "Doom",
  "Black Panther": "Panther",
};

// Short biographies
const BIOGRAPHIES = {
  "Mister Fantastic":
    "Reed Richards from the main Earth. A scientist, and the leader of the Fantastic Four.",
  "The Maker":
    "The Reed Richards of the Ultimate Earth. He was a hero once and turned evil.",
  "Doctor Doom": "Reed’s old enemy, and the ruler of Battleworld.",
  "Doctor Strange": "A sorcerer from the main Earth. He helps Doom keep order.",
  "Molecule Man":
    "Owen Reece. He can control all matter, and Doom’s power depends on him.",
  "Black Panther": "T’Challa from the main Earth, King of Wakanda.",
  "Captain Marvel": "Carol Danvers from the main Earth. She flies and is very strong.",
  "Star-Lord": "Peter Quill from the main Earth, of the Guardians of the Galaxy.",
  Thor: "Jane Foster from the main Earth. She carries Thor’s hammer now.",
  "Spider-Man": "Peter Parker from the main Earth.",
  Cyclops:
    "Scott Summers of the X-Men, from the main Earth. He has the power of the Phoenix.",
  "Miles Morales": "The Spider-Man of the Ultimate Earth. He’s a teenager.",
  Thanos: "The leader of the Cabal.",
  Namor: "The Sub-Mariner, from Atlantis. He joined the Cabal and later left them.",
  "Black Swan": "One of the Cabal.",
  Maximus: "One of the Cabal. His brother is Black Bolt, King of the Inhumans.",
  "Invisible Woman":
    "A version of Sue Storm. Here she is married to Doom and doesn’t remember Reed.",
  "Valeria Richards": "Doom’s daughter here. She runs his science team.",
  "Franklin Richards": "Doom’s son here. Galactus does what he says.",
  "Mister Sinister": "A scientist who clones himself, and the Baron of Bar Sinister.",
  "Jamie Braddock": "The Baron of Higher Avalon. His brother Brian is Captain Britain.",
  "The Thing": "Battleworld’s own Ben Grimm. He is the Shield, the wall in the south.",
};

// Characters suggested by the search box
const SUGGESTED = [
  "Spider-Man",
  "Iron Man",
  "Black Panther",
  "Captain America",
  "Wolverine",
  "Thor",
  "Hulk",
  "Doctor Doom",
];

// Members of each team
const TEAMS = {
  "x men": [
    "Wolverine",
    "Cyclops",
    "Storm",
    "Magneto",
    "Jean Grey",
    "Rogue",
    "Gambit",
    "Beast",
    "Emma Frost",
    "Colossus",
    "Kitty Pryde",
    "Magik",
  ],
  avengers: [
    "Captain America",
    "Iron Man",
    "Thor",
    "Hulk",
    "Black Widow",
    "Hawkeye",
    "Captain Marvel",
    "Vision",
    "Scarlet Witch",
  ],
  "guardians of the galaxy": ["Star-Lord", "Gamora", "Drax", "Rocket Raccoon", "Mantis"],
  "fantastic four": [
    "Mister Fantastic",
    "Invisible Woman",
    "The Thing",
    "Valeria Richards",
    "Franklin Richards",
  ],
  "spider verse": [
    "Spider-Man",
    "Miles Morales",
    "Spider-Gwen",
    "Spider-Man Noir",
    "Spider-Ham",
  ],
  wakanda: ["Black Panther"],
  asgard: ["Thor", "Loki", "Angela"],
  inhumans: ["Medusa", "Black Bolt", "Maximus"],
  illuminati: ["Black Panther", "Mister Fantastic", "Doctor Strange", "Namor"],
  cabal: ["Thanos", "Namor", "The Maker", "Black Swan"],
  villains: [
    "Doctor Doom",
    "Thanos",
    "Ultron",
    "Apocalypse",
    "Mister Sinister",
    "Red Skull",
    "Green Goblin",
    "Kingpin",
  ],
};
