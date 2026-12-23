/* story.js: play the main series on the map */

// --------------------------------------------------------------------------
// Who is where
// --------------------------------------------------------------------------

// Main characters with their stops as [issue and domain and text]
const CAST = PEOPLE.filter((person) =>
  person.journey?.some((entry) => entry[1].startsWith(MAIN_SERIES)),
).map((person) => ({
  person,
  stops: person.journey.map((entry) => [
    entry[0] === 20 ? 5 : +(entry[1].match(/#(\d+)/) || [])[1],
    entry[0],
    entry[2],
  ]),
}));

// Franklin is in Doomstadt from #2
CAST.find((member) => member.person.name === "Franklin Richards").stops.unshift([
  2,
  19,
  "",
]);

/** Return the id of the domain where a main character is in an issue (0 when off the map) */
function place_in_issue(member, issue) {
  if (
    issue > (LAST_ISSUES[member.person.name] || 9) ||
    AWAY_ISSUES[member.person.name]?.includes(issue)
  ) {
    return 0;
  }
  const stops = member.stops.filter((stop) => stop[0] <= issue);
  return stops.length ? stops[stops.length - 1][1] : 0;
}

// Use the full journey or the comic of each character
for (const person of PEOPLE) {
  if (JOURNEYS[person.name]) {
    person.journey = JOURNEYS[person.name];
  } else if (COMIC_STORIES[COMIC_OF_PERSON[person.name]]) {
    person.journey = COMIC_STORIES[COMIC_OF_PERSON[person.name]][1];
    person.comic_title = COMIC_OF_PERSON[person.name];
  }
}

// Issue of the story on screen
let current_issue = 0;

/** Group the main characters by domain in an issue */
function group_by_place(issue) {
  const places = new Map();
  for (const member of CAST) {
    const place = place_in_issue(member, issue);
    if (place) {
      places.set(place, [...(places.get(place) || []), member]);
    }
  }
  return places;
}

/**
 * Place a label for each group without overlaps
 *
 * Inputs
 *     places   map from domain id to characters
 *     camera   center and scale
 * Outputs
 *     position of each character and the list of groups
 */
function place_groups(places, camera) {
  // Describe the group at each place
  const groups = [...places].map(([place, members]) => {
    const domain = find_domain(String(place));
    const [x, y] = pin_point(domain);
    return {
      id: place,
      domain,
      members,
      x,
      y,
      label:
        members.length < (is_phone() ? 3 : 4)
          ? members
              .map((member) => SHORT_NAMES[member.person.name] || member.person.name)
              .join(", ")
          : members.length + " people",
      width: 0,
      height: 42,
      label_x: (x - camera[0]) * camera[2] + (map_width - panel_right) / 2,
      label_y: (y - camera[1]) * camera[2] + top_space() + view_height() / 2,
    };
  });

  // Measure the label of each group
  for (const group of groups) {
    group.start_x = group.label_x;
    group.start_y = group.label_y;
    group.label_width =
      Math.max(group.domain.name.length * 8.6, group.label.length * 8) + 18;
    group.width = is_phone() ? 36 : group.label_width;
    if (is_phone()) {
      group.height = 36;
    }
  }

  // Push overlapping labels apart
  for (let pass = 0; pass < 160; pass++) {
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const first = groups[i];
        const second = groups[j];
        const overlap_x =
          (first.width + second.width) / 2 +
          12 -
          Math.abs(first.label_x - second.label_x);
        const overlap_y =
          (first.height + second.height) / 2 +
          10 -
          Math.abs(first.label_y - second.label_y);
        if (overlap_x > 0 && overlap_y > 0) {
          if (overlap_x < overlap_y) {
            const move = ((first.label_x < second.label_x ? -1 : 1) * overlap_x) / 2;
            first.label_x += move;
            second.label_x -= move;
          } else {
            const move = ((first.label_y < second.label_y ? -1 : 1) * overlap_y) / 2;
            first.label_y += move;
            second.label_y -= move;
          }
        }
      }
    }

    // Keep the labels inside the map
    for (const group of groups) {
      group.label_x = Math.max(
        group.width / 2 + 6,
        Math.min(map_width - panel_right - group.width / 2 - 6, group.label_x),
      );
      group.label_y = Math.max(
        top_space() + group.height / 2 + 8,
        Math.min(top_space() + view_height() - group.height / 2 - 6, group.label_y),
      );
    }
  }

  // Position of each character
  const positions = new Map();
  for (const group of groups) {
    group.shift_x = group.label_x - group.start_x;
    group.shift_y = group.label_y - group.start_y;
    group.members.forEach((member) =>
      positions.set(member, [group.x, group.y, group.shift_x, group.shift_y, group.id]),
    );
  }
  return [positions, groups];
}

/** Draw the marker of a character on a trip */
function traveler_svg(member) {
  return (
    `<g class="chip man" data-s="${member.person.slug}" data-c="${member.person.name}">` +
    `<circle r="17"/>` +
    `<path class="e" transform="scale(.86)" d="${EMBLEMS[emblem_of(member.person)]}"/>` +
    `<text class="nm" y="32">${SHORT_NAMES[member.person.name] || member.person.name}</text>` +
    `</g>`
  );
}

// Positions of the characters on screen
let shown_positions = new Map();

/** Move a marker to a position given as map point and pixel offset */
function move_marker(marker, position) {
  marker.dataset.x = position[0];
  marker.dataset.y = position[1];
  marker.dataset.u = position[2];
  marker.dataset.v = position[3];
  place_marker(marker);
}

/** Place a marker at the current scale */
function place_marker(marker) {
  return marker.setAttribute(
    "transform",
    `translate(${+marker.dataset.x + marker.dataset.u / scale} ${+marker.dataset.y + marker.dataset.v / scale}) scale(${1 / scale})`,
  );
}

// --------------------------------------------------------------------------
// Story panel
// --------------------------------------------------------------------------

/** Open the story at the saved issue */
function show_story() {
  clear_map();
  clear_selection();

  // Write the panel
  const panel = by_id("panel");
  panel.style.setProperty("--c", "var(--r)");
  panel.innerHTML =
    `<div class="top">` +
    `<h2 id="sh">` +
    `</h2>` +
    `<button id="mo">More</button>` +
    `<button id="x" aria-label="Close">×</button>` +
    `</div>
<section>` +
    `<div class="iss">` +
    `<button id="ib" aria-label="Previous issue">Back</button>` +
    `<input id="ir" type="range" min="1" max="10" step="1" aria-label="Issue">` +
    `<button id="in">Next</button>` +
    `</div>` +
    `<p id="sn" style="margin-bottom:8px">` +
    `<b>Spoiler warning.</b> This tells you what happens in each issue.</p>` +
    `<div id="sp" aria-live="polite">` +
    `</div>` +
    `<div class="c" id="rd">` +
    `</div>` +
    `<p id="sv" style="margin-top:8px">` +
    `</p>` +
    `<details id="sl">` +
    `<summary>The survivors</summary>` +
    `<div id="sr">` +
    `</div>` +
    `</details>` +
    `</section>
<section class="where" id="sw">` +
    `</section>`;
  panel.scrollTop = 0;
  open_panel(true);

  // Set up the issue buttons
  by_id("x").onclick = () => {
    go_to("map");
    update_totals();
  };
  by_id("ib").onclick = () => go_to("story-" + (current_issue - 1));
  by_id("in").onclick = () => go_to("story-" + (current_issue + 1));
  by_id("ir").oninput = (event) => {
    history.replaceState(null, "", "#story-" + event.target.value);
    show_issue(+event.target.value);
  };

  // Start from the saved issue
  let issue = current_issue;
  try {
    issue = issue || +localStorage.getItem(ISSUE_KEY);
  } catch {}
  current_issue = 0;
  show_issue(Math.max(1, issue));
}

/** Put the right word before a domain name */
function place_phrase(name) {
  return name === "The Shield"
    ? "At the Shield"
    : /^Isle/.test(name)
      ? "On the " + name
      : /^The /.test(name)
        ? "In the " + name.slice(4)
        : /^Kingdom/.test(name)
          ? "In the " + name
          : "In " + name;
}

/** Say where a main character is in an issue or when the character died */
function fate_of(name, issue) {
  // Fate from the list of deaths
  const death = DEATHS[name];
  if (death && death <= issue) {
    return "Died in #" + death;
  }
  if (issue < 2 || issue > 9) {
    return "";
  }

  // Place in this issue
  const member = CAST.find((member) => member.person.name === name);
  const place = member && place_in_issue(member, issue);
  return place
    ? place_phrase(find_domain(String(place)).name)
    : member
      ? "Not on the map in this issue"
      : "";
}

// Show a short biography under a name in the story
by_id("panel").addEventListener(
  "click",
  (event) => {
    const button = event.target.closest("#sp .kin");
    if (
      !button ||
      button.closest(".bio") ||
      button.dataset.go ||
      !BIOGRAPHIES[button.textContent]
    ) {
      return;
    }
    event.stopImmediatePropagation();
    const name = button.textContent;

    // Close the open biography
    const open_biography = document.querySelector(".bio");
    const same =
      open_biography &&
      open_biography.dataset.n === name &&
      open_biography.previousElementSibling === button.closest("p");
    if (open_biography) {
      open_biography.remove();
    }
    if (same) {
      return;
    }

    // Write the new biography
    const fate = fate_of(name, current_issue);
    button
      .closest("p")
      .insertAdjacentHTML(
        "afterend",
        `<div class="bio" data-n="${name}">` +
          `<b>${name}</b>` +
          `<br>${BIOGRAPHIES[name]}${fate ? ` ${fate}.` : ""}<br>` +
          `<button class="kin" data-go="${button.dataset.s}">` +
          (PEOPLE.find((person) => person.name === name).journey
            ? `Follow ${SHORT_NAMES[name] || name}’s story`
            : "More about " + name) +
          `</button>` +
          `</div>`,
      );
  },
  true,
);

/**
 * List the people in the group that was tapped
 *
 * Inputs
 *     place   id of the domain
 */
function show_group(place) {
  const group = groups.find((other) => String(other.id) === place);
  if (!group || !by_id("sp")) {
    return;
  }
  document.querySelector(".crew")?.remove();

  // List the people in the group
  by_id("sp").insertAdjacentHTML(
    "beforebegin",
    `<div class="crew">` +
      `<h4>${place_phrase(group.domain.name)} now</h4>` +
      `<p>Pick someone to follow their story.</p>` +
      group.members
        .map(
          (member) =>
            `<button data-go="${member.person.slug}">` +
            `${emblem_svg(emblem_of(member.person))}${member.person.name}</button>`,
        )
        .join("") +
      `</div>`,
  );
  by_id("panel").scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

// Camera view of the whole issue
let issue_view = null;

// Scene being read
let current_scene = -1;

// Groups on the map in this issue
let groups = [];

/** Show one scene of the issue on the map */
function show_scene(i) {
  const scenes = [...document.querySelectorAll(".scene")];
  if (i === current_scene || !scenes[i] || current_issue < 2 || current_issue > 9) {
    return;
  }
  current_scene = i;

  // Mark the scene and hide the paths
  scenes.forEach((element, j) => element.classList.toggle("now", j === i));
  const place = +scenes[i].dataset.d;
  by_id("trail").style.display = place ? "none" : "";
  map_svg.classList.toggle("solo", !!place);

  // Show only the group of the scene
  document.querySelectorAll("#pins .chip").forEach((marker) => {
    const marker_place = marker.dataset.w;
    if (marker.classList.contains("man")) {
      marker.style.visibility = place ? "hidden" : "";
    } else if (!marker_place) {
      marker.style.visibility = place ? "hidden" : "";
    } else {
      const group = groups.find((other) => String(other.id) === marker_place);
      marker.style.visibility = !place || +marker_place === place ? "" : "hidden";
      if (group) {
        const text = STORY[current_issue][i][2];

        // Name the people of the group who are in the scene
        const names = group.members
          .filter((member) => text.includes("{" + member.person.name + "}"))
          .map((member) => SHORT_NAMES[member.person.name] || member.person.name);
        const label =
          !place || !names.length
            ? group.label
            : names.length > 3
              ? names.slice(0, 2).join(", ") + ` and ${names.length - 2} more`
              : names.join(", ");

        // Resize the label
        const width = Math.max(group.domain.name.length * 8.6, label.length * 8) + 18;
        const frame = marker.querySelector("rect");
        marker.querySelector(".b").textContent = label;
        frame.setAttribute("x", -width / 2);
        frame.setAttribute("width", width);
        marker.dataset.u = place ? 0 : group.shift_x;
        marker.dataset.v = place ? 0 : group.shift_y;
      }
      place_marker(marker);
    }
  });

  // Move the camera to the scene
  if (place) {
    const shape = find_domain(String(place)).shape;
    fly_to(shape.x, shape.y, is_phone() ? 0.7 : 0.95);
  } else {
    fly_to(...issue_view);
  }
}

// Follow the scene at the top of the panel on a phone
by_id("panel").addEventListener(
  "scroll",
  () => {
    const panel = by_id("panel");
    if (!by_id("sp") || !is_phone() || (panel.scrollTop < 4 && current_scene < 0)) {
      return;
    }
    const top_line = panel.getBoundingClientRect().top + 130;
    const list = [...document.querySelectorAll(".scene")];
    let i = 0;
    list.forEach((event, j) => {
      if (event.getBoundingClientRect().top < top_line) {
        i = j;
      }
    });
    show_scene(i);
  },
  {
    passive: true,
  },
);

/**
 * List the trips between two issues in the order the story tells them
 *
 * Inputs
 *     issue       new issue
 *     issue_old   issue shown before
 * Outputs
 *     trips with the start and the end and the travelers and the turn
 */
function trips_between(issue, issue_old) {
  const moves = [];
  if (issue < 2 || issue > 9 || !issue_old || issue === issue_old) {
    return [];
  }

  // Compare the two issues directly after a jump
  if (issue !== issue_old + 1) {
    for (const member of CAST) {
      const from = place_in_issue(member, issue_old);
      const to = place_in_issue(member, issue);
      if (from && to && from !== to) {
        moves.push({
          from,
          to,
          members: [member],
          position: 0,
          turn: 0,
        });
      }
    }
    return moves;
  }

  // Find where a scene names a character
  const scenes = STORY[issue];
  const names_of = (member) =>
    [member.person.name, SHORT_NAMES[member.person.name]].filter(Boolean);
  const first_mention = (member, text) => {
    const positions = names_of(member)
      .map((name) => text.search(new RegExp("\\b" + name + "\\b")))
      .filter((i) => i >= 0);
    return positions.length ? Math.min(...positions) : -1;
  };

  // Collect the moves of each character
  for (const member of CAST) {
    if (!place_in_issue(member, issue)) {
      continue;
    }
    const stops_before = member.stops.filter((entry) => entry[0] < issue);
    const places_now = member.stops
      .filter((entry) => entry[0] === issue)
      .map((entry) => entry[1]);
    let place =
      place_in_issue(member, issue_old) ||
      (!LOST_FROM_VIEW.includes(member.person.name) && stops_before.length
        ? stops_before[stops_before.length - 1][1]
        : 0);
    let order = 0;
    for (const place_new of places_now) {
      // Order a move by the scene that names the character
      if (place && place !== place_new) {
        let position = 1e6;
        let is_exact = 1;
        scenes.forEach(([scene_place, heading, text], i) => {
          const found = first_mention(member, text);
          if (found >= 0 && scene_place === place_new) {
            position = Math.min(position, i * 1e3 + found);
          }
        });
        if (position === 1e6) {
          is_exact = 0;
        }
        if (!is_exact) {
          scenes.forEach(([scene_place, heading, text], i) => {
            const found = first_mention(member, text);
            if (found >= 0) {
              position = Math.min(position, i * 1e3 + found);
            }
          });
        }
        moves.push({
          from: place,
          to: place_new,
          member,
          position,
          is_exact,
          order: order++,
        });
      }
      place = place_new;
    }
  }

  // Group the people who travel together
  const trips = [];
  const n_moved = new Map();
  while (moves.length) {
    const first = moves
      .filter((move) => move.order === (n_moved.get(move.member) || 0))
      .sort((first_move, second_move) => first_move.position - second_move.position)[0];
    const group = moves.filter(
      (move) =>
        move.from === first.from &&
        move.to === first.to &&
        !(
          move.is_exact &&
          first.is_exact &&
          ((move.position / 1e3) | 0) !== ((first.position / 1e3) | 0)
        ) &&
        move.order === (n_moved.get(move.member) || 0),
    );
    trips.push({
      from: first.from,
      to: first.to,
      members: group
        .sort((first_move, second_move) => first_move.position - second_move.position)
        .map((move) => move.member),
      turn: trips.length,
    });
    for (const move of group) {
      n_moved.set(move.member, move.order + 1);
      moves.splice(moves.indexOf(move), 1);
    }
  }
  return trips;
}

/**
 * Show an issue of the story
 *
 * Inputs
 *     issue   number from 1 to 10 where 10 is the ending
 */
function show_issue(issue) {
  document.querySelector(".crew")?.remove();
  held_cover = null;
  by_id("trail").style.display = "";
  map_svg.classList.remove("solo");
  issue = Math.max(1, Math.min(10, issue));

  // Stop the old animation and set the new issue
  const issue_old = current_issue;
  const this_run = ++current_run;
  const places = group_by_place(issue);
  current_issue = issue;
  by_id("sh").textContent = issue > 9 ? "The ending" : "Secret Wars #" + issue;

  // Write the scenes
  const name_link = (name) => {
    const person = PEOPLE.find((person) => person.name === name);
    return person
      ? `<button class="kin" data-s="${person.slug}">${name}</button>`
      : `<b>${name}</b>`;
  };
  by_id("sp").innerHTML = STORY[issue]
    .map(
      ([place, heading, text]) =>
        `<div class="scene" data-d="${place}">` +
        `<h4>${heading}` +
        (place
          ? ` <button data-at="${place}">${find_domain(String(place)).name}</button>`
          : "") +
        `</h4>` +
        `<p>${text.replace(/\{(.+?)\}/g, (match, name) => name_link(name))}</p>` +
        `</div>`,
    )
    .join("");

  // Write the list of survivors
  by_id("sr").innerHTML = RAFTS.map(
    ([heading, names]) =>
      `<h4>${heading}</h4>` +
      `<ul>` +
      names
        .map((name) => {
          const fate = fate_of(name, issue);
          const is_dead = fate.startsWith("Died");
          const text =
            name === "Miles Morales" && issue > 2 ? "" : RAFT_NOTES[name] || "";
          return `<li${is_dead ? ' class="gone"' : ""}>${name_link(name)}${text ? " - " + text : ""}${fate ? `<small>${fate}</small>` : ""}</li>`;
        })
        .join("") +
      `</ul>`,
  ).join("");
  by_id("sl").open = issue === 1;

  // Update the comics and the video and the buttons
  by_id("sn").hidden = !!issue_old || issue > 1;
  by_id("in").textContent = issue === 9 ? "The ending" : "Next";
  by_id("rd").hidden = issue > 9;
  by_id("rd").innerHTML =
    `<h3>Read it</h3>${small_shelf([["Secret Wars", "#" + issue], ...(SIDE_READING[issue] || [])])}` +
    (SIDE_READING[issue]
      ? '<p class="plain">The ones next to it add to the story here. You can skip them.</p>'
      : "");
  mark_read_covers();
  by_id("sv").innerHTML =
    issue < 4
      ? video_link("BcJIPKQ0iKU", "Video: issues #0 to #3")
      : issue === 7
        ? video_link("p4cA5-emxuU", "Video: issue #7")
        : issue > 9
          ? video_link("ZDN4Z7F-8Ng", "Video: the whole story")
          : "";

  // Save the issue
  try {
    localStorage.setItem(ISSUE_KEY, issue);
  } catch {}
  by_id("ir").value = issue;
  by_id("ib").disabled = issue === 1;
  by_id("in").disabled = issue === 10;
  by_id("panel").scrollTop = 0;

  // Write who is where
  const missing =
    issue < 10
      ? Object.keys(AWAY_ISSUES).filter(
          (name) =>
            AWAY_ISSUES[name].includes(issue) && issue <= (LAST_ISSUES[name] || 9),
        )
      : [];
  by_id("sw").innerHTML =
    (places.size ? "<h3>Who is where</h3>" : "") +
    [...places]
      .sort((first, second) => second[1].length - first[1].length)
      .map(
        ([place, members]) =>
          `<h4 id="w${place}">` +
          `<button class="kin" data-s="${find_domain(String(place)).slug}">${find_domain(String(place)).name}</button>` +
          `</h4>` +
          `<ul>` +
          members
            .map(
              (member) =>
                `<li>` +
                emblem_svg(emblem_of(member.person)) +
                `<button class="kin" data-go="${member.person.slug}">${member.person.name}</button>` +
                `</li>`,
            )
            .join("") +
          `</ul>`,
      )
      .join("") +
    (missing.length
      ? `<h4>Not on the map in this issue</h4>` +
        `<ul>${missing.map((name) => `<li style="display:block">${name_link(name)}</li>`).join("")}</ul>`
      : "");

  // Break the map apart before and after Battleworld
  map_svg.classList.remove("set");
  map_svg.classList.toggle("apart", issue === 1 || issue > 9);
  const domains = [...places.keys()].map((place) => find_domain(String(place)));
  if (issue > 9) {
    fly_to(...MAP_CENTER, 0);

    // Show the two rafts at the start
  } else if (issue === 1) {
    fly_to(...MAP_CENTER, 0);
    setTimeout(() => {
      if (current_run !== this_run) {
        return;
      }
      by_id("pins").innerHTML = (
        is_phone()
          ? [
              [330, 500, "First raft", "7 people"],
              [850, 640, "Second raft", "9 people"],
            ]
          : [
              [420, 560, "First raft", "7 people"],
              [790, 640, "Second raft", "9 people"],
            ]
      )
        .map(
          ([x, y, title, count], i) =>
            `<g class="chip raft" role="button" tabindex="0" aria-label="${title}: see who is on it" data-x="${x}" data-y="${y}" data-u="0" data-v="0">` +
            `<g style="animation-delay:-${i * 1.3}s">` +
            `<rect x="-52" y="-50" width="104" height="92"/>` +
            `<path class="e" transform="translate(0 -26) scale(1.4)" d="${EMBLEMS.raft}"/>` +
            `<text y="13">${title}</text>` +
            `<text y="31" class="b">${count}</text>` +
            `</g>` +
            `</g>`,
        )
        .join("");
      document.querySelectorAll(".raft").forEach((raft, i) => {
        place_marker(raft);

        // Open the list of survivors on this raft
        const open_raft = (event) => {
          event.stopPropagation();
          if (is_phone() && !by_id("panel").classList.contains("full")) {
            by_id("mo").click();
          }
          by_id("sl").open = true;
          by_id("sr").children[i * 2].scrollIntoView({
            block: "start",
            behavior: "smooth",
          });
        };
        raft.onclick = open_raft;
        raft.onkeydown = (event) => {
          if (event.key === "Enter") {
            open_raft(event);
          }
        };
      });
    }, 60);

    // Frame the places in this issue
  } else {
    const trip_places = trips_between(issue, issue_old)
      .flatMap((trip) => [trip.from, trip.to])
      .map((place) => find_domain(String(place)));
    const shown_places = [...new Set([...domains, ...trip_places])];
    frame_domains(
      shown_places.length > 1
        ? shown_places
        : [...shown_places, find_domain("utopolis"), find_domain("the-warzone")],
    );
  }

  // Lay out the groups
  issue_view = [...camera_target];
  current_scene = -1;
  const [positions, new_groups] = place_groups(places, camera_target);
  groups = new_groups;
  shown_positions = positions;
  by_id("trail").innerHTML = "";
  const position_data = (position) =>
    `data-x="${position[0]}" data-y="${position[1]}" data-u="${position[2]}" data-v="${position[3]}"`;

  // Draw the groups
  by_id("pins").innerHTML =
    new_groups
      .filter((group) => Math.hypot(group.shift_x, group.shift_y) > 26)
      .map(
        (group) =>
          `<g class="chip tag" ${position_data([group.x, group.y, 0, 0])}>` +
          `<path d="M0 0L${group.shift_x.toFixed(0)} ${group.shift_y.toFixed(0)}" stroke="#ece6d2" stroke-width="2"/>` +
          `<circle r="5"/>` +
          `</g>`,
      )
      .join("") +
    [...positions.keys()].map(traveler_svg).join("") +
    new_groups
      .map(
        (group) =>
          `<g class="chip badge pill" data-w="${group.id}" ${position_data([group.x, group.y, group.shift_x, group.shift_y])}>` +
          `<g class="full">` +
          `<rect x="${-group.label_width / 2}" y="-21" width="${group.label_width}" height="42"/>` +
          `<text y="-5">${group.domain.name}</text>` +
          `<text y="13" class="b">${group.label}</text>` +
          `</g>` +
          `<g class="dot">` +
          `<circle r="17"/>` +
          (group.members.length > 1
            ? `<text y="5">${group.members.length}</text>`
            : `<path class="e" transform="scale(.86)" d="${EMBLEMS[emblem_of(group.members[0].person)]}"/>`) +
          `</g>` +
          `</g>`,
      )
      .join("");
  document.querySelectorAll(".tag,.badge").forEach(place_marker);

  // Highlight the domains in use
  highlight(issue > 1 && issue < 10 ? [...places.keys()] : null);
  for (const place of places.keys()) {
    by_id("a" + place).classList.add("live");
    by_id("t" + place).classList.add("live");
  }

  // Markers and trips of this issue
  const travelers = [...document.querySelectorAll(".man")];
  const badges = [...document.querySelectorAll(".badge,.tag")];
  const members = [...positions.keys()];
  const trips = trips_between(issue, issue_old);
  const n_trips = trips.length && Math.max(...trips.map((trip) => trip.turn)) + 1;

  // Length of one trip in milliseconds
  const duration = calm.matches
    ? 0
    : trips.length && issue !== issue_old + 1
      ? 1500
      : n_trips > 4
        ? 1700
        : n_trips > 1
          ? 2000
          : 2400;
  const start_time = performance.now() + (issue_old === 1 && issue > 1 ? 1400 : 500);

  // Path of a trip
  const point_of = (place) => pin_point(find_domain(String(place)));
  const trip_path = (trip) => {
    const from = point_of(trip.from);
    const to = point_of(trip.to);
    const middle = bend(from, to);
    return `M${from[0]} ${from[1]}Q${middle[0]} ${middle[1]} ${to[0]} ${to[1]}`;
  };

  // Hide the travelers until their trip starts
  travelers.forEach((marker) => {
    marker.style.pointerEvents = "none";
    marker.style.opacity = 0;
  });
  let drawn_trip = -2;

  // Name the people on a trip
  const caption = (trip) => {
    const names = trip.members.map(
      (member) => SHORT_NAMES[member.person.name] || member.person.name,
    );
    return names.length < 3
      ? names.join(" and ")
      : `${names[0]}, ${names[1]} and ${names.length - 2} more`;
  };

  // Play the trips one after another
  const play_trips = (now) => {
    if (current_run !== this_run) {
      return;
    }
    const end_time = Math.max(n_trips * duration, duration ? 600 : 0);
    const is_done = !duration || now >= start_time + end_time;
    const current = is_done ? n_trips - 1 : Math.floor((now - start_time) / duration);

    // Fade in the groups
    badges.forEach((marker) => {
      marker.style.opacity = duration
        ? Math.min(1, Math.max(0, (now - start_time) / 600))
        : 1;
    });

    // Draw the paths up to the current trip
    if (current !== drawn_trip && n_trips) {
      drawn_trip = current;
      const path = trips
        .filter((trip) => trip.turn <= current)
        .map(trip_path)
        .join("");
      by_id("trail").innerHTML = path
        ? `<path class="u" d="${path}"/><path d="${path}"/>`
        : "";
      travelers.forEach((marker) => {
        marker.style.opacity = 0;
      });
      for (const trip of trips) {
        if (trip.turn === current && !is_done) {
          trip.members.forEach((member, j) => {
            const marker = travelers[members.indexOf(member)];
            marker.querySelector(".nm").textContent = j ? "" : caption(trip);
            if (!j) {
              by_id("pins").append(marker);
            }
          });
        }
      }
    }

    // Move the travelers along the current trip
    if (!is_done) {
      for (const trip of trips) {
        if (trip.turn === current) {
          const share = Math.max(0, (now - start_time - current * duration) / duration);
          const share_moving = Math.min(1, share / 0.88);
          const eased = share_moving * share_moving * (3 - 2 * share_moving);
          const from = point_of(trip.from);
          const to = point_of(trip.to);
          const middle = bend(from, to);
          const point_at = (axis) =>
            (1 - eased) ** 2 * from[axis] +
            2 * eased * (1 - eased) * middle[axis] +
            eased * eased * to[axis];
          const marker = travelers[members.indexOf(trip.members[0])];
          marker.style.opacity = share > 0.93 ? (1 - share) / 0.07 : 1;
          move_marker(marker, [point_at(0), point_at(1), 0, 0]);
        }
      }
    }

    // Go on until the last trip is done
    if (!is_done) {
      requestAnimationFrame(play_trips);
    } else {
      travelers.forEach((marker) => {
        marker.style.opacity = 0;
      });
      if (is_phone() && issue > 1 && issue < 10) {
        setTimeout(() => {
          if (current_run === this_run && current_scene < 0) {
            show_scene(0);
          }
        }, 900);
      }
    }
  };
  play_trips(performance.now());

  // Bring back Earth at the end
  map_svg.classList.toggle("gone", issue > 9);
  if (issue > 9) {
    by_id("pins").insertAdjacentHTML("beforeend", earth_svg());
  }
}

// --------------------------------------------------------------------------
// Ending
// --------------------------------------------------------------------------

/** Draw Earth for the end of the story */
function earth_svg() {
  // Center of the view and radius of Earth
  const lon_0 = (-60 * Math.PI) / 180;
  const lat_0 = (15 * Math.PI) / 180;
  const radius = 235;

  // Project longitude and latitude onto the disc
  const project = ([lon, lat]) => {
    lon = (lon * Math.PI) / 180 - lon_0;
    lat = (lat * Math.PI) / 180;
    let x = Math.cos(lat) * Math.sin(lon);
    let y =
      Math.cos(lat_0) * Math.sin(lat) - Math.sin(lat_0) * Math.cos(lat) * Math.cos(lon);
    const z =
      Math.sin(lat_0) * Math.sin(lat) + Math.cos(lat_0) * Math.cos(lat) * Math.cos(lon);

    // Move points on the far side to the edge
    if (z < 0) {
      const length = Math.hypot(x, y) || 1;
      x /= length;
      y /= length;
    }
    return [z, (x * radius).toFixed(1), (-y * radius).toFixed(1)];
  };

  // Draw the sea and the land
  return (
    `<g id="earth" transform="translate(600 580) scale(${is_phone() ? 1.55 : 1})">` +
    `<g>` +
    `<circle r="${radius}" fill="#7da0b4" stroke="#15211e" stroke-width="5"/>` +
    CONTINENTS.map((outline, index) => {
      const points = [];
      outline.forEach((point, i) => {
        const point_next = outline[(i + 1) % outline.length];
        for (let j = 0; j < 6; j++) {
          points.push(
            project([
              point[0] + ((point_next[0] - point[0]) * j) / 6,
              point[1] + ((point_next[1] - point[1]) * j) / 6,
            ]),
          );
        }
      });
      return points.some((point) => point[0] > 0)
        ? `<path d="M${points.map((point) => point[1] + " " + point[2]).join("L")}Z" fill="${index > 5 ? "#ece6d2" : "#96a354"}" stroke="#15211e" stroke-width="2.5" stroke-linejoin="round"/>`
        : "";
    }).join("") +
    `<text y="${radius + (is_phone() ? 64 : 46)}" style="fill:#ece6d2;stroke:none;font-weight:700;font-size:${is_phone() ? 54 : 34}px;text-anchor:middle">Earth is back</text>` +
    `</g>` +
    `</g>`
  );
}
