/* shelves.js: the Reading page and the Index page */

/**
 * Draw the covers of a series
 *
 * Inputs
 *     title        title of the series
 *     issues       text such as "#1-4"
 *     color        color of the covers
 *     class_name   extra class
 */
function cover_set(title, issues, color, class_name = "") {
  const numbers = issue_numbers(issues);
  return (
    `<div class="set ${class_name}${numbers.length < 3 ? " up" : numbers.length > 3 ? " wide" : ""}" style="--n:${numbers.length};--c:${color}">` +
    numbers
      .map(
        (number, i) =>
          `<button class="sp" style="--i:${i}" data-q="${title} #${number}" data-t="${title}" data-n="${issues}">` +
          `<i aria-hidden="true">${title}</i>` +
          `<b aria-hidden="true">${number}</b>` +
          `</button>`,
      )
      .join("") +
    `</div>`
  );
}

// Cover colors in turn
const COVER_COLORS = ["s", "o", "p", "l", "y", "b"];

/** Draw a shelf with a heading */
function shelf_html(heading, text, list) {
  return (
    `<section class="row">` +
    `<h3>${heading}</h3>${text ? `<p>${text}</p>` : ""}<div class="shelf">` +
    list
      .map(([title, issues], i) =>
        cover_set(title, issues, `var(--${COVER_COLORS[i % 6]})`),
      )
      .join("") +
    `</div>` +
    `</section>`
  );
}

// Shelf of the main series
by_id("core").innerHTML = MAIN_READING_ORDER.map(([title, issues]) =>
  cover_set(
    title,
    issues,
    `var(--${title === "Secret Wars" ? "r" : title === "Thors" ? "y" : "s"})`,
    title === "Secret Wars" ? "tall" : "",
  ),
).join("");

/**
 * Pull a cover out and show its details
 *
 * Inputs
 *     cover   the cover or null to put it back
 */
function pull_out(cover) {
  // Put back the old cover
  if (held_cover) {
    held_cover.classList.remove("now");
  }
  held_cover = cover;

  // Choose the box for the details
  const on_reading_page = !cover || !!cover.closest("#reading");
  document.querySelectorAll(".det").forEach((box) => {
    box.hidden = true;
  });
  const box = on_reading_page
    ? by_id("card")
    : cover.closest(".shelf").nextElementSibling;
  if (!cover) {
    box.hidden = true;
    return;
  }
  cover.classList.add("now");

  // Collect the details of the issue
  const key = cover.dataset.q;
  const title = cover.dataset.t;
  const keys = [...cover.parentElement.children].map((button) => button.dataset.q);
  const comic = COMICS.find((comic) => comic.title === title);
  const note = cover.dataset.n.split(", ").slice(1).join(", ");
  const is_read = !!read_issues[key];
  const is_all_read = keys.every((key) => read_issues[key]);
  const is_shown = traveler?.comic === comic && comic;
  box.hidden = false;
  box.style.setProperty("--c", cover.parentElement.style.getPropertyValue("--c"));

  // Text and link for the issue
  const text =
    key === "Secret Wars #0"
      ? "A free preview issue. You can skip it."
      : title === "Secret Wars"
        ? ""
        : (comic && !is_shown ? comic.pitch : "") +
          (note ? " " + note[0].toUpperCase() + note.slice(1) + "." : "");
  const link =
    title === "Secret Wars"
      ? key === "Secret Wars #0"
        ? ""
        : `<button class="kin" data-s="story-${key.split("#")[1]}">What happens in it</button>`
      : comic && !is_shown
        ? `<button class="kin" data-s="${comic.slug}">See it on the map</button>`
        : "";

  // Write the box
  box.innerHTML =
    `<div class="in">` +
    `<div>` +
    `<h3>${key}</h3>${text ? `<p>${text}</p>` : ""}<p class="links">${link} ${is_shown ? "" : store_link(title)}</p>` +
    `</div>` +
    `<div class="do">` +
    `<button data-do="1">${is_read ? "Not read yet" : "I’ve read this"}</button>` +
    (keys.length > 1
      ? `<button data-do="2">` +
        (is_all_read
          ? `Not read yet, all ${keys.length}`
          : `I’ve read all ${keys.length}`) +
        `</button>`
      : "") +
    `</div>` +
    `</div>`;

  // Mark the issue or the whole series as read
  box.onclick = (event) => {
    const button = event.target.closest("[data-do]");
    if (!button) {
      return;
    }
    const changed = button.dataset.do === "1" ? [key] : keys;
    const unmark = button.dataset.do === "1" ? is_read : is_all_read;
    for (const key of changed) {
      if (unmark) {
        delete read_issues[key];
      } else {
        read_issues[key] = 1;
      }
    }
    save_read_issues();
    pull_out(cover);
  };
  if (!on_reading_page) {
    box.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }
}

// Pull out a cover from the panel
by_id("panel").addEventListener("click", (event) => {
  const button = event.target.closest(".sp");
  if (!button) {
    return;
  }
  if (button.closest(".lib")) {
    return go_to(COMICS.find((comic) => comic.title === button.dataset.t).slug);
  }
  if (button === held_cover) {
    button.classList.remove("now");
    held_cover = null;
    button.closest(".shelf").nextElementSibling.hidden = true;
  } else {
    pull_out(button);
  }
});

// Pull out a cover on the Reading page
by_id("reading").addEventListener("click", (event) => {
  const button = event.target.closest(".sp");
  if (button) {
    pull_out(button === held_cover ? null : button);
  }
});

// Unmark every comic after a second press
by_id("redo").onclick = (event) => {
  if (event.target.textContent === "Put everything back") {
    event.target.textContent = "Unmark every comic? Press again";
    setTimeout(() => {
      event.target.textContent = "Put everything back";
    }, 4000);
    return;
  }
  read_issues = {};
  save_read_issues();
  pull_out(null);
};

// Video links
by_id("vids").innerHTML =
  "Prefer to watch? " +
  video_link("2IZBjcWQqK0", "What happens before it") +
  ", " +
  video_link("ZDN4Z7F-8Ng", "the whole story") +
  " or " +
  tour_link().replace("Tour", "a tour") +
  ". These are other people’s YouTube videos, and they have spoilers.";

// Shelves of the side comics
by_id("cols").innerHTML =
  Object.entries(FAMILIES)
    .map(([k, name]) =>
      shelf_html(
        name,
        "",
        COMICS.filter(
          (comic) => comic.families[0] === k && !/^(Siege|Thors)$/.test(comic.title),
        ).map((comic) => [comic.title, comic.issues]),
      ),
    )
    .join("") +
  shelf_html("After it", "", [["Silver Surfer", "#15, an epilogue"]]) +
  shelf_html(
    "Before it",
    "The universes start crashing into each other. In the collected books this part is called Time Runs Out.",
    [
      ["Avengers", "#35-44"],
      ["New Avengers", "#24-33"],
      ["Avengers World", "#17-21"],
    ],
  ) +
  shelf_html("Last Days", "What everyone was doing on the day the world ended.", [
    ["Ant-Man: Last Days", "#1"],
    ["Black Widow", "#19-20"],
    ["Captain America and the Mighty Avengers", "#8-9"],
    ["Loki: Agent of Asgard", "#14-17"],
    ["Magneto", "#18-21"],
    ["Ms. Marvel", "#16-19"],
    ["Punisher", "#19-20"],
    ["Silk", "#7"],
    ["Silver Surfer", "#13-14"],
    ["Spider-Woman", "#10"],
  ]) +
  shelf_html("Short stories and extras", "These jump around or don’t fit on the map.", [
    ["Secret Wars Journal", "#1-5"],
    ["Secret Wars: Battleworld", "#1-4"],
    ["Secret Wars: Secret Love", "#1"],
    ["Secret Wars Too", "#1"],
    ["Deadpool’s Secret Secret Wars", "#1-4, set during the 1984 series instead"],
  ]);

by_id("reading").addEventListener("click", (event) => {
  const button = event.target.closest(".kin");
  if (button) {
    go_to(button.dataset.s);
  }
});

// List of domains and characters on the Index page
by_id("idx").innerHTML = DOMAINS.map(
  (domain) =>
    `<li>` +
    `<i style="background:${color_var(domain.color)}">` +
    `</i>` +
    `<a href="#${domain.slug}">${domain.name}</a> ${typeof domain.id === "number" ? domain.id : ""}<p>${domain.residents.map((width) => width[0]).join(", ")}</p>` +
    `<p class="plain">` +
    [...domain.comics, ...domain.mentions]
      .map((entry) => entry[0])
      .filter((x, i, list) => list.indexOf(x) === i)
      .join(", ") +
    `</p>` +
    `</li>`,
).join("");

by_id("folk").innerHTML = PEOPLE.map(
  (person) =>
    `<li><a href="#${person.slug}">${person.name}</a><p class="plain">${summary_of(person)}</p></li>`,
).join("");

update_totals();
