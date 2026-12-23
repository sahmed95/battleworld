/* journey.js: show a character and follow a journey */

// --------------------------------------------------------------------------
// Pins
// --------------------------------------------------------------------------

/** Map point where the pin of a domain stands */
function pin_point(domain) {
  return domain.id === SHIELD ? [610, 945] : [domain.shape.x, domain.shape.y - 6];
}

/**
 * Highlight some domains and dim the rest
 *
 * Inputs
 *     ids   ids of the domains or null to clear
 */
function highlight(ids) {
  map_svg.classList.toggle("busy", !!ids);

  // Dim every domain that is not in the list
  placed.forEach((domain) => {
    const is_dim = !!ids && !ids.includes(domain.id);
    by_id("d" + domain.id).classList.toggle("dim", is_dim);
    by_id("t" + domain.id).classList.toggle("off", is_dim);
    by_id("a" + domain.id).classList.toggle("off", is_dim);
    by_id("t" + domain.id).classList.remove("live");
    by_id("a" + domain.id).classList.remove("live");
  });
}

/**
 * Draw a pin
 *
 * Inputs
 *     person       who the pin opens
 *     domain       where it stands
 *     i            order of appearance
 *     emblem       name of the emblem
 *     class_name   extra class
 */
function pin_svg(person, domain, i, emblem, class_name = "") {
  const [x, y] = pin_point(domain);
  return (
    `<g class="pin ${class_name}" data-s="${domain.slug}" data-x="${x}" data-y="${y}">` +
    `<g style="animation-delay:${calm.matches ? 0 : i * 0.11}s">` +
    `<path class="b" d="M0 0C-5-13-24-19-24-40a24 24 0 0148 0C24-19 5-13 0 0Z"/>` +
    `<path class="e" transform="translate(0 -40) scale(1.25)" d="${EMBLEMS[emblem]}"/>` +
    `</g>` +
    `</g>`
  );
}

/** Control point of the curve from a to b */
function bend(a, b) {
  return [
    (a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.17,
    (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.17,
  ];
}

/** Draw an emblem by itself */
function emblem_svg(name) {
  return `<svg viewBox="-13 -13 26 26" aria-hidden="true"><path class="e" d="${EMBLEMS[name]}"/></svg>`;
}

/** Drop the selected domain and its highlight */
function clear_selection() {
  selected = null;
  by_id("lift").innerHTML = "";
  document.querySelectorAll(".on").forEach((element) => element.classList.remove("on"));
}

/** Place every pin */
function place_pins() {
  return document.querySelectorAll(".pin").forEach(place_pin);
}

/**
 * Move the camera so that some domains fill the view
 *
 * Inputs
 *     domains   list of domains
 */
function frame_domains(domains) {
  const points = domains.map(pin_point);
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const x_min = Math.min(...xs);
  const x_max = Math.max(...xs);
  const y_min = Math.min(...ys);
  const y_max = Math.max(...ys);

  // Largest scale that fits every place
  const scale_new = Math.max(
    fit_scale(),
    Math.min(
      (map_width - panel_right) / (x_max - x_min + (is_phone() ? 330 : 230)),
      (view_height() - (is_phone() ? 100 : 70)) /
        (y_max - y_min + (is_phone() ? 170 : 230)),
      1,
    ),
  );
  fly_to((x_min + x_max) / 2, (y_min + y_max) / 2 - 26 / scale_new, scale_new);
}

// --------------------------------------------------------------------------
// Panel
// --------------------------------------------------------------------------

// Number of the current run (a new run stops the old animation)
let current_run = 0;

// Character shown in the panel
let traveler = null;

// Current stop of the journey
let stop = 0;

/** Remove every pin and path from the map */
function clear_map() {
  pair = null;
  current_run++;
  by_id("moon").classList.remove("on");
  shown_positions = new Map();
  traveler = null;
  by_id("trail").innerHTML = "";
  by_id("pins").innerHTML = "";
  highlight(null);
}

/** Measure the space the panel covers */
function update_panel_space(is_open = by_id("atlas").classList.contains("open")) {
  panel_right = is_open && !is_phone() ? 400 : 0;

  // Space below the map on a phone
  panel_bottom =
    is_open && is_phone()
      ? Math.max(
          0,
          Math.max(
            by_id("atlas").clientHeight *
              (/^#story/.test(location.hash)
                ? 0.55
                : /^#(comic|pair)/.test(location.hash)
                  ? 0.48
                  : 0.36),
            236,
          ) - by_id("atlas").querySelector(".tools").offsetHeight,
        )
      : 0;
}

/** Open or close the panel */
function open_panel(is_open) {
  const panel = by_id("panel");
  const was_open = by_id("atlas").classList.contains("open");

  // Remember the camera before the panel opens
  if (is_open && !was_open && map_width) {
    saved_view = [
      ((map_width - panel_right) / 2 - offset_x) / scale,
      (top_space() + view_height() / 2 - offset_y) / scale,
      scale,
    ];
  }
  panel.classList.remove("full");
  by_id("atlas").classList.toggle("open", is_open);
  update_panel_space(is_open);
  resize_map();

  // Return to the camera from before
  if (!is_open && was_open && saved_view) {
    const view = saved_view;
    saved_view = null;
    fly_to(...view);
  }
}

// Switch the panel between its two heights
by_id("panel").addEventListener("click", (event) => {
  if (event.target.id === "mo") {
    event.target.textContent = by_id("panel").classList.toggle("full") ? "Less" : "More";
  }
});

/**
 * Set up the Back and Next and Play buttons of a journey
 *
 * Inputs
 *     n_steps   number of steps
 *     current   function that returns the current step
 *     step_to   function that moves to a step
 *     wait      function that returns the pause after a step in milliseconds
 */
function set_up_player(n_steps, current, step_to, wait) {
  const label = (text) => {
    if (by_id("all")) {
      by_id("all").textContent = text;
    }
  };
  const next = () => (current() + 1 >= n_steps ? 0 : current() + 1);
  by_id("pv").onclick = () => {
    current_run++;
    label("Play");
    step_to(Math.max(0, current() - 1), current_run, true);
  };
  by_id("nx").onclick = () => {
    current_run++;
    label("Play");
    step_to(next());
  };
  by_id("all").onclick = async () => {
    if (by_id("all").textContent === "Pause") {
      current_run++;
      label("Play");
      return;
    }
    const this_run = ++current_run;
    label("Pause");
    for (let i = next(); i < n_steps; i++) {
      await step_to(i, this_run);
      if (current_run !== this_run) {
        return;
      }
      await new Promise((done) => setTimeout(done, wait(i)));
      if (current_run !== this_run) {
        return;
      }
    }
    label("Play");
  };
}

/**
 * Show a character or a comic in the panel and on the map
 *
 * Inputs
 *     person   a character or the result of comic_journey
 */
function show_person(person) {
  pair = null;
  const comic = person.comic;
  held_cover = null;
  current_run++;
  traveler = person;
  stop = person.last_stop ?? -1;

  // Clear the old selection
  by_id("trail").innerHTML = "";
  clear_selection();
  by_id("panel").classList.remove("going");
  const panel = by_id("panel");

  // Collect the versions and the comics
  const versions = Object.entries(person.roles).map(([id, role]) => [
    find_domain(id),
    role,
  ]);
  const comics = comics_of(person);
  panel.style.setProperty("--c", "var(--y)");

  // Write the panel
  panel.innerHTML =
    `<div class="top ${comic ? "" : "p"}">` +
    `<h2>${person.name}</h2>` +
    `<button id="mo">More</button>` +
    `<button id="x" aria-label="Close">×</button>` +
    (comic
      ? `<p>${comic.pitch}</p>`
      : `<svg class="big" viewBox="-13 -13 26 26" aria-hidden="true">` +
        `<path class="e" d="${EMBLEMS[emblem_of(person)]}"/>` +
        `</svg>${person.other_names.length ? `<p>Other names: ${person.other_names.join(", ")}</p>` : ""}`) +
    `</div>
` +
    (person.journey
      ? `<section class="ride">` +
        `<h3 class="talk">${comic ? "Follow the story" : "Follow the journey"}</h3>` +
        `<p class="cur" id="cur" aria-live="polite">` +
        `</p>` +
        `<div class="act">` +
        `<button id="pv" class="sq">Back</button>` +
        `<button id="nx">` +
        `</button>` +
        `<button id="all">Play</button>` +
        `</div>` +
        `</section>`
      : "") +
    `
` +
    (comic
      ? `<section>` +
        `<h3>Where it happens</h3>` +
        `<ul class="who">` +
        `<li>` +
        `<button class="kin" data-s="${comic.domain.slug}">${comic.domain.name}</button>. ${comic.domain.about}</li>` +
        `</ul>` +
        `</section>` +
        `<section>` +
        `<h3>Who is in it</h3>` +
        `<ul class="who em">` +
        (cast_of(comic)
          .map(
            (member) =>
              `<li>` +
              emblem_svg(emblem_for_role(member, member.roles[comic.domain.id])) +
              `<span>` +
              `<button class="kin" data-s="${member.slug}">${member.name}</button>: ${member.roles[comic.domain.id]}</span>` +
              `</li>`,
          )
          .join("") ||
          comic.domain.residents
            .map(
              ([name, role]) =>
                `<li style="display:block">${link_names(name, comic.domain.id)}: ${role}</li>`,
            )
            .join("")) +
        `</ul>` +
        `</section>`
      : versions.length
        ? `<section>` +
          `<h3>${versions.length > 1 ? "Versions of this character" : "Where to find them"}</h3>` +
          `<ul class="who em">` +
          versions
            .map(
              ([domain, role]) =>
                `<li>` +
                emblem_svg(emblem_for_role(person, role)) +
                `<span>` +
                `<button class="kin" data-s="${domain.slug}">${domain.name}</button>: ${role}</span>` +
                `</li>`,
            )
            .join("") +
          `</ul>` +
          `</section>`
        : "") +
    `
` +
    (person.journey
      ? '<section id="past" hidden><h3>Stops so far</h3><ol class="stops" id="stops"></ol></section>'
      : "") +
    `
` +
    (comic
      ? `<section>` +
        `<h3>The comics</h3>${small_shelf([[comic.title, comic.issues]])}<p class="links">${store_link(comic.title)}` +
        (comic_video(comic.title) ? "<br>" + comic_video(comic.title) : "") +
        `</p>` +
        `<p class="src">This story is put together from online recaps, so some details may be off. Check the comic to be sure.</p>` +
        `</section>`
      : comics.length
        ? `<section>` +
          `<h3>Comics with ${person.name}</h3>${small_shelf(comics)}<p class="links">` +
          video_search_link(
            person.name + " Secret Wars 2015 Battleworld",
            "Find videos about " + person.name,
          ) +
          `</p>` +
          `</section>`
        : "") +
    `
` +
    (back_link
      ? `<div class="move"><button data-s="${back_link[0]}" class="kin">Back to ${back_link[1]}</button></div>`
      : "");
  if (comic) {
    panel.style.setProperty("--c", color_var(comic.domain.color));
  }
  panel.scrollTop = 0;
  mark_read_covers();
  open_panel(true);
  by_id("x").onclick = () => go_to("map");

  // Domains of the versions that have land on the map
  const places = versions.map((version) => version[0]).filter((domain) => domain.shape);

  // Show the place of a comic that has no journey
  if (comic && !person.journey) {
    const domain = comic.domain;
    if (domain.shape) {
      highlight([domain.id]);
      show_ring(cast_of(comic), domain);
      fly_to(domain.shape.x, domain.shape.y, is_phone() ? 0.75 : 1.1);
    } else {
      highlight(null);
      by_id("pins").innerHTML = "";
      fly_to(...MAP_CENTER, 0);
    }

    // Return to the stop where the reader left
  } else if (person.journey && stop >= 0 && !auto_play) {
    go_to_stop(stop, current_run, true);

    // Show every version at once
  } else if (places.length) {
    highlight(places.map((domain) => domain.id));
    by_id("pins").innerHTML = places
      .map((domain, i) =>
        pin_svg(
          person,
          domain,
          i,
          comic ? emblem_of(person) : emblem_for_role(person, person.roles[domain.id]),
        ),
      )
      .join("");
    place_pins();
    frame_domains(places);

    // Point at the moon when the journey starts there
  } else if (person.journey && !find_domain(String(person.journey[0][0])).shape) {
    highlight(null);
    by_id("pins").innerHTML = "";
    by_id("moon").classList.add("on");
    fly_to(...MAP_CENTER, 0);

    // Show the first stop
  } else if (person.journey) {
    const domain = find_domain(String(person.journey[0][0]));
    highlight([domain.id]);
    by_id("pins").innerHTML = pin_svg(person, domain, 0, emblem_of(person), "go");
    place_pins();
    frame_domains([domain]);
  } else {
    highlight(null);
    by_id("pins").innerHTML = "";
  }
  if (person.journey && auto_play) {
    person.last_stop = stop = -1;
  }

  // Set up the journey buttons
  if (person.journey) {
    write_steps();
    set_up_player(
      person.journey.length,
      () => stop,
      go_to_stop,
      (i) => Math.max(1700, person.journey[i][2].length * 52),
    );

    // Start the journey by itself
    if (auto_play) {
      const this_run = current_run;
      setTimeout(() => {
        if (current_run === this_run && by_id("all")) {
          by_id("all").click();
        }
      }, 700);
    }
  }
  auto_play = false;

  // Offer a second character to follow
  if (!person.comic && PAIR_PEOPLE.includes(person)) {
    by_id("panel")
      .querySelector(".ride")
      .insertAdjacentHTML("afterend", `<section>${partner_buttons(person)}</section>`);
  }
}

/** Place the characters of a comic around its domain */
function show_ring(members, domain) {
  const shown = members.slice(0, 8);
  by_id("pins").innerHTML = shown
    .map((person, i) => {
      // Angle and distance from the center
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / shown.length;
      const radius = shown.length > 4 ? 96 : 78;
      return (
        `<g class="chip man" data-s="${person.slug}" data-x="${domain.shape.x}" data-y="${domain.shape.y}" data-u="${shown.length < 2 ? 0 : (Math.cos(angle) * radius * 1.15).toFixed(0)}" data-v="${shown.length < 2 ? -58 : (Math.sin(angle) * radius - 6).toFixed(0)}">` +
        `<circle r="17"/>` +
        `<path class="e" transform="scale(.86)" d="${EMBLEMS[emblem_for_role(person, person.roles[domain.id])]}"/>` +
        `<text class="nm" y="32">${SHORT_NAMES[person.name] || person.name}</text>` +
        `</g>`
      );
    })
    .join("");
  document.querySelectorAll(".man").forEach(place_marker);
}

// --------------------------------------------------------------------------
// Stops
// --------------------------------------------------------------------------

/** Write the current stop and the earlier ones */
function write_steps() {
  const person = traveler;

  // Describe the current stop
  by_id("past").hidden = stop < 1;
  const current = person.journey[stop];
  const domain = current && find_domain(String(current[0]));
  by_id("cur").innerHTML = current
    ? `${stop + 1} of ${person.journey.length}. <button class="kin" data-s="${domain.slug}">${domain.name}</button>, ${person.comic ? current[1].slice(current[1].lastIndexOf("#")) : current[1]}.<br>${current[2]}.`
    : `<b>Spoiler warning.</b> ${person.lead_name ? "It follows " + person.lead_name : person.comic_title ? "This is the story of <i>" + person.comic_title + "</i>" : person.about || person.name}, in ${person.journey.length} ` +
      (new Set(person.journey.map((entry) => entry[0])).size > 1 ? "stops" : "scenes") +
      `.`;

  // Update the buttons
  by_id("panel").classList.toggle("going", stop >= 0);
  by_id("pv").disabled = stop < 1;
  by_id("nx").textContent =
    stop < 0 ? "Start" : stop + 1 < person.journey.length ? "Next" : "Start again";

  // List the earlier stops
  by_id("stops").innerHTML = person.journey
    .slice(0, stop + 1)
    .map(
      ([i, issue, text], j) =>
        `<li${j === stop ? ' class="now"' : ""}>` +
        `<i>${j + 1}</i>` +
        `<span>` +
        `<button class="kin" data-s="${find_domain(String(i)).slug}">${find_domain(String(i)).name}</button>: ${issue}<br>${text}</span>` +
        `</li>`,
    )
    .reverse()
    .join("");
}

/**
 * Move to a stop of the journey
 *
 * Inputs
 *     i          index of the stop
 *     this_run   number of the run
 *     jump       skip the animation
 * Outputs
 *     promise that resolves when the move ends
 */
function go_to_stop(i, this_run = current_run, jump = false) {
  return new Promise((done) => {
    const person = traveler;
    const places = person.journey.map((entry) => find_domain(String(entry[0])));
    person.last_stop = stop = i;

    // Update the panel
    if (by_id("nx")) {
      write_steps();
      if (!by_id("panel").classList.contains("full")) {
        by_id("panel").scrollTop = 0;
      }
    }
    if (!places[i].shape) {
      highlight(null);
      by_id("trail").innerHTML = "";
      by_id("pins").innerHTML = "";
      by_id("moon").classList.add("on");
      return setTimeout(done, 600);
    }

    // Highlight the domains visited so far
    highlight(places.slice(0, i + 1).map((domain) => domain.id));
    const leg_points = (j) => {
      const entry = pin_point(places[j]);
      const b = pin_point(places[j + 1]);
      const middle = bend(entry, b);
      return [entry, middle, b];
    };

    // Path of the earlier legs
    let earlier_path = "";
    for (let j = 0; j < (jump ? i : i - 1); j++) {
      const [entry, middle, b] = leg_points(j);
      earlier_path += `M${entry}Q${middle} ${b}`;
    }
    const draw_path = (path) =>
      (by_id("trail").innerHTML = path
        ? `<path class="u" d="${path}"/><path d="${path}"/>`
        : "");

    // Number the stops at each place
    const stops_at = new Map();
    places
      .slice(0, i + 1)
      .forEach((domain, j) =>
        stops_at.set(domain, [...(stops_at.get(domain) || []), j + 1]),
      );

    // Draw the stamps and the pin
    by_id("pins").innerHTML =
      [...stops_at]
        .filter(([domain]) => domain !== places[i])
        .map(([domain, numbers]) => {
          const [x, y] = pin_point(domain);
          return (
            `<g class="chip stamp${domain === places[i] && i && !jump ? " cs" : ""}" data-x="${x}" data-y="${y}" data-u="0" data-v="0" data-s="${domain.slug}">` +
            `<circle r="15"/>` +
            `<text y="5">${numbers[numbers.length - 1]}</text>` +
            `</g>`
          );
        })
        .join("") +
      (([x, y]) =>
        `<g class="chip tag stamp${i && !jump ? " cs" : ""}" data-x="${x}" data-y="${y}" data-u="0" data-v="30" data-s="${places[i].slug}">` +
        `<text>${places[i].name}</text>` +
        `</g>`)(pin_point(places[i])) +
      pin_svg(
        person,
        places[i],
        0,
        person.journey[i][3] || emblem_of(person),
        i ? "go still" : "go",
      );
    document.querySelectorAll(".stamp").forEach(place_marker);
    by_id("a" + places[i].id).classList.add("live");
    by_id("t" + places[i].id).classList.add("live");
    const pin = by_id("pins").lastElementChild;
    place_pin(pin);

    // Skip the animation
    if (jump) {
      draw_path(earlier_path);
      frame_domains(i ? [places[i - 1], places[i]] : [places[0]]);
      return done();
    }

    // Show the first stop
    if (!i) {
      draw_path("");
      frame_domains([places[0]]);
      return setTimeout(done, 600);
    }

    // Points and timing of the new leg
    frame_domains([places[i - 1], places[i]]);
    const [entry, middle, b] = leg_points(i - 1);
    const duration = calm.matches ? 0 : places[i] === places[i - 1] ? 300 : TRIP_MS;
    const start_time = performance.now() + (calm.matches || duration < TRIP_MS ? 0 : 600);
    const point_at = (eased, axis) =>
      (1 - eased) ** 2 * entry[axis] +
      2 * eased * (1 - eased) * middle[axis] +
      eased * eased * b[axis];

    // Move the pin along the leg
    const move_pin = (now) => {
      if (current_run !== this_run || traveler !== person) {
        return done();
      }
      const share = duration
        ? Math.min(1, Math.max(0, (now - start_time) / duration))
        : 1;
      const eased = share * share * (3 - 2 * share);
      let path = earlier_path + `M${entry}`;
      for (let k = 1; k <= 24; k++) {
        const v = (eased * k) / 24;
        path += `L${point_at(v, 0).toFixed(1)} ${point_at(v, 1).toFixed(1)}`;
      }
      draw_path(path);
      pin.dataset.x = point_at(eased, 0);
      pin.dataset.y = point_at(eased, 1) - Math.sin(Math.PI * eased) * 18;
      place_pin(pin);
      if (share < 1) {
        requestAnimationFrame(move_pin);
      } else {
        // Reveal the stamps
        document
          .querySelectorAll(".cs")
          .forEach((element) => element.classList.remove("cs"));

        // Show the whole journey after the last stop
        if (i === places.length - 1) {
          setTimeout(() => {
            if (current_run === this_run && traveler === person) {
              frame_domains([...new Set(places)]);
            }
          }, 700);
        }
        done();
      }
    };
    move_pin(start_time);
  });
}

// Follow a character or jump to a scene from the panel
by_id("panel").addEventListener("click", (event) => {
  const follow_button = event.target.closest("[data-go]");
  if (follow_button) {
    follow(follow_button.dataset.go);
    return;
  }
  if (event.target.closest(".kin,.bio")) {
    return;
  }
  const scene = event.target.closest(".scene");
  if (scene) {
    show_scene([...document.querySelectorAll(".scene")].indexOf(scene));
  }
});

// Open the domain or character behind a name
by_id("panel").addEventListener("click", (event) => {
  const button = event.target.closest(".kin");
  if (button && button.dataset.s) {
    go_to(button.dataset.s);
  }
});
