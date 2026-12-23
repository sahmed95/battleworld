/* ground.js: draw the small marks on the land */

/** Move a path by dx and dy */
function shift_path(path, dx, dy) {
  return path.replace(
    /([MLQT])([-\d. ]+)|V([-\d.]+)|H([-\d.]+)/g,
    (match, command, numbers, v, h) =>
      command
        ? command +
          (numbers.match(/-?\d*\.?\d+/g) || [])
            .map((number, i) => (+number + (i % 2 ? dy : dx)).toFixed(1))
            .join(" ")
        : v
          ? "V" + (+v + dy).toFixed(1)
          : "H" + (+h + dx).toFixed(1),
  );
}

// Ground patterns are drawn
let ground_drawn = false;

/** Fill each domain with characters and small marks */
function draw_ground() {
  if (ground_drawn || by_id("atlas").hidden) {
    return;
  }
  ground_drawn = true;
  const residents = [];
  for (const domain of placed) {
    if (domain.id === SHIELD) {
      continue;
    }
    const land = by_id("d" + domain.id);

    // Test whether a point is inside the domain
    const outline = land.querySelector(".a");
    const bounds = outline.getBBox();
    const point = map_svg.createSVGPoint();
    const is_inside = (x, y) => {
      point.x = x;
      point.y = y;
      return outline.isPointInFill(point);
    };

    // Test whether a mark fits beside the building and the name
    const has_room = (x, y, margin) =>
      is_inside(x - margin, y) &&
      is_inside(x + margin, y) &&
      is_inside(x, y - margin * 0.7) &&
      is_inside(x, y + margin) &&
      !(
        Math.abs(x - domain.shape.x) < 66 &&
        y > domain.shape.y - (domain.id === DOOMSTADT ? 92 : 66) &&
        y < domain.shape.y + (domain.id === DOOMSTADT ? 36 : 58)
      );

    // Find room for the characters who live here
    const homes = [];
    const people = domain.residents.filter(([name]) => !/, | and /.test(name));
    for (
      let y = bounds.y + 18;
      y < bounds.y + bounds.height && homes.length < people.length;
      y += 11
    ) {
      for (
        let x = bounds.x + 20;
        x < bounds.x + bounds.width && homes.length < people.length;
        x += 13
      ) {
        if (
          has_room(x, y, 15) &&
          is_inside(x - 26, y + 14) &&
          is_inside(x + 26, y + 14) &&
          homes.every((home) => Math.abs(home[0] - x) > 74 || Math.abs(home[1] - y) > 40)
        ) {
          homes.push([x, y]);
        }
      }
    }

    // Draw the characters
    homes.forEach(([x, y], i) => {
      const person = find_person(people[i][0], domain.id);
      if (person) {
        residents.push(
          `<g class="res" data-s="${person.slug}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">` +
            `<circle r="9"/>` +
            `<path class="e" transform="scale(.46)" d="${EMBLEMS[emblem_for_role(person, person.roles[domain.id] || people[i][1])]}"/>` +
            `<text y="20" style="--h:${color_var(domain.color)}">${people[i][0]}</text>` +
            `</g>`,
        );
      }
    });

    // Fill the rest of the land with small marks
    let marks = "";
    let seed = +String(domain.id).replace(/\D/g, "");
    for (let y = bounds.y + 14, j = 0; y < bounds.y + bounds.height; y += 27, j++) {
      for (
        let x = bounds.x + 12 + (j % 2) * 17, i = 0;
        x < bounds.x + bounds.width;
        x += 34, i++
      ) {
        const mark_x = x + (((i * 53 + j * 31 + seed * 7) % 15) - 7);
        const mark_y = y + (((i * 29 + j * 47 + seed) % 11) - 5);
        if (
          has_room(mark_x, mark_y, 11) &&
          homes.every(
            (home) =>
              Math.abs(home[0] - mark_x) > 30 ||
              mark_y < home[1] - 20 ||
              mark_y > home[1] + 30,
          )
        ) {
          marks += shift_path(GROUND_MARKS[GROUND_TYPES[domain.id]], mark_x, mark_y);
        }
      }
    }
    land.querySelector(".ter").setAttribute("d", marks);
  }
  by_id("res").innerHTML = residents.join("");
}
