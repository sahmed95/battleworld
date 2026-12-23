/* search.js: the search box */

/** Count the edits between two words (9 when the lengths are far apart) */
function edit_distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) {
    return 9;
  }

  // Row by row edit distance
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const row_new = [i];
    for (let j = 1; j <= b.length; j++) {
      row_new[j] = Math.min(
        row[j] + 1,
        row_new[j - 1] + 1,
        row[j - 1] + (a[i - 1] !== b[j - 1]),
      );
    }
    row = row_new;
  }
  return row[b.length];
}

/** Score how well a name matches the search (0 is exact and 9 is no match) */
function match_score(query, text) {
  text = simplify_text(text);

  // Compare the texts without spaces
  const text_joined = text.replace(/ /g, "");
  const query_joined = query.replace(/ /g, "");
  if (text === query || text_joined === query_joined) {
    return 0;
  }
  if (text.startsWith(query) || text_joined.startsWith(query_joined)) {
    return 1;
  }
  if ((" " + text).includes(" " + query)) {
    return 2;
  }
  if (query.length > 2 && (text.includes(query) || text_joined.includes(query_joined))) {
    return 3;
  }

  // Compare word by word
  const query_words = query.split(" ");
  const text_words = text.split(" ");
  const has_match = (word) =>
    text_words.some(
      (other) =>
        other.startsWith(word) ||
        (word.length > 3 && edit_distance(word, other) <= (word.length > 6 ? 2 : 1)),
    );
  return query_words.every(has_match) ||
    (query_joined.length > 4 &&
      edit_distance(query_joined, text_joined) <= (query_joined.length > 7 ? 2 : 1))
    ? 4
    : 9;
}

/** Score the best match in a list of names */
function best_score(query, texts) {
  return Math.min(9, ...texts.map((text) => match_score(query, text)));
}

/** Draw a search result */
function result_button(slug, title, text) {
  return `<li><button data-s="${slug}"><b>${title}</b><small>${text}</small></button></li>`;
}

/** Search the characters and the domains and the comics */
function search() {
  const typed = by_id("q").value.trim();
  const query = simplify_text(typed)
    .replace(/^mr /, "mister ")
    .replace(/^dr /, "doctor ");
  const results = by_id("hits");
  results.hidden = false;
  results.scrollTop = 0;

  // Explain Battleworld
  if (query.replace(/^(what is|whats) /, "") === "battleworld") {
    results.innerHTML = result_button(
      "map?",
      "What is Battleworld?",
      "Doctor Doom made one planet out of pieces of dead universes",
    );
    return;
  }

  // Suggest characters while the box is empty
  if (!query) {
    results.innerHTML =
      '<li><h4>Start with someone you know</h4><div class="top8">' +
      SUGGESTED.map((name) => {
        const person = PEOPLE.find((person) => person.name === name);
        return (
          `<button data-s="${person.slug}">` +
          `${emblem_svg(emblem_of(person))}${name}</button>`
        );
      }).join("") +
      "</div></li>" +
      "<li><h4>Characters, A to Z</h4></li>" +
      PEOPLE.map((person) =>
        result_button(person.slug, person.name, summary_of(person)),
      ).join("");
    return;
  }

  // Match an issue of the main series
  const issue_match = query.match(/^secret wars ?#? ?([1-9])?$/);
  if (issue_match) {
    const issue = issue_match[1];
    results.innerHTML =
      "<li><h4>Comics</h4></li>" +
      (issue
        ? result_button(
            "story@" + issue,
            "Secret Wars #" + issue,
            "What happens in this issue",
          )
        : result_button(
            "reading",
            "Secret Wars #0-9",
            "The main series, on the Reading page",
          ) + result_button("story@1", "The story", "What happens, issue by issue"));
    return;
  }

  // Score the characters and the domains and the comics
  let people = PEOPLE.map((person) => ({
    person,
    score: Math.min(
      match_score(query, person.name),
      best_score(query, person.other_names) + 0.5,
    ),
  }))
    .filter((result) => result.score < 9)
    .sort((first, second) => first.score - second.score);
  let domains = DOMAINS.map((domain) => ({
    domain,
    score: Math.min(
      match_score(query, domain.name),
      best_score(query, OTHER_PLACE_NAMES[domain.id] || []) + 0.5,
    ),
  }))
    .filter((result) => result.score < 9)
    .sort((first, second) => first.score - second.score);
  let comics = [
    ...new Map(
      DOMAINS.flatMap((domain) =>
        domain.comics.map((entry) => [
          entry[0],
          {
            domain,
            title: entry[0],
            score: match_score(query.replace(/ ?#\d*$/, ""), entry[0]),
          },
        ]),
      ),
    ).values(),
  ]
    .filter((result) => result.score < 9)
    .sort((first, second) => first.score - second.score);

  // Match a team
  const team = Object.keys(TEAMS).find(
    (name) =>
      query.length > 3 &&
      (name.startsWith(query) ||
        name.replace(/ /g, "").startsWith(query.replace(/ /g, "")) ||
        (query.length > 7 && edit_distance(name, query) < 3)),
  );
  if (team) {
    const members = TEAMS[team]
      .map((name) => PEOPLE.find((person) => person.name === name))
      .filter(Boolean);
    people = [
      ...members.map((person) => ({
        person,
        score: 0,
      })),
      ...people.filter((result) => !members.includes(result.person)),
    ];
  }

  // Match the comics outside the map
  for (const name of OTHER_COMICS) {
    const score = match_score(query.replace(/ ?#\d*$/, ""), name);
    if (score < 4 && !comics.some((comic) => comic.title === name)) {
      comics.push({
        domain: {
          slug: "reading",
          name: "",
        },
        title: name,
        score,
      });
    }
  }

  // Match names that only the story mentions
  for (const [name, issue, text] of [
    ["Johnny Storm", 3, "Reed’s brother-in-law"],
    ["Human Torch", 3, "Johnny Storm"],
    ["Beyonders", 4, "Where Doom got his power"],
    ["Infinity Gauntlet", 6, "What Strange left behind"],
    ["Galactus", 8, "Franklin’s pet"],
    ["Groot", 8, "The toothpick"],
  ]) {
    const score = match_score(query, name);
    if (score < 9) {
      comics.push({
        domain: {
          slug: "story-" + issue,
        },
        title: name + ", Secret Wars #" + issue,
        score,
        text,
      });
    }
  }

  // Drop the weak matches when there are strong ones
  if ([...people, ...domains, ...comics].some((result) => result.score < 4)) {
    const is_strong = (result) => result.score < 4;
    people = people.filter(is_strong);
    domains = domains.filter(is_strong);
    comics = comics.filter(is_strong);
  }

  // Write the results with the best group first
  const people_html = people.length
    ? "<li><h4>Characters</h4></li>" +
      people
        .slice(0, 12)
        .map(({ person }) => {
          const other_name = person.other_names.find(
            (name) => match_score(query, name) < match_score(query, person.name),
          );
          return result_button(
            person.slug,
            person.name,
            (other_name ? other_name + ". " : "") + summary_of(person),
          );
        })
        .join("")
    : "";
  const domains_html = domains.length
    ? "<li><h4>Domains</h4></li>" +
      domains
        .map(({ domain }) =>
          result_button(
            domain.slug,
            domain.name +
              ((OTHER_PLACE_NAMES[domain.id] || []).find(
                (name) => match_score(query, name) < match_score(query, domain.name),
              )
                ? " (" +
                  OTHER_PLACE_NAMES[domain.id].find(
                    (name) => match_score(query, name) < match_score(query, domain.name),
                  ) +
                  ")"
                : ""),
            domain.about.split(". ")[0].replace(/\.$/, ""),
          ),
        )
        .join("")
    : "";
  const comics_html = comics.length
    ? "<li><h4>Comics and story</h4></li>" +
      comics
        .slice(0, 8)
        .map((result) =>
          result_button(
            COMICS.find((comic) => comic.title === result.title)?.slug ||
              result.domain.slug,
            result.title,
            result.text
              ? result.text
              : result.domain.name
                ? "Set in " + result.domain.name
                : "On the Reading page",
          ),
        )
        .join("")
    : "";
  results.innerHTML =
    (domains[0] && domains[0].score < (people[0]?.score ?? 9)
      ? domains_html + people_html
      : people_html + domains_html) + comics_html ||
    "<li><p>Nothing by that name. Clear the box to see the character list.</p></li>";
}

by_id("q").addEventListener("input", search);
by_id("q").addEventListener("focus", search);
by_id("cast").onclick = () => go_to("movies");

/** Open a search result */
function open_result(slug) {
  slug = slug.replace("@", "-");
  if (slug === "map?") {
    by_id("q").value = "";
    by_id("hits").hidden = true;
    welcomed = false;
    go_to("map");
    show_welcome();
    return;
  }
  by_id("q").value = "";
  by_id("q").blur();
  by_id("hits").hidden = true;
  go_to(slug);
}

by_id("hits").onclick = (event) => {
  const button = event.target.closest("button");
  if (button) {
    open_result(button.dataset.s);
  }
};

document.addEventListener("keydown", (event) => {
  const results = by_id("hits");

  // Turn the issue with the arrow keys
  if (
    /^#story/.test(location.hash) &&
    (event.key === "ArrowRight" || event.key === "ArrowLeft") &&
    event.target.tagName !== "INPUT"
  ) {
    go_to(
      "story-" +
        Math.max(1, Math.min(10, current_issue + (event.key === "ArrowRight" ? 1 : -1))),
    );
  }

  // Move through the results with the arrow keys
  if (
    !results.hidden &&
    (event.key === "ArrowDown" || event.key === "ArrowUp") &&
    event.target.closest(".find")
  ) {
    event.preventDefault();
    const list = [...results.querySelectorAll("button")];
    const i = list.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
    (list[i] || by_id("q")).focus();
  }

  // Close the results or the panel with Escape
  if (event.key === "Escape") {
    if (!results.hidden) {
      results.hidden = true;
      by_id("q").value = "";
      by_id("q").focus();
      results.hidden = true;
    } else if (by_id("atlas").classList.contains("open") && !by_id("atlas").hidden) {
      go_to("map");
    }
  }
});

// Open the first result with Enter
by_id("q").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const button = by_id("hits").querySelector("button");
    if (button) {
      open_result(button.dataset.s);
    }
  }
});

// Close the results after a tap elsewhere
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".find,#cast")) {
    by_id("hits").hidden = true;
  }
});
