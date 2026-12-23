/* map.js: draw the flat map and move its camera */

// --------------------------------------------------------------------------
// Drawing
// --------------------------------------------------------------------------

// Domains that have a shape on the map
const placed = DOMAINS.filter((domain) => domain.shape);

// Draw the rings around the coast
by_id("shore").innerHTML = [
  [58, "#24675d"],
  [55, "#0e4b43"],
  [41, "#2c7468"],
  [38, "#0e4b43"],
  [25, "#3a8779"],
  [21.5, "#0e4b43"],
  [7.5, "#15211e"],
]
  .map(
    ([width, color]) =>
      `<g fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round">` +
      placed.map((domain) => `<path d="${domain.shape.outline}"/>`).join("") +
      `</g>`,
  )
  .join("");

// Draw the land
by_id("land").innerHTML = placed
  .map(
    (domain) =>
      `<g class="d" style="--hc:${color_var(domain.color)}" id="d${domain.id}" data-s="${domain.slug}" role="button" tabindex="0" aria-label="${domain.name}">` +
      `<title>${domain.name}</title>` +
      `<path class="a" d="${domain.shape.outline}" fill="${color_var(domain.color)}"/>` +
      `<path class="h" d="${domain.shape.outline}"/>` +
      `<path class="ter"/>` +
      `</g>`,
  )
  .join("");

// Building and flag and name of each domain
const labels = placed.map((domain) => {
  const x = domain.id === SHIELD ? 610 : domain.shape.x;
  const y =
    domain.id === SHIELD ? 958 : domain.shape.y + (domain.label.includes("|") ? 1 : 10);
  const size = Math.max(0.62, Math.min(1.25, domain.shape.radius / 46));
  return [
    `<g id="a${domain.id}" transform="translate(${x} ${y})">` +
      (domain.id === SHIELD
        ? `<g class="g" transform="translate(0 18)">${line_path("M-470 4v-10h12v6h12v-6h12v6h12v-6h12v6h12v-6h12v10ZM330-10v-10h12v6h12v-6h12v6h12v-6h12v6h12v-6h12v10Z")}</g>`
        : `<g class="g" transform="scale(${size.toFixed(2)}) translate(0 -8)">` +
          `<g class="m">${BUILDINGS[domain.id]}</g>` +
          `</g>`) +
      `<g class="flag g" id="f${domain.id}" transform="translate(${domain.id === SHIELD ? -130 : Math.round(26 * size + 6)} -8)">` +
      `<g>` +
      `<path d="M0 0V-34"/>` +
      `<path d="M0-34H24L18-26 24-18H0Z" style="fill:#fff"/>` +
      `<path d="M5-27l4 4 7-7"/>` +
      `</g>` +
      `</g>` +
      `</g>`,
    `<g id="t${domain.id}" style="--h:${color_var(domain.color)}" transform="translate(${x} ${y})">` +
      `<g class="t${[1, 2, 10, 12, 19, 22, 38, 39, 40, 41].includes(domain.id) ? " bigt" : ""}">` +
      domain.label
        .split("|")
        .map(
          (line, i) =>
            `<text data-i="${i}" data-f="${domain.id === DOOMSTADT ? 1.3 : [1, 2, 10, 12, 22, 38, 39, 40, 41].includes(domain.id) ? 1.2 : 1}">${line}</text>`,
        )
        .join("") +
      `</g>` +
      `<text class="n">${domain.id}</text>` +
      `</g>`,
  ];
});

// Put the names above the buildings
by_id("lab").innerHTML =
  labels.map((block) => block[0]).join("") + labels.map((block) => block[1]).join("");

// Label the six places the comics leave out
by_id("lab").insertAdjacentHTML(
  "beforeend",
  `<g class="cap" style="--h:#0e4b43">` +
    `<text style="fill:#ece6d2;font-weight:500" font-size="${SHAPES["43"].y > 1000 ? 42 : 25}" ${SHAPES["43"].y > 1000 ? 'x="600" y="1420"' : 'x="-150" y="50"'}>` +
    (SHAPES["43"].y > 1000
      ? "The comics’ map leaves these six out"
      : '<tspan x="-150">Left off the</tspan><tspan x="-150" dy="24">comics’ map</tspan>') +
    `</text>` +
    `</g>`,
);

// Set how far each piece flies when the map breaks apart
placed.forEach((domain, i) => {
  const element = by_id("d" + domain.id);
  const x = domain.shape.x - 600;
  const y = domain.shape.y - 580;
  element.style.setProperty(
    "--dx",
    (x * 0.75 + (((i * 37) % 90) - 45)).toFixed(0) + "px",
  );
  element.style.setProperty("--dy", (y * 0.7 + (((i * 53) % 90) - 45)).toFixed(0) + "px");
  element.style.setProperty("--ro", ((i * 71) % 80) - 40 + "deg");
  element.style.transitionDelay = (Math.hypot(x, y) / 1000).toFixed(2) + "s";
});

// --------------------------------------------------------------------------
// Camera
// --------------------------------------------------------------------------

// Map element and its bounds in map units
const map_svg = by_id("svg");

const MAP_BOUNDS =
  innerWidth <= PHONE_WIDTH
    ? {
        x: -30,
        y: -80,
        w: 1260,
        h: 1475,
      }
    : {
        x: -240,
        y: -75,
        w: 1470,
        h: 1300,
      };

// Camera: scale and offset
let scale = 1;
let offset_x = 0;
let offset_y = 0;

// Size of the map element
let map_width = 0;
let map_height = 0;

// Domain shown in the panel
let selected = null;

// Space the panel covers at the bottom and on the right
let panel_bottom = 0;
let panel_right = 0;

// Camera before the panel opened
let saved_view = null;

/** Height taken by the search box on a phone */
function top_space() {
  return innerWidth <= 760 && !/^#story/.test(location.hash) ? 54 : 0;
}

/** Height of the map that the panel leaves free */
function view_height() {
  return map_height - panel_bottom - top_space();
}

/** Scale that shows the whole map */
function fit_scale() {
  return Math.max(
    0.08,
    Math.min((map_width - panel_right) / MAP_BOUNDS.w, view_height() / MAP_BOUNDS.h),
  );
}

/** Apply the camera to the map and keep it within bounds */
function draw_camera() {
  // Keep the scale within its limits
  const scale_min = fit_scale();
  scale = Math.max(scale_min, Math.min(ZOOM_MAX, scale));

  // Keep part of the map on screen
  const clamp = (offset, space, start, length) =>
    length * scale <= space
      ? (space - length * scale) / 2 - start * scale
      : Math.min(
          space * 0.35 - start * scale,
          Math.max(space * 0.65 - (start + length) * scale, offset),
        );
  offset_x = clamp(offset_x, map_width - panel_right, MAP_BOUNDS.x, MAP_BOUNDS.w);
  offset_y =
    top_space() +
    clamp(offset_y - top_space(), view_height(), MAP_BOUNDS.y, MAP_BOUNDS.h);
  by_id("world").setAttribute(
    "transform",
    `translate(${offset_x.toFixed(1)} ${offset_y.toFixed(1)}) scale(${scale.toFixed(4)})`,
  );
  map_svg.classList.toggle("far", scale < (is_phone() ? 0.44 : 0.4));
  map_svg.classList.toggle("near", scale >= 1.25);

  // Keep markers and labels the same size at every scale
  document.querySelectorAll(".chip").forEach((marker) => {
    if (marker.dataset.x) {
      place_marker(marker);
    }
  });
  document.querySelectorAll(".pin").forEach(place_pin);
  const font_size = Math.max(15.5, 12.2 / scale);
  map_svg.style.setProperty("--fs", font_size);
  map_svg.querySelectorAll(".t text").forEach((label) => {
    const label_size = font_size * label.dataset.f;
    label.setAttribute("y", (+label.dataset.i + 0.75) * label_size * 0.92);
    label.setAttribute("font-size", label_size);
  });
  map_svg.querySelectorAll(".n").forEach((number) => {
    number.setAttribute("font-size", 13.5 / scale);
    number.setAttribute("y", 11 / scale);
  });
}

/** Move a pin to its place at the current scale */
function place_pin(pin) {
  return pin.setAttribute(
    "transform",
    `translate(${pin.dataset.x} ${pin.dataset.y}) scale(${1 / scale})`,
  );
}

/**
 * Zoom around a point on the screen
 *
 * Inputs
 *     factor                  ratio of the new scale to the old one
 *     center_x and center_y   point that stays fixed in pixels
 */
function zoom_by(
  factor,
  center_x = (map_width - panel_right) / 2,
  center_y = top_space() + view_height() / 2,
) {
  cancelAnimationFrame(animation);
  const scale_old = scale;
  scale = Math.max(fit_scale(), Math.min(ZOOM_MAX, scale * factor));
  offset_x = center_x - ((center_x - offset_x) * scale) / scale_old;
  offset_y = center_y - ((center_y - offset_y) * scale) / scale_old;
  draw_camera();
}

/**
 * Center the camera on a map point
 *
 * Inputs
 *     x and y   point in map units
 *     height    free height in pixels
 */
function center_on(x, y, height = view_height()) {
  offset_x = (map_width - panel_right) / 2 - x * scale;
  offset_y = top_space() + height / 2 - y * scale;
  draw_camera();
}

// Animation frame of the current camera move
let animation = 0;

// Target of the last camera move
let camera_target = [...MAP_CENTER, 1];

/**
 * Move the camera to a map point
 *
 * Inputs
 *     x and y     point in map units
 *     scale_new   scale at the end
 *     height      free height in pixels
 */
function fly_to(x, y, scale_new, height = view_height()) {
  cancelAnimationFrame(animation);
  scale_new = Math.max(fit_scale(), Math.min(ZOOM_MAX, scale_new));
  camera_target = [x, y, scale_new];

  // Start of the move
  const scale_start = scale;
  const start_x = ((map_width - panel_right) / 2 - offset_x) / scale;
  const start_y = (top_space() + height / 2 - offset_y) / scale;
  const start_time = performance.now();
  const duration = calm.matches ? 0 : CAMERA_MS;

  // Ease from the start to the target
  const step = (now) => {
    const share = duration ? Math.min(1, Math.max(0, (now - start_time) / duration)) : 1;
    const eased = 1 - (1 - share) ** 3;
    scale = scale_start * (scale_new / scale_start) ** eased;
    center_on(start_x + (x - start_x) * eased, start_y + (y - start_y) * eased, height);
    if (share < 1) {
      animation = requestAnimationFrame(step);
    }
  };
  step(start_time);
}

/** Scale of the first view */
function home_scale() {
  return is_phone()
    ? Math.max(0.56, view_height() / MAP_BOUNDS.h)
    : Math.max(fit_scale(), Math.min(0.72, map_width / MAP_BOUNDS.w));
}

/** Center of the first view */
function home_point() {
  return [is_phone() ? 600 : 560, is_phone() ? 500 : 430];
}

/** Refit the map after its element changes size */
function resize_map() {
  const box = map_svg.getBoundingClientRect();
  if (!box.width) {
    return;
  }

  // Update the covered space after a width change
  const width_changed = map_width && Math.abs(box.width - map_width) > 1;
  if (width_changed) {
    update_panel_space();
  }

  // Reset a broken camera
  if (!(scale > 0 && isFinite(offset_x + offset_y))) {
    scale = 1;
    offset_y = 0;
    offset_x = 0;
  }

  // Frame the map on the first call and keep the view afterwards
  const is_first = !map_width;
  const was_whole_map = scale <= fit_scale() * 1.01;
  map_width = box.width;
  map_height = box.height;
  if (is_first) {
    scale = home_scale();
    center_on(...home_point());
  } else {
    if (was_whole_map) {
      scale = 0;
    }
    draw_camera();
    if (width_changed && by_id("atlas").classList.contains("open")) {
      center_on(camera_target[0], camera_target[1]);
    }
  }
}

const size_observer = new ResizeObserver(resize_map);

size_observer.observe(map_svg);

// --------------------------------------------------------------------------
// Drag and zoom
// --------------------------------------------------------------------------

// Fingers on the map
const fingers = new Map();

// Distance of the current drag
let drag_distance = 0;

// Marker or domain under the finger
let pressed = null;

// Speed of the drag in pixels per millisecond
let speed_x = 0;
let speed_y = 0;
let last_move = 0;

map_svg.addEventListener("pointerdown", (event) => {
  cancelAnimationFrame(animation);
  fingers.set(event.pointerId, [event.clientX, event.clientY]);
  if (fingers.size === 1) {
    drag_distance = 0;
    pressed = event.target.closest("[data-s]");
  }
});

addEventListener("pointermove", (event) => {
  const finger = fingers.get(event.pointerId);
  if (!finger) {
    return;
  }
  const finger_new = [event.clientX, event.clientY];
  const box = map_svg.getBoundingClientRect();

  // Pinch with two fingers
  if (fingers.size === 2) {
    const other = [...fingers].find(([i]) => i !== event.pointerId)[1];
    const distance_old = Math.hypot(finger[0] - other[0], finger[1] - other[1]);
    const distance_new = Math.hypot(finger_new[0] - other[0], finger_new[1] - other[1]);
    drag_distance = 99;
    if (distance_old > 0) {
      zoom_by(
        distance_new / distance_old,
        (finger_new[0] + other[0]) / 2 - box.left,
        (finger_new[1] + other[1]) / 2 - box.top,
      );
    }

    // Drag with one finger
  } else {
    drag_distance += Math.hypot(finger_new[0] - finger[0], finger_new[1] - finger[1]);
    if (drag_distance > 6) {
      map_svg.classList.add("drag");
      offset_x += finger_new[0] - finger[0];
      offset_y += finger_new[1] - finger[1];
      const now = performance.now();
      const elapsed = Math.max(8, now - last_move);
      speed_x = (finger_new[0] - finger[0]) / elapsed;
      speed_y = (finger_new[1] - finger[1]) / elapsed;
      last_move = now;
      draw_camera();
    }
  }
  fingers.set(event.pointerId, finger_new);
});

/** End a drag or open what was tapped */
function end_drag(event) {
  if (!fingers.delete(event.pointerId)) {
    return;
  }

  // Open a group of characters
  const badge = event.target.closest?.(".badge");
  if (badge && drag_distance <= 6) {
    show_group(badge.dataset.w);
  }
  map_svg.classList.remove("drag");

  // Open the domain or character that was tapped
  if (event.type === "pointerup" && !fingers.size && drag_distance <= 6 && pressed) {
    go_to(pressed.dataset.s);
  }
  if (!fingers.size) {
    pressed = null;

    // Let the map glide after a fast drag
    if (drag_distance > 6 && !calm.matches && performance.now() - last_move < 60) {
      let last_time = performance.now();
      const glide = (now) => {
        const elapsed = Math.min(40, now - last_time);
        last_time = now;
        const slowdown = Math.exp(-elapsed / 260);
        speed_x *= slowdown;
        speed_y *= slowdown;
        offset_x += speed_x * elapsed;
        offset_y += speed_y * elapsed;
        draw_camera();
        if (Math.hypot(speed_x, speed_y) > 0.02) {
          animation = requestAnimationFrame(glide);
        }
      };
      cancelAnimationFrame(animation);
      animation = requestAnimationFrame(glide);
    }
  }
}

addEventListener("pointerup", end_drag);
addEventListener("pointercancel", end_drag);

map_svg.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    const box = map_svg.getBoundingClientRect();
    zoom_by(
      Math.exp(-event.deltaY * 0.0016),
      event.clientX - box.left,
      event.clientY - box.top,
    );
  },
  {
    passive: false,
  },
);

map_svg.addEventListener("keydown", (event) => {
  const domain = event.target.closest(".d");
  if (domain && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    go_to(domain.dataset.s);
    by_id("panel").focus();
  }
});

// Zoom buttons
by_id("zi").onclick = () => zoom_by(1.4);
by_id("zo").onclick = () => zoom_by(1 / 1.4);

by_id("zf").onclick = () => {
  saved_view = null;
  if (location.hash.slice(1) && location.hash !== "#map") {
    go_to("map");
  }
  fly_to(...MAP_CENTER, 0);
};
