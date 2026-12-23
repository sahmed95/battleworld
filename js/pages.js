/* pages.js: show the right page for each address */

/** Join the pieces of the map on the first visit */
function play_opening() {
  if (calm.matches) {
    show_welcome();
    return;
  }
  map_svg.classList.add("apart", "quick");

  // Start from the broken map
  scale = 0;
  draw_camera();
  map_svg.getBoundingClientRect();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      map_svg.classList.remove("quick");

      // Join the pieces
      setTimeout(() => {
        map_svg.classList.remove("apart");
        setTimeout(() => {
          if (!by_id("atlas").classList.contains("open")) {
            const scale_old = scale;
            scale = 0;
            const scale_new = home_scale();
            scale = scale_old;
            fly_to(...home_point(), scale_new);
          }
        }, 1500);

        // Show the welcome box
        setTimeout(() => {
          map_svg.classList.add("set");
          show_welcome();
        }, 2500);
      }, 250);
    }),
  );
}

// Reader has seen the welcome box
let welcomed = false;

try {
  welcomed = !!localStorage.getItem(WELCOME_KEY);
} catch {}

/** Show the welcome box to a new reader */
function show_welcome() {
  if (!welcomed && /^(#map)?$/.test(location.hash)) {
    by_id("hello").hidden = false;
  }
}

/** Close the welcome box for good */
function hide_welcome() {
  if (by_id("hello").hidden) {
    return;
  }
  by_id("hello").hidden = true;
  welcomed = true;
  try {
    localStorage.setItem(WELCOME_KEY, "1");
  } catch {}
}

// Welcome buttons
by_id("hs").onclick = () => {
  hide_welcome();
  go_to("story");
};

by_id("hl").onclick = hide_welcome;

by_id("hm").onclick = () => {
  hide_welcome();
  go_to("movies");
};

/**
 * Show a domain in the panel
 *
 * Inputs
 *     domain   the domain or null to close the panel
 */
function show_domain(domain) {
  selected = domain;
  clear_map();
  open_panel(!!domain);

  // Lift the domain off the map
  by_id("lift").innerHTML = domain?.shape
    ? `<path class="sh" d="${domain.shape.outline}" transform="translate(7 9)"/>` +
      `<g class="up">` +
      `<path d="${domain.shape.outline}" fill="${color_var(domain.color)}"/>` +
      `<path class="ter" d="${
        by_id("d" + domain.id)
          .querySelector(".ter")
          .getAttribute("d") || ""
      }"/>` +
      `</g>`
    : "";
  document.querySelectorAll(".on").forEach((element) => element.classList.remove("on"));
  if (domain?.shape) {
    by_id("a" + domain.id).classList.add("on");
  }
  if (!domain) {
    return;
  }
  held_cover = null;

  // Write the panel
  const index = DOMAINS.indexOf(domain);
  const previous = DOMAINS[(index + DOMAINS.length - 1) % DOMAINS.length];
  const next = DOMAINS[(index + 1) % DOMAINS.length];
  const panel = by_id("panel");
  panel.style.setProperty("--c", color_var(domain.color));
  panel.innerHTML =
    `<div class="top a">` +
    `<h2>${domain.name}</h2>` +
    (BUILDINGS[domain.id]
      ? `<svg class="art g" viewBox="-44 -62 88 68" aria-hidden="true">${BUILDINGS[domain.id]}</svg>`
      : "") +
    `<button id="mo">More</button>` +
    `<button id="x" aria-label="Close">×</button>` +
    `<p>${domain.about}</p>` +
    `</div>
<section>` +
    `<h3>Who is there</h3>` +
    `<ul class="who">` +
    `<li>Ruler: ${domain.ruler}</li>` +
    domain.residents
      .map(([name, role]) => `<li>${link_names(name, domain.id)}: ${role}</li>`)
      .join("") +
    `</ul>` +
    `</section>
<section>` +
    `<h3>` +
    (domain.comics.length ? "Comics set here" : "No comics of its own") +
    `</h3>` +
    (domain.comics.length
      ? small_shelf(domain.comics.map((entry) => [entry[0], entry[1]]))
      : "") +
    `</section>
` +
    (domain.mentions.length
      ? `<section>` +
        `<h3>Also mentioned in</h3>` +
        `<ul class="who">` +
        domain.mentions
          .map(([title, name]) => `<li><b>${title}</b>: ${name}</li>`)
          .join("") +
        `</ul>` +
        `</section>`
      : "") +
    `
<section>` +
    `<h3>Videos</h3>` +
    `<ul class="who">` +
    (DOMAIN_VIDEOS[domain.id]
      ? `<li>${video_link(...DOMAIN_VIDEOS[domain.id])}</li>`
      : "") +
    `<li>` +
    video_search_link(
      "Battleworld " + domain.name + " Secret Wars 2015",
      "Find videos about " + domain.name,
    ) +
    `</li>` +
    `<li>${tour_link()}</li>` +
    `</ul>` +
    `</section>
` +
    (domain.origin
      ? `<section><h3>Where it comes from</h3><p class="plain">${domain.origin}</p></section>`
      : "") +
    `
`;
  panel.scrollTop = 0;
  mark_read_covers();
  by_id("x").onclick = () => go_to("map");

  // Move the camera to the domain
  if (domain.id === KNOWHERE && map_width) {
    fly_to(...MAP_CENTER, 0);
  }
  if (domain.shape && map_width) {
    fly_to(
      domain.shape.x,
      domain.shape.y,
      Math.min(1.3, Math.max(scale, is_phone() ? 0.62 : 0.8)),
    );
  }
}

/**
 * Open a page by its address
 *
 * Inputs
 *     slug   address after the # sign
 */
function go_to(slug) {
  if (location.hash === "#" + slug) {
    route();
  } else {
    location.hash = slug;
  }
}

// Page to go back to from a character
let back_link = null;

/** Add the report button at the end of the panel */
function add_report_button() {
  if (
    by_id("atlas").classList.contains("open") &&
    !by_id("panel").querySelector(".rep") &&
    !by_id("qz")
  ) {
    by_id("panel").insertAdjacentHTML(
      "beforeend",
      '<section class="reps"><button class="rep">Report a mistake</button></section>',
    );
  }
}

/** Show the page that the address points to */
function route() {
  // Read the issue number from the address
  let page = location.hash.slice(1);
  let issue_wanted = 0;
  const story_match = page.match(/^story-(\d+)$/);
  if (story_match) {
    page = "story";
    issue_wanted = Math.max(1, Math.min(10, +story_match[1]));
  }

  // Record the page for the style sheet
  document.body.dataset.h = page;
  if (page !== "story") {
    by_id("trail").style.display = "";
    map_svg.classList.remove("solo");
  }
  const view = page === "reading" || page === "index" ? page : "atlas";
  document.body.dataset.v = view;

  // Join the pieces when the reader leaves the story
  if (page !== "story" && map_svg.classList.contains("apart") && booted) {
    map_svg.classList.remove("apart");
  }
  if (page && page !== "map") {
    hide_welcome();
  }
  if (booted) {
    setTimeout(draw_ground);
  }

  // Show the right page and mark its link
  for (const id of ["atlas", "reading", "index"]) {
    by_id(id).hidden = id !== view;
  }
  document.querySelectorAll("nav a").forEach((link) => {
    if (
      link.hash ===
      "#" + (view === "atlas" ? (page === "story" ? "story" : "map") : view)
    ) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // Find what the address points to
  if (view === "atlas") {
    resize_map();
    const domain = find_domain(page);
    const person =
      PEOPLE.find((person) => person.slug === page) ||
      (page.startsWith("comic-") &&
        ((comic) => comic && comic_journey(comic))(
          COMICS.find((comic) => comic.slug === page),
        ));

    // Remember the page for the back button
    if (!/^(who|comic)-/.test(page)) {
      back_link =
        page === "story"
          ? ["story" + (issue_wanted ? "-" + issue_wanted : ""), "the story"]
          : find_domain(page)
            ? [page, find_domain(page).name]
            : page === "pick"
              ? ["pick", "the comics"]
              : null;
    }

    // Show the right panel
    if (page === "story") {
      if (
        issue_wanted &&
        by_id("sh") &&
        current_issue &&
        by_id("atlas").classList.contains("open")
      ) {
        if (issue_wanted !== current_issue) {
          show_issue(issue_wanted);
        }
      } else {
        if (issue_wanted) {
          current_issue = issue_wanted;
        }
        show_story();
      }
    } else if (page === "pick") {
      show_comics();
    } else if (page === "home") {
      show_quiz();
    } else if (page.startsWith("pair-")) {
      show_pair(page);
    } else if (page === "movies") {
      show_characters();
    } else if (person) {
      show_person(person);
    } else if (domain) {
      show_domain(domain);
    } else {
      show_domain(null);
    }
  }
  by_id("hits").hidden = true;
  add_report_button();
}

addEventListener("hashchange", route);

/** Resize or close the panel with a swipe on a phone */
function set_up_panel_drag() {
  let start_y = 0;
  const panel = by_id("panel");
  panel.addEventListener(
    "touchstart",
    (event) => {
      start_y = event.target.closest(".top") ? event.touches[0].clientY : 0;
    },
    {
      passive: true,
    },
  );
  panel.addEventListener("touchend", (event) => {
    if (!start_y || !is_phone()) {
      return;
    }
    const distance = event.changedTouches[0].clientY - start_y;
    start_y = 0;
    if (
      (distance < -30 && !panel.classList.contains("full")) ||
      (distance > 30 && panel.classList.contains("full"))
    ) {
      by_id("mo").click();
    } else if (distance > 30) {
      go_to("map");
    }
  });
}

set_up_panel_drag();
