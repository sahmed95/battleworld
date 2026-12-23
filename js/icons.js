/* icons.js: the three sets of building icons */

// Hidden drawing used to measure paths
const SVG_NS = "http://www.w3.org/2000/svg";
const hidden_svg = document.createElementNS(SVG_NS, "svg");

hidden_svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
hidden_svg.setAttribute("aria-hidden", "true");
document.body.append(hidden_svg);

// Parts of the drawings already split
const parts_cache = {};

/**
 * Split a drawing into its parts
 *
 * Inputs
 *     id   id of the domain
 * Outputs
 *     list of parts with their kind and path
 */
function drawing_parts(id) {
  if (parts_cache[id]) {
    return parts_cache[id];
  }
  const drawing = BUILDINGS[id];
  const is_scaled = /^<g transform/.test(drawing);

  // Split the drawing into filled shapes and lines
  const parts = [];
  for (const match of drawing.matchAll(/<path(?: class="(\w)")? d="([^"]+)"/g)) {
    for (const path of match[1] ? [match[2]] : match[2].split(/(?=M)/)) {
      parts.push({
        kind: match[1] || "",
        path,
      });
    }
  }
  parts.elements = parts.map((part) => {
    const element = document.createElementNS(SVG_NS, "path");
    element.setAttribute("d", part.path);
    hidden_svg.append(element);
    return element;
  });

  // Find the lines that lie inside a filled shape
  parts.forEach((part, i) => {
    if (part.kind) {
      return;
    }
    const element = parts.elements[i];
    const middle = element.getPointAtLength(element.getTotalLength() * 0.5);
    part.is_inside = parts.some(
      (other, j) => other.kind && parts.elements[j].isPointInFill(middle),
    );
  });
  parts.is_scaled = is_scaled;
  return (parts_cache[id] = parts);
}

/**
 * Draw a building in one of the icon sets
 *
 * Inputs
 *     id         id of the domain
 *     icon_set   drawn or stamp or model
 *     color      color of the land
 */
function icon_svg(id, icon_set, color = "var(--hc)") {
  const parts = drawing_parts(id);
  const part_svg = (part, style) => `<path d="${part.path}" style="${style}"/>`;
  let markup = "";

  // Solid shapes with cut out details
  if (icon_set === "stamp") {
    markup = parts
      .map((part) =>
        part.kind === "f"
          ? part_svg(part, "fill:#15211e")
          : part.kind === "k"
            ? part_svg(part, `fill:${color}`)
            : part_svg(
                part,
                part.is_inside ? `stroke:${color};stroke-width:2.6` : "stroke-width:3",
              ),
      )
      .join("");

    // Front face over a stack of darker copies
  } else if (icon_set === "model") {
    const side = `color-mix(in srgb,${color} 45%,#15211e)`;
    markup = parts
      .map((part) =>
        part.kind === "f"
          ? [7, 6, 5, 4, 3, 2, 1]
              .map(
                (i) =>
                  `<path d="${part.path}" transform="translate(${i * 1.15} ${-i * 0.62})" style="fill:${side};stroke:${i === 7 ? "#15211e" : side}"/>`,
              )
              .join("") + part_svg(part, "fill:#f3eedd")
          : part.kind === "k"
            ? part_svg(part, "fill:#15211e")
            : part_svg(part, part.is_inside ? "stroke-width:1.9" : ""),
      )
      .join("");
  } else {
    return BUILDINGS[id];
  }
  return parts.is_scaled
    ? `<g transform="scale(1.12) translate(0 4)">${markup}</g>`
    : markup;
}

// Icon set of each view
let icons = {
  flat: "drawn",
  globe: "model",
};

try {
  Object.assign(icons, JSON.parse(localStorage.getItem(ICON_KEY)));
} catch {}

/** Test whether the planet is on */
function in_3d() {
  return document.body.classList.contains("g3");
}

/** Redraw the buildings on the flat map */
function apply_icons() {
  for (const domain of placed) {
    if (domain.id === SHIELD) {
      continue;
    }
    const building = by_id("a" + domain.id);
    building.style.setProperty("--hc", color_var(domain.color));
    building.querySelector(".m").innerHTML = icon_svg(domain.id, icons.flat);
  }
}

apply_icons();

/** Add the button that changes the icon set */
function set_up_icon_picker() {
  // Button and box
  const zoom_buttons = document.querySelector(".zoom");
  const button = document.createElement("button");
  button.id = "ic";
  button.textContent = "Icons";
  button.setAttribute("aria-expanded", "false");
  zoom_buttons.prepend(button);
  const box = document.createElement("div");
  box.id = "icbox";
  box.className = "paper";
  box.hidden = true;
  zoom_buttons.after(box);

  // Write the box
  const write_box = () => {
    const current = icons[in_3d() ? "globe" : "flat"];
    box.innerHTML =
      `<p>Icons ${in_3d() ? "on the planet" : "on the flat map"}</p>` +
      ICON_SETS.map(
        ([icon_set, name]) =>
          `<button data-k="${icon_set}" aria-pressed="${icon_set === current}">` +
          `<svg class="g" viewBox="-44 -62 88 68" style="--hc:#d9a93a" aria-hidden="true">${icon_svg(12, icon_set)}</svg>${name}</button>`,
      ).join("");
  };
  const close_box = () => {
    box.hidden = true;
    button.setAttribute("aria-expanded", "false");
  };
  button.onclick = () => {
    if (!box.hidden) {
      return close_box();
    }
    write_box();
    box.hidden = false;
    button.setAttribute("aria-expanded", "true");
  };

  // Save and apply the choice
  box.onclick = (event) => {
    const icon_set = event.target.closest("button")?.dataset.k;
    if (!icon_set) {
      return;
    }
    icons[in_3d() ? "globe" : "flat"] = icon_set;
    try {
      localStorage.setItem(ICON_KEY, JSON.stringify(icons));
    } catch {}
    if (in_3d()) {
      dispatchEvent(new Event("icons"));
    } else {
      apply_icons();
    }
    write_box();
  };

  // Close the box after a tap elsewhere
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("#icbox,#ic")) {
      close_box();
    }
  });
  addEventListener("hashchange", close_box);
}

set_up_icon_picker();
