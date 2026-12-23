/* comics.js: the comics with their themes and links */

// Video about a comic with its label
const COMIC_VIDEOS = {
  "Secret Wars": ["ZDN4Z7F-8Ng", "the whole story"],
  "Planet Hulk": ["Ywm1bxlvrgg", "whole series"],
  "Future Imperfect": ["hMFA0CNXUv8", "review of #5"],
  "Amazing Spider-Man: Renew Your Vows": ["IMVZEhUPMTQ", "whole series"],
  "Old Man Logan": ["_FucsdGXxGg", "whole series"],
  "Infinity Gauntlet": ["mutPcuzWF2Q", "#1 and other comics from that week"],
  "1602: Witch Hunter Angela": ["O_l2SjvnTmo", "with Infinity Gauntlet #4"],
  "A-Force": ["-_2Df3K36ck", "#1 and other comics from that week"],
  "Master of Kung Fu": ["-_2Df3K36ck", "#1 and other comics from that week"],
  Weirdworld: ["qMsmiMGUP_g", "#1 and other comics from that week"],
  "Ghost Racers": ["qMsmiMGUP_g", "#1 and other comics from that week"],
  "Marvel Zombies": ["doc29-IKuaY", "with Siege and Renew Your Vows"],
  Siege: ["doc29-IKuaY", "with Marvel Zombies and Renew Your Vows"],
  "Age of Apocalypse": ["-IHJqRqOdy8", "#2 and other comics from that week"],
  "Civil War": ["0Lxga65IbMA", "#2 and other comics from that week"],
  "Guardians of Knowhere": ["0Lxga65IbMA", "#2 and other comics from that week"],
  "Spider-Island": ["0Lxga65IbMA", "#2 and other comics from that week"],
  "Ultimate End": ["0Lxga65IbMA", "#4 and other comics from that week"],
  "Red Skull": ["0Lxga65IbMA", "#2 and other comics from that week"],
  "Hail Hydra": ["Y_DO50b19Pg", "#1 and other comics from that week"],
  Avengers: ["2IZBjcWQqK0", "Time Runs Out recap"],
  "New Avengers": ["2IZBjcWQqK0", "Time Runs Out recap"],
};

// Reading order of the main shelf
const MAIN_READING_ORDER = [
  ["Secret Wars", "#0-4", "doomstadt"],
  ["Thors", "#1-3", "doomgard"],
  ["Secret Wars", "#5", "doomstadt"],
  ["Siege", "#1-3", "the-shield"],
  ["Secret Wars", "#6", "doomstadt"],
  ["Siege", "#4", "the-shield"],
  ["Thors", "#4", "doomgard"],
  ["Secret Wars", "#7-9", "doomstadt"],
];

// Comics of one version of a character
const COMICS_BY_VERSION = {
  "Silver Surfer": {
    2: [["Secret Wars: Battleworld", "#4"]],
  },
  "Misty Knight": {
    34: [["Secret Wars Journal", "#2"]],
  },
  Psylocke: {
    30: [["Secret Wars Journal", "#4"]],
  },
  Daredevil: {
    36: [["Secret Wars Journal", "#2"]],
  },
  Elektra: {
    36: [["Secret Wars Journal", "#2"]],
  },
  Blade: {
    23: [["Secret Wars: Battleworld", "#2"]],
  },
  "Red Skull": {
    38: [["Red Skull", "#1-3"]],
  },
  Punisher: {
    27: [["Secret Wars: Battleworld", "#1"]],
  },
  "Spider-Man": {
    20: [["Ultimate End", "#1-5"]],
  },
  "Miles Morales": {
    20: [["Ultimate End", "#1-5"]],
  },
  Medusa: {
    20: [["Inhumans: Attilan Rising", "#1-5"]],
  },
  "Black Bolt": {
    20: [["Inhumans: Attilan Rising", "#1-5"]],
  },
  Deadpool: {
    20: [["Mrs. Deadpool and the Howling Commandos", "#1-4"]],
  },
  Shiklah: {
    20: [["Mrs. Deadpool and the Howling Commandos", "#1-4"]],
  },
  Dracula: {
    20: [["Mrs. Deadpool and the Howling Commandos", "#1-4"]],
  },
  "Star-Lord": {
    20: [["Star-Lord and Kitty Pryde", "#1-3"]],
  },
  "Kitty Pryde": {
    20: [["Star-Lord and Kitty Pryde", "#1-3"]],
  },
  Jubilee: {
    19: [["Runaways", "#1-4"]],
  },
  "Molly Hayes": {
    19: [["Runaways", "#1-4"]],
  },
  "Ghost Rider": {
    19: [["Ghost Racers", "#1-4"]],
  },
  Arcade: {
    19: [
      ["Ghost Racers", "#1-4"],
      ["Planet Hulk", "#1"],
    ],
  },
  "Doctor Doom": {
    19: [["Secret Wars", "#1-9"]],
  },
  "Doctor Strange": {
    19: [["Secret Wars", "#2-4"]],
  },
  "Molecule Man": {
    19: [["Secret Wars", "#5-9"]],
  },
  "Invisible Woman": {
    19: [["Secret Wars", "#2-9"]],
  },
  "Valeria Richards": {
    19: [["Secret Wars", "#2-9"]],
  },
  "Franklin Richards": {
    19: [["Secret Wars", "#2-9"]],
  },
  "Michael Korvac": {
    21: [["Korvac Saga", "#1-4"]],
  },
  "The original Guardians": {
    21: [["Korvac Saga", "#1-4"]],
  },
  "Wonder Man": {
    21: [["Korvac Saga", "#1-4"]],
  },
  "Captain Britain": {
    21: [["Captain Britain and the Mighty Defenders", "#1-2"]],
  },
  "Boss Cage": {
    21: [["Captain Britain and the Mighty Defenders", "#1-2"]],
  },
  "Boss Hill": {
    21: [["Captain Britain and the Mighty Defenders", "#1-2"]],
  },
  "Elsa Bloodstone": {
    38: [["Marvel Zombies", "#1-4"]],
  },
};

// Themes of the side comics
const FAMILIES = {
  x: "X-Men",
  s: "Spider-Man",
  a: "Avengers",
  c: "Space",
  f: "Funny",
  h: "Monsters",
  m: "Crime and mystery",
  w: "Fantasy and adventure",
};

// Themes and pitch of each side comic
const SIDE_COMICS = {
  "Planet Hulk": ["wa", "Steve Rogers rides a dinosaur through a country full of Hulks."],
  "Future Imperfect": ["a", "A small group of rebels tries to bring down the Maestro."],
  "Age of Apocalypse": [
    "x",
    "Apocalypse and the X-Men are both hunting the same mutant.",
  ],
  "Armor Wars": [
    "am",
    "Somebody is murdered, and both Stark brothers have something to hide.",
  ],
  1872: ["wa", "Sheriff Steve Rogers stands up to the company that owns the town."],
  "Spider-Island": [
    "sh",
    "Agent Venom leads the few people who haven’t turned into spiders.",
  ],
  "Amazing Spider-Man: Renew Your Vows": [
    "s",
    "Peter and Mary Jane have a daughter with powers, and they have to hide it.",
  ],
  "1602: Witch Hunter Angela": [
    "wm",
    "Angela and Serah hunt witches and find people who made a deal for their powers.",
  ],
  Weirdworld: ["w", "Arkon wanders a strange world looking for his home."],
  "Master of Kung Fu": ["w", "Shang-Chi enters the tournament his father has to win."],
  "Squadron Sinister": [
    "a",
    "Hyperion’s team takes over places, and one member turns on him.",
  ],
  "Spider-Verse": [
    "sm",
    "Several Spider-people meet in a city that isn’t any of theirs.",
  ],
  "Giant-Size Little Marvel: AvX": [
    "fxa",
    "The Avengers and X-Men are little kids with rival food trucks and clubhouses.",
  ],
  Runaways: ["wx", "Students at Doom’s school find out what the final exam really is."],
  "Ghost Racers": [
    "h",
    "Ghost Riders from different times are made to race for a crowd.",
  ],
  "Ultimate End": ["sa", "Two versions of New York have to share one city."],
  "Inhumans: Attilan Rising": [
    "m",
    "Black Bolt runs a secret club and a rebellion. Medusa has to stop it.",
  ],
  "Mrs. Deadpool and the Howling Commandos": [
    "fh",
    "Shiklah and a team of monsters go after Dracula.",
  ],
  "Star-Lord and Kitty Pryde": [
    "fxc",
    "Star-Lord meets a Kitty Pryde who has no idea who he is.",
  ],
  "Korvac Saga": ["cm", "People in a quiet town start changing for no clear reason."],
  "Captain Britain and the Mighty Defenders": [
    "a",
    "A peaceful city gets a violent police force for a neighbor.",
  ],
  "Civil War": [
    "a",
    "After years of war, both sides agree to talk. Then someone fires a shot.",
  ],
  "Howard the Human": [
    "fm",
    "A detective story where the detective is the only person who isn’t an animal.",
  ],
  "Where Monsters Dwell": [
    "fwh",
    "A pilot who thinks a lot of himself crashes among dinosaurs.",
  ],
  "Hail Hydra": ["a", "Ian Rogers is dropped into a New York that Hydra built."],
  "Secret Wars 2099": [
    "a",
    "The Avengers of 2099 meet the Defenders of 2099, and it goes badly.",
  ],
  "Captain Marvel and the Carol Corps": [
    "ac",
    "Carol Danvers starts asking what is above the sky.",
  ],
  "House of M": ["x", "The royal family of mutants fights over the throne."],
  "Years of Future Past": [
    "x",
    "A last few free mutants try to stop their own extinction.",
  ],
  "Old Man Logan": [
    "xw",
    "Logan climbs over the wall and walks from one place to the next.",
  ],
  "E Is for Extinction": ["x", "The new X-Men team clashes with the old one."],
  "X-Men ’92": [
    "xf",
    "The cartoon team visits a clinic that promises to make mutants nicer.",
  ],
  "M.O.D.O.K. Assassin": ["f", "MODOK is a killer for hire who falls for a Thor."],
  "A-Force": [
    "a",
    "When one of the team is arrested, someone on the island turns out to be a traitor.",
  ],
  Inferno: ["xh", "Colossus goes into a city of demons for his sister."],
  "Marvel Zombies": [
    "h",
    "Elsa Bloodstone is stuck on the wrong side of the wall with a child.",
  ],
  "Age of Ultron vs. Marvel Zombies": [
    "ha",
    "Robots on one side, zombies on the other, and a few people in the middle.",
  ],
  "Red Skull": [
    "h",
    "A team of villains goes over the wall to find out if the Red Skull is really dead.",
  ],
  "Infinity Gauntlet": [
    "c",
    "A family of survivors gets caught up in the hunt for the Infinity Stones.",
  ],
  "Guardians of Knowhere": ["c", "Gamora says out loud that Doom isn’t a god."],
  "X-Tinction Agenda": [
    "x",
    "Genosha has a plague, and its X-Men are sent to kidnap a healer.",
  ],
  "Hank Johnson, Agent of Hydra": [
    "f",
    "A Hydra agent deals with his boss, his mortgage and his kids.",
  ],
  "Secret Wars: Agents of Atlas": [
    "m",
    "The rebels’ leader is missing, and they break into a castle to find him.",
  ],
  Siege: [
    "a",
    "The people on the wall wait for the attack that will break it. Read it with the core story.",
  ],
  Thors: ["m", "A murder case, with Thors as the police. Read it with the core story."],
};

// Address of each comic on marvel.com
const MARVEL_LINKS = {
  "Amazing Spider-Man: Renew Your Vows":
    "52375/amazing_spider-man_renew_your_vows_2015_1",
  "Old Man Logan": "52303/old_man_logan_2015_1",
  "Civil War": "51577/civil_war_2015_1",
  "A-Force": "51202/a-force_2015_1",
  "Infinity Gauntlet": "51976/infinity_gauntlet_2015_1",
  "X-Men ’92": "52944/x-men_92_infinite_comic_2015_1",
  "Planet Hulk": "52333/planet_hulk_2015_1",
  "Spider-Verse": "52575/spider-verse_2015_1",
  Inferno: "51971/inferno_2015_1",
  "M.O.D.O.K. Assassin": "52055/modok_assassin_2015_1",
  "Secret Wars 2099": "52457/secret_wars_2099_2015_1",
  "Where Monsters Dwell": "56004/where_monsters_dwell_2015_1",
  "Armor Wars": "51403/armor_wars_2015_1",
  "Future Imperfect": "51835/future_imperfect_2015_1",
  "Giant-Size Little Marvel: AvX": "52977/giant-size_little_marvel_avx_2015_1",
  "X-Tinction Agenda": "52964/x-tinction_agenda_2015_1",
  "Years of Future Past": "52968/years_of_future_past_2015_1",
  "Captain Marvel and the Carol Corps": "51573/captain_marvel_the_carol_corps_2015_1",
  "Mrs. Deadpool and the Howling Commandos":
    "52240/mrs_deadpool_and_the_howling_commandos_2015_1",
  "Korvac Saga": "53631/korvac_saga_2015_1",
  "Age of Apocalypse": "51208/age_of_apocalypse_2015_1",
  "Spider-Island": "52541/spider-island_2015_1",
  1872: "52072/1872_2015_1",
  "Captain Britain and the Mighty Defenders":
    "51567/captain_britain_and_the_mighty_defenders_2015_1",
  "Guardians of Knowhere": "53702/guardians_of_knowhere_2015_1",
  "Hail Hydra": "51935/hail_hydra_2015_1",
  "House of M": "51947/house_of_m_2015_1",
  "Howard the Human": "51961/howard_the_human_2015_1",
  "1602: Witch Hunter Angela": "51198/1602_witch_hunter_angela_2015_1",
  Runaways: "51797/runaways_2015_1",
  "Squadron Sinister": "52593/squadron_sinister_2015_1",
  "E Is for Extinction": "51801/e_is_for_extinction_2015_1",
  Thors: "52824/thors_2015_1",
  Siege: "52281/siege_2015_1",
  Weirdworld: "52889/weirdworld_2015_1",
  "Age of Ultron vs. Marvel Zombies": "51215/age_of_ultron_vs_zombies_2015_1",
  "Inhumans: Attilan Rising": "51994/inhumans_attilan_rising_2015_1",
};

// Character who leads a comic
const COMIC_LEADS = {
  "Old Man Logan": "Wolverine",
  "Planet Hulk": "Captain America",
  "Marvel Zombies": "Elsa Bloodstone",
  "A-Force": "America Chavez",
  "Star-Lord and Kitty Pryde": "Kitty Pryde",
};

// Comics outside the map
const OTHER_COMICS = [
  "Avengers",
  "New Avengers",
  "Last Days",
  "Ant-Man: Last Days",
  "Loki: Agent of Asgard",
  "Ms. Marvel",
  "Silk",
  "Secret Wars Journal",
  "Secret Wars: Battleworld",
  "Secret Wars: Secret Love",
  "Secret Wars Too",
  "Deadpool’s Secret Secret Wars",
  "Time Runs Out",
];
