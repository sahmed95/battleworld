/* pair.js: follow two characters at once */

// Pair of characters on screen
let pair = null;

// Characters who can be paired
const PAIR_PEOPLE = CAST.map((member) => member.person);

/** Return the short form of a name */
function short_name(person) {
  return SHORT_NAMES[person.name] || person.name;
}

/** List the stops of a main character with the issue of each */
function stops_of(person) {
  return person.journey.map((entry) => ({
    issue: entry[1].startsWith(MAIN_SERIES) ? +entry[1].match(/#(\d+)/)[1] : 5,
    domain: find_domain(String(entry[0])),
    text: entry[2],
    emblem: entry[3] || emblem_of(person),
  }));
}

/** Count the issues where two characters are in the same place */
function n_shared_stops(first, second) {
  const keys = new Set(stops_of(first).map((stop) => stop.issue + "/" + stop.domain.id));
  return new Set(
    stops_of(second)
      .map((stop) => stop.issue + "/" + stop.domain.id)
      .filter((key) => keys.has(key)),
  ).size;
}

/** Address of the page for two characters */
function pair_slug(first, second) {
  return "pair-" + first.slug.slice(4) + "--" + second.slug.slice(4);
}

/** Path of each character up to step i */
function pair_paths(i) {
  return ["first", "second"].map((side) => {
    const stops = pair.steps.slice(0, i + 1).flatMap((step) => step[side]);
    const stops_before = pair.steps.slice(0, i).flatMap((step) => step[side]);

    // Domains in order without repeats
    const places_of = (list) =>
      list.map((stop) => stop.domain).filter((domain, j, list) => domain !== list[j - 1]);
    return {
      domains: places_of(stops),
      n_before: places_of(stops_before).length,
      emblem: stops.at(-1)?.emblem,
    };
  });
}

/**
 * Show two characters at once
 *
 * Inputs
 *     page   address of the pair
 */
function show_pair(page) {
  // Read the two characters from the address
  const [first, second] = page
    .slice(5)
    .split("--")
    .map((slug) => PEOPLE.find((person) => person.slug === "who-" + slug));
  if (
    !first ||
    !second ||
    first === second ||
    !PAIR_PEOPLE.includes(first) ||
    !PAIR_PEOPLE.includes(second)
  ) {
    return go_to("map");
  }
  clear_map();
  clear_selection();

  // Collect the issues that involve either character
  const first_stops = stops_of(first);
  const second_stops = stops_of(second);
  const steps = [...new Set([...first_stops, ...second_stops].map((stop) => stop.issue))]
    .sort((a, b) => a - b)
    .map((issue) => ({
      issue,
      first: first_stops.filter((stop) => stop.issue === issue),
      second: second_stops.filter((stop) => stop.issue === issue),
    }));
  pair = {
    first,
    second,
    steps,
    index: -1,
  };

  // Write the panel
  const panel = by_id("panel");
  panel.style.setProperty("--c", "var(--y)");
  panel.innerHTML =
    `<div class="top">` +
    `<h2>${short_name(first)} and ${short_name(second)}</h2>` +
    `<button id="mo">More</button>` +
    `<button id="x" aria-label="Close">×</button>` +
    `</div>` +
    `<section class="ride">` +
    `<p class="cur" id="cur" aria-live="polite">` +
    `</p>` +
    `<div class="act">` +
    `<button id="pv" class="sq">Back</button>` +
    `<button id="nx">` +
    `</button>` +
    `<button id="all">Play</button>` +
    `</div>` +
    `</section>` +
    `<section>` +
    `<h3>Change them</h3>` +
    `<p class="two">` +
    `<button class="kin" data-s="${first.slug}">${first.name} - alone</button>` +
    `<button class="kin" data-s="${second.slug}">${second.name} - alone</button>` +
    `</p>${partner_buttons(first, second)}</section>`;
  panel.scrollTop = 0;
  open_panel(true);
  by_id("x").onclick = () => go_to("map");

  // Set up the journey buttons
  set_up_player(
    steps.length,
    () => pair.index,
    go_to_pair_step,
    () => Math.max(2200, by_id("cur").textContent.length * 45),
  );

  // Show where both start
  write_pair_step();
  const starts = [first_stops[0].domain, second_stops[0].domain];
  highlight(starts.map((domain) => domain.id));
  by_id("pins").innerHTML = pair_pins(starts, [
    first_stops[0].emblem,
    second_stops[0].emblem,
  ]);
  place_pins();
  frame_domains([...new Set(starts)]);
}

/**
 * Buttons for the characters who share the most places
 *
 * Inputs
 *     person    the first character
 *     partner   a character to leave out
 */
function partner_buttons(person, partner) {
  return (
    `<h4 class="withh">Follow ${short_name(person)} together with</h4>` +
    `<div class="crew with">` +
    PAIR_PEOPLE.filter((other) => other !== person && other !== partner)
      .map((other) => [other, n_shared_stops(person, other)])
      .sort((first, second) => second[1] - first[1])
      .slice(0, 8)
      .map(
        ([other, n_shared]) =>
          `<button data-go="${pair_slug(person, other)}">` +
          `${emblem_svg(emblem_of(other))}${short_name(other)}</button>`,
      )
      .join("") +
    `</div>`
  );
}

/** Draw both pins (side by side when they share a place) */
function pair_pins(domains, emblems) {
  const same_place = domains[0] === domains[1];
  return [0, 1]
    .map((j) => {
      const person = j ? pair.second : pair.first;
      const domain = domains[j];
      return pin_svg(person, domain, 0, emblems[j], j ? "go" : "").replace(
        /data-x="([-\d.]+)"/,
        (match, x) =>
          `data-x="${+x + (same_place ? (j ? 23 : -23) / Math.max(0.3, camera_target[2]) : 0)}"`,
      );
    })
    .join("");
}

/** Write what both characters do in the current issue */
function write_pair_step() {
  const index = pair.index;
  const step = pair.steps[index];
  const stops_html = (person, stops) =>
    stops
      .map(
        (entry) =>
          `<p>` +
          `<b>${short_name(person)}</b>, <button class="kin" data-s="${entry.domain.slug}">${entry.domain.name}</button>: ${entry.text}.</p>`,
      )
      .join("");

  // Say when both are in the same place
  let meeting = "";
  if (step) {
    const shared = step.first
      .map((entry) => entry.domain)
      .filter((domain) => step.second.some((other) => other.domain === domain));
    if (shared.length) {
      const phrase = place_phrase(shared.at(-1).name);
      meeting = `<p class="both">Both are ${phrase[0].toLowerCase() + phrase.slice(1)} in this issue.</p>`;
    }
  }

  // Write the current step
  by_id("cur").innerHTML = step
    ? `${index + 1} of ${pair.steps.length}. Secret Wars #${step.issue}.${meeting}${stops_html(pair.first, step.first)}${stops_html(pair.second, step.second)}`
    : `<b>Spoiler warning.</b> ${short_name(pair.first)} is the white pin and ${short_name(pair.second)} is the yellow one. You go through the issues in order, in ${pair.steps.length} steps.`;
  by_id("panel").classList.toggle("going", index >= 0);
  by_id("pv").disabled = index < 1;
  by_id("nx").textContent =
    index < 0 ? "Start" : index + 1 < pair.steps.length ? "Next" : "Start again";
}

/**
 * Move both characters to a step
 *
 * Inputs
 *     index      index of the step
 *     this_run   number of the run
 *     jump       skip the animation
 * Outputs
 *     promise that resolves when the move ends
 */
function go_to_pair_step(index, this_run = current_run, jump = false) {
  return new Promise((done) => {
    const this_pair = pair;
    this_pair.index = index;
    write_pair_step();
    if (!by_id("panel").classList.contains("full")) {
      by_id("panel").scrollTop = 0;
    }

    // Path of each character
    const paths = pair_paths(index);
    const duration = calm.matches || jump ? 0 : PAIR_TRIP_MS;
    highlight([
      ...new Set(paths.flatMap((path) => path.domains.map((domain) => domain.id))),
    ]);

    // Places to show
    const last_places = paths.map((path) => path.domains.at(-1));
    const first_places = paths.map(
      (path) => path.domains[Math.max(0, path.n_before - 1)] || path.domains[0],
    );
    frame_domains([...new Set([...last_places, ...first_places].filter(Boolean))]);

    // Draw the pins
    by_id("pins").innerHTML = pair_pins(
      last_places.map((domain, j) => domain || last_places[1 - j]),
      paths.map((path) => path.emblem || "team"),
    ).replace(/class="pin /g, 'class="pin still ');
    const pins = [...document.querySelectorAll("#pins .pin")];
    paths.forEach((path, j) => {
      if (!path.domains.length) {
        pins[j].style.display = "none";
      }
    });
    pins.forEach(place_pin);
    const pin_points = pins.map((pin) => [+pin.dataset.x, +pin.dataset.y]);

    // Draw both paths up to a share e of the new part
    const draw_paths = (share_new) => {
      let markup = "";
      paths.forEach((path, j) => {
        let line = "";
        const n_legs = path.domains.length - 1;
        const n_old = Math.max(0, path.n_before - 1);
        const n_new = n_legs - n_old;

        // Legs before o are complete
        for (let k = 0; k < n_legs; k++) {
          const from = pin_point(path.domains[k]);
          const to = pin_point(path.domains[k + 1]);
          const middle = bend(from, to);
          const share =
            k < n_old ? 1 : Math.min(1, Math.max(0, share_new * n_new - (k - n_old)));
          if (share <= 0) {
            break;
          }

          // Trace the leg with 20 points
          let segment = `M${from}`;
          for (let step = 1; step <= 20; step++) {
            const v = (share * step) / 20;
            segment += `L${[0, 1].map((axis) => ((1 - v) ** 2 * from[axis] + 2 * v * (1 - v) * middle[axis] + v * v * to[axis]).toFixed(1))}`;
            if (step === 20 && k >= n_old && share_new < 1) {
              const last_point = segment.slice(segment.lastIndexOf("L") + 1).split(",");
              pins[j].dataset.x = last_point[0];
              pins[j].dataset.y = last_point[1] - 10;
            }
          }
          line += segment;
        }
        if (line) {
          markup += `<path class="u" d="${line}"/><path d="${line}"${j ? ' style="stroke:var(--y)"' : ""}/>`;
        }
      });
      by_id("trail").innerHTML = markup;

      // Put the pins at their final places
      if (share_new >= 1) {
        pins.forEach((pin, j) => {
          pin.dataset.x = pin_points[j][0];
          pin.dataset.y = pin_points[j][1];
        });
      }
      pins.forEach(place_pin);
    };
    if (!duration) {
      draw_paths(1);
      return setTimeout(done, jump ? 0 : 300);
    }

    // Play the step
    const start_time = performance.now() + 300;
    const play_step = (now) => {
      if (current_run !== this_run || pair !== this_pair) {
        return done();
      }
      const share = Math.min(1, Math.max(0, (now - start_time) / duration));
      draw_paths(share * share * (3 - 2 * share));
      if (share < 1) {
        requestAnimationFrame(play_step);
      } else {
        done();
      }
    };
    play_step(performance.now());
  });
}

// Open a pair from the panel
by_id("panel").addEventListener(
  "click",
  (event) => {
    const button = event.target.closest(".with [data-go]");
    if (button) {
      event.stopImmediatePropagation();
      go_to(button.dataset.go);
    }
  },
  true,
);
