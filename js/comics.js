/* comics.js: show the comics and the flags */

/**
 * List the comics a character appears in
 *
 * Inputs
 *     person   a character or a comic journey
 * Outputs
 *     pairs of title and issues
 */
function comics_of(person) {
  const found = new Map();

  // Add the issues of one title
  const add_issues = (title, issues) => {
    if (!issue_numbers(issues).length) {
      return;
    }
    const numbers = found.get(title) || new Set();
    issue_numbers(issues).forEach((number) => numbers.add(number));
    found.set(title, numbers);
  };

  // Main series issues that name the character
  STORY.forEach((scenes, issue) => {
    if (issue && scenes.some((scene) => scene[2].includes("{" + person.name + "}"))) {
      add_issues("Secret Wars", "#" + Math.min(9, issue));
    }
  });
  if (person.name === "Molecule Man") {
    add_issues("Secret Wars", "#4");
  }

  // Issues on the journey
  for (const entry of person.journey || []) {
    const split = entry[1].indexOf(" #");
    if (split > 0) {
      add_issues(entry[1].slice(0, split), entry[1].slice(split + 1));
    }
  }

  // Comics set in the domains of the character
  for (const id in person.roles) {
    for (const [title, issues] of COMICS_BY_VERSION[person.name]?.[id] ||
      find_domain(id).comics) {
      add_issues(title, issues);
    }
  }
  return [...found].map(([title, numbers]) => [
    title,
    [...numbers]
      .sort((a, b) => parseFloat(a) - parseFloat(b))
      .map((number) => "#" + number)
      .join(" "),
  ]);
}

// Comics with their domain and issues
const COMICS = Object.entries(SIDE_COMICS).map(([title, [families, pitch]]) => {
  const domain = DOMAINS.find((domain) =>
    domain.comics.some((entry) => entry[0] === title),
  );
  return {
    title,
    families,
    pitch,
    domain,
    issues: domain.comics.find((entry) => entry[0] === title)[1].split(", ")[0],
  };
});

/** Link to the comic on marvel.com */
function store_link(title) {
  return `<a class="yt" href="${MARVEL_LINKS[title] ? "https://www.marvel.com/comics/issue/" + MARVEL_LINKS[title] : "https://www.marvel.com/search?content_type=comics&query=" + encodeURIComponent(title.replace(/’/g, "'") + " (2015)")}" target="_blank" rel="noopener">Get it from Marvel</a>`;
}

for (const comic of COMICS) {
  comic.slug = "comic-" + simplify_text(comic.title).replace(/[^a-z0-9]+/g, "-");
}

/** List the characters in a comic */
function cast_of(comic) {
  return PEOPLE.filter(
    (person) =>
      String(comic.domain.id) in person.roles &&
      comics_of(person).some(([title]) => title === comic.title),
  );
}

/** Describe a comic in the form of a character */
function comic_journey(comic) {
  const domain = comic.domain;
  const lead =
    COMIC_LEADS[comic.title] &&
    PEOPLE.find((person) => person.name === COMIC_LEADS[comic.title]);
  return {
    name: comic.title,
    slug: comic.slug,
    other_names: [],
    roles: {
      [domain.id]: "",
    },
    comic,
    about: comic.title,
    journey: COMIC_STORIES[comic.title]
      ? COMIC_STORIES[comic.title][1]
      : lead
        ? lead.journey
        : null,
    lead_name: COMIC_STORIES[comic.title] ? COMIC_STORIES[comic.title][0] : lead?.name,
    lead,
    last_stop: -1,
  };
}

/**
 * Draw a small shelf with a box for the details
 *
 * Inputs
 *     list   pairs of title and issues
 */
function small_shelf(list) {
  return (
    `<div class="shelf mini">` +
    list
      .map(([title, issues], i) =>
        cover_set(
          title,
          issues,
          `var(--${title === "Secret Wars" ? "r" : COVER_COLORS[i % 6]})`,
        ),
      )
      .join("") +
    `</div>` +
    `<div class="det" hidden>` +
    `</div>`
  );
}

// Start the next journey by itself
let auto_play = false;

// Cover that is pulled out
let held_cover = null;

/** Open a journey and play it */
function follow(slug) {
  auto_play = true;
  go_to(slug);
}

/** Show every side comic by theme */
function show_comics() {
  clear_map();
  held_cover = null;
  clear_selection();

  // Write the panel
  const panel = by_id("panel");
  panel.style.setProperty("--c", "var(--s)");
  panel.innerHTML =
    `<div class="top">` +
    `<h2>Comics</h2>` +
    `<button id="mo">More</button>` +
    `<button id="x" aria-label="Close">×</button>` +
    `<p>Pull one out to see it on the map.</p>` +
    `</div>` +
    `<section class="lib">` +
    `<button class="kin" id="any1">Pick one for me</button>` +
    Object.entries(FAMILIES)
      .map(
        ([family, name]) =>
          `<h3>${name}</h3>` +
          `<div class="shelf mini">` +
          COMICS.filter((comic) => comic.families[0] === family)
            .map((comic, i) =>
              cover_set(comic.title, comic.issues, `var(--${COVER_COLORS[i % 6]})`),
            )
            .join("") +
          `</div>`,
      )
      .join("") +
    `</section>`;
  panel.scrollTop = 0;
  open_panel(true);

  // Update the marks and the buttons
  update_totals();
  by_id("x").onclick = () => go_to("map");
  by_id("any1").onclick = (event) => {
    event.stopPropagation();
    go_to(COMICS[(Math.random() * COMICS.length) | 0].slug);
  };

  // Show the whole map
  fly_to(...(is_phone() ? [...MAP_CENTER, 0] : [560, 575, 0]));
  by_id("any1")?.insertAdjacentHTML(
    "afterend",
    '<br><button class="kin" id="any2" data-s="home">Where would you live?</button>',
  );
  if (by_id("any2")) {
    by_id("any2").onclick = (event) => {
      event.stopPropagation();
      go_to("home");
    };
  }
}

by_id("mood").onclick = () => go_to("pick");

/** Show the characters known from the movies */
function show_characters() {
  clear_map();
  clear_selection();

  // Write the panel
  const panel = by_id("panel");
  panel.style.setProperty("--c", "var(--y)");
  panel.innerHTML =
    `<div class="top">` +
    `<h2>Characters</h2>` +
    `<button id="mo">More</button>` +
    `<button id="x" aria-label="Close">×</button>` +
    `<p>These are the ones you may know from the movies. Pick one.</p>` +
    `</div>` +
    `<section>` +
    `<ul class="film">` +
    Object.entries(MOVIE_CHARACTERS)
      .map(([name, text]) => {
        const person = PEOPLE.find((person) => person.name === name);
        return (
          `<li>` +
          `<button data-s="${person.slug}">` +
          emblem_svg(emblem_of(person)) +
          `<span>` +
          `<b>${name}</b>${text}</span>` +
          `</button>` +
          `</li>`
        );
      })
      .join("") +
    `</ul>` +
    `<button class="endb" id="fe" style="margin-bottom:24px">More characters</button>` +
    `</section>`;

  // Go to the full list of characters
  by_id("fe").onclick = () => {
    go_to("index");
    setTimeout(() => by_id("folkh").scrollIntoView(), 60);
  };
  panel.scrollTop = 0;
  open_panel(true);

  // Open the chosen character
  panel.querySelector(".film").onclick = (event) => {
    const button = event.target.closest("button");
    if (button) {
      go_to(button.dataset.s);
    }
  };
  if (is_phone()) {
    by_id("mo").click();
  }
  by_id("x").onclick = () => go_to("map");
}

// Domains that have at least one side comic
const FLAG_DOMAINS = placed.filter(
  (domain) =>
    domain.id === DOOMSTADT || domain.comics.some((entry) => entry[0] !== "Secret Wars"),
);

/** Raise a flag on each domain whose comics are all read */
function update_flags() {
  let n_finished = 0;
  for (const domain of FLAG_DOMAINS) {
    const keys = domain.comics.flatMap((entry) => issue_keys(entry[0], entry[1]));
    const is_finished = keys.every((key) => read_issues[key]);
    n_finished += is_finished;
    by_id("f" + domain.id).classList.toggle("up", is_finished);
    by_id("d" + domain.id).classList.toggle("done", is_finished);
  }
  by_id("flags").hidden = !n_finished;
  by_id("flags").textContent = `${n_finished} of ${FLAG_DOMAINS.length} flags`;
}
