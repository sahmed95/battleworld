/* buildings.js: drawings of the buildings and the ground */

/** Draw a filled part of a building (class f is the wall and class k is the door) */
function fill_path(d, class_name = "f") {
  return `<path class="${class_name}" d="${d}"/>`;
}

/** Draw the lines of a building */
function line_path(d) {
  return `<path d="${d}"/>`;
}

// Buildings used more than once
const skyline =
  fill_path(
    "M-30 0V-22h12V0M-18 0V-38h13V0M-5 0V-28H8V0M8 0V-46l6-7 6 7V0M20 0V-20H30V0Z",
  ) + line_path("M-13-30v3M-13-22v3M0-20v3M14-36v3M14-26v3M25-13v3");

const castle =
  fill_path("M-34 0V-24h5v5h5v-5h5v5h6V-46l8-14 8 14v27h6v-5h5v5h5v-5h5V0Z") +
  fill_path("M-6 0v-10a6 6 0 0112 0V0Z", "k") +
  line_path("M0-60v-12l11 4-11 4M-26-10v3M26-10v3M0-40v5");

const dome =
  fill_path("M-30 0V-10H30V0Z") +
  fill_path("M-20-10a20 24 0 0140 0Z") +
  line_path("M0-34v-10M-10-10a10 24 0 0110-24a10 24 0 0110 24");

const tree = "M0 0C-2-14 2-22 0-32M0-14l-14-12M-8-21l-9 1M0-20l13-13M8-28l10 2";
const house = fill_path("M-24 0V-20L0-40 24-20V0Z") + fill_path("M-5 0V-12H5V0Z", "k");

const tower =
  fill_path("M-9 0L-6-46H6L9 0Z") +
  fill_path("M-13-46H13V-56H-13Z") +
  line_path("M-8-16L7-32M8-16L-7-32");

// Drawing of each domain
const BUILDINGS = {
  1:
    line_path("M-40 0q14-14 28 0q16-18 34 0q8-8 18 0") +
    fill_path("M-4-8V-38a5 5 0 0110 0V-8Z") +
    line_path("M-4-18h-8v-10M6-22h8v-9"),
  2:
    fill_path("M-30 0V-30l6 5 5-9 5 34M-10 0V-48l6 7 6-9 5 50M12 0V-24l7 6 9-9V0Z") +
    line_path("M-3-30v4M-3-20v4"),
  3:
    fill_path("M-20 0L-12-30-6-22 0-60 6-22 12-30 20 0Z") +
    fill_path("M-5 0L0-14 5 0Z", "k"),
  4:
    fill_path("M-34 0L-10-36 14 0Z") +
    fill_path("M4 0L20-24 36 0Z") +
    line_path("M-10-36L-2 0M20-24L26 0"),
  5:
    fill_path("M-30 0V-18l14-9v9l14-9v9l14-9V0Z") +
    fill_path("M14 0V-44h10V0Z") +
    line_path("M19-50q6-6 0-11"),
  6:
    fill_path("M-26 0V-34H6V0Z") +
    fill_path("M-20 0V-14h8V0Z", "k") +
    line_path("M-26-24H6") +
    fill_path("M12-20h18v-18H12Z") +
    line_path("M14-20L10 0M28-20l4 20M12-38l9-8 9 8"),
  7:
    fill_path("M-30 0V-46h14V0ZM16 0V-46h14V0Z") +
    line_path(
      "M-16-40L16-8M16-40L-16-8M0-44V-4M-16-24h32M-8-32L0-34 8-32 11-24 8-16 0-13-8-16-11-24Z",
    ),
  8:
    fill_path("M-22 0V-44H22V0Z") +
    fill_path("M-4 0V-11H4V0Z", "k") +
    line_path("M-14-36v6M-5-36v6M5-36v6M14-36v6M-14-22v6M-5-22v6M5-22v6M14-22v6"),
  9:
    fill_path("M-26 0V-22L-12-42 2-22V0ZM2 0V-16H26V0Z") +
    line_path("M-26-22H2M-12-42V0M-26 0L-12-22 2 0M-6 0"),
  10:
    fill_path("M-34-24q34-10 68 0L14-10 4 4-6-10-16-4Z") +
    fill_path("M-8-26L-2-52 6-44 10-27Z") +
    fill_path("M14-26l4-14 6 13Z"),
  11:
    fill_path(
      "M-14 0V-12h28V0ZM-24-12Q-14-16-12-24h24q2 8 12 12ZM-10-24v-8h20v8ZM-18-32q9-4 10-12h16q1 8 10 12Z",
    ) + line_path("M0-44v-12"),
  12: dome + fill_path("M24 0V-40l5-8 5 8V0Z"),
  13:
    fill_path("M-18-36a18 10 0 0136 0Z") +
    fill_path("M-18-36q18 9 36 0Z", "k") +
    line_path("M-10-33L-24 0M0-31V0M10-33L24 0"),
  14:
    fill_path("M-30 0V-14L0-40 30-14V0Z") +
    line_path("M-30-14H30M-7-46L0-40 7-46") +
    fill_path("M-6 0V-12H6V0Z", "k"),
  15:
    fill_path("M-40 0Q-20-16 0-16T40 0Z") +
    fill_path("M-10-14V-46H10V-14Z") +
    fill_path("M-14-46H14v-7h-6v4h-5v-4h-6v4h-5v-4h-6Z") +
    line_path("M0-53v-14") +
    fill_path("M0-67l14 4-14 5Z") +
    fill_path("M-3-28h6v9h-6Z", "k"),
  16:
    fill_path("M-32 0V-20H32V0Z") +
    line_path("M-14-20L-10-36M14-20L10-36M-12-28h24") +
    fill_path("M-16-36V-52H16V-36Z") +
    fill_path("M-18-52L0-64 18-52Z") +
    line_path("M-24-12v5M-12-12v5M0-12v5M12-12v5M24-12v5"),
  17: house + line_path("M-24-20H24M34 0V-26") + fill_path("M34-26l12 4-12 5Z"),
  18:
    fill_path("M-10 0V-34H10V0Z") +
    fill_path("M-14-34L0-50 14-34Z") +
    line_path("M-26 0h52") +
    fill_path("M-4 0V-10H4V0Z", "k"),
  19: `<g transform="scale(1.12) translate(0 4)">${castle.replace("M0-60v-12l11 4-11 4", "M0-60v-4")}</g>`,
  20: skyline + line_path("M14-53v-9"),
  21:
    fill_path(
      "M-36 0V-16l8-8 8 8V0ZM-14 0V-34H-2V0ZM4 0V-22a8 8 0 0116 0V0ZM26 0V-28h10V0Z",
    ) + line_path("M-8-34v-8M12-30v-6M-40 0H40M31-22v4M31-12v4M-8-26v4M-8-16v4"),
  22:
    fill_path("M-38-4l8-26 8 26ZM22-4l8-26 8 26Z") +
    line_path("M0 4L-5-8 5-18-4-30 3-42M-30-30v-10l-9 3M30-30v-10l9 3"),
  23:
    fill_path("M-20-10q-6-14 8-16q2-14 14-12q8 2 6 10l9 4-10 4q14 0 15 8q-14 14-42 2Z") +
    line_path("M-30 2h60M-2-32v1"),
  24: line_path(
    "M4 0Q-4-20 4-36M4-36q-16-6-22 6M4-36q-10-14-20-8M4-36q12-12 22-4M4-36q16-4 18 8M-22 2q22-10 44 0",
  ),
  25:
    fill_path("M-36 0L-12-34H10L34 0Z") +
    fill_path("M-12-34L-6-24-1-32 5-22 10-34Z", "k") +
    line_path("M-2-40q-8-8 0-14t0-12"),
  26:
    fill_path("M-32 0L-24-20H24L32 0Z") +
    fill_path("M-16-11h32v5h-32Z", "k") +
    line_path("M0-20V-44") +
    fill_path("M0-44h22v14H0Z"),
  27:
    fill_path("M-22 0V-30l10-12V0ZM-8 0V-56l8-8 8 8V0ZM12 0V-34H22V0Z") +
    line_path("M-20-46Q0-34 24-52"),
  28:
    fill_path("M-34 0V-14a17 17 0 0134 0V0Z") +
    fill_path("M-27 0V-11a10 10 0 0120 0V0Z", "k") +
    fill_path("M4-24l26-4-14-7-4 4-6-8-4 1 4 10Z"),
  29:
    fill_path("M-32 0V-22h14V0ZM18 0V-22h14V0Z") +
    fill_path("M-18 0V-26H18V0Z") +
    fill_path("M-14-26a14 16 0 0128 0Z") +
    line_path("M0-42v-8M-25-22v-8M25-22v-8") +
    fill_path("M-5 0V-14H5V0Z", "k"),
  30: tower + line_path("M-38 0V-14M-26 0V-14M26 0V-14M38 0V-14M-38-10h26M12-10h26"),
  31: line_path(tree + "M-32 0h64M20-6l6 0"),
  32:
    fill_path("M-32 0V-20H32V0Z") +
    fill_path("M-10 0V-32H10V0Z") +
    line_path("M0-32v-14l12 4-12 4M-24-12v4M-17-12v4M17-12v4M24-12v4"),
  33:
    fill_path("M-32 0V-22h64V0Z") +
    fill_path("M-36-22L-24-36H24L36-22Z") +
    fill_path("M-8 0V-22L0-30 8-22V0Z") +
    line_path("M-22-14v6M-14-14v6M14-14v6M22-14v6M-16-36v-8"),
  34: line_path(
    "M-22-24a22 22 0 1044 0a22 22 0 10-44 0M0-54v16M0-10V6M-30-24h16M14-24h16",
  ),
  35:
    fill_path("M-7 0L-4-40H4L7 0Z") +
    fill_path("M-6-40H6V-50H-6Z", "k") +
    line_path("M-12-46l-10-3M12-46l10-3M-24 2q24-8 48 0"),
  36:
    fill_path("M-28 0V-16H8V0Z") +
    fill_path("M10 0V-40h7V0ZM20 0V-32h7V0Z") +
    fill_path("M-22-16l8-14v-9h6v9l8 14Z"),
  37:
    fill_path(
      "M-22 0Q-32-20-16-34Q-16-24-8-22Q-12-44 6-56Q2-40 14-30Q18-34 17-40Q32-20 20 0Z",
    ) + fill_path("M-7 0Q-12-12 0-24Q12-12 7 0Z", "k"),
  38:
    fill_path("M-32 0V-20a9 9 0 0118 0V0ZM12 0V-16a8 8 0 0116 0V0Z") +
    fill_path("M-9 0V-32a10 10 0 0120 0V0Z") +
    line_path("M1-32v14M-4-27H6M-42 0H42"),
  39:
    fill_path("M-36 0V-36h12V0ZM-16 0V-36h12V0ZM4 0V-36H16V0ZM24 0V-36H36V0Z") +
    line_path("M-33-28h6M-13-28h6M7-28h6M27-28h6"),
  40:
    fill_path("M-28 0Q-26-34-14-34T-2 0ZM-6 0Q-2-56 10-56T24 0Z") +
    fill_path("M-17-14a3 5 0 016 0a3 5 0 01-6 0M6-24a4 6 0 018 0a4 6 0 01-8 0", "k") +
    line_path("M28-34l5-4 5 4M-36-44l5-4 5 4"),
};

Object.assign(BUILDINGS, {
  43:
    fill_path("M-22 0V-18a22 22 0 0144 0V0Z") +
    line_path("M-30 0H30M0-40V-52M-6-46H6") +
    fill_path("M-6 0V-12H6V0Z", "k"),
  44:
    fill_path("M-26 0V-30h16V0ZM10 0V-40H26V0Z") +
    line_path("M0 0V-34q0-8 8-8M-22-24v4M-15-24v4M15-32v4M21-32v4"),
  46:
    fill_path("M-34 0V-18h7v5h7v-5h7v5h7v-5h7v5h7v-5h7v5h7v-5h7V0Z") +
    fill_path("M-14-18V-40H-4V-18ZM2-18V-50H14V-18Z"),
  48:
    fill_path("M-28 0V-16l12-9v9l12-9v9l12-9V0Z") +
    fill_path("M12 0V-40h9V0Z") +
    line_path("M16-46q7-5 0-10"),
  "41A":
    fill_path("M-34 0Q-26-36 0-38T34 0Z") + fill_path("M-14 0Q-12-20 0-20T14 0Z", "k"),
  56:
    fill_path("M-26 0L0-34 26 0Z") +
    fill_path("M-6 0L0-14 6 0Z", "k") +
    line_path("M0-34v-8"),
});

// Small marks on the land
const GROUND_MARKS = {
  dune: "M-9 0q4-6 9 0q4-6 9 0",
  tree: "M0 5V-1M-5-1a5 6 0 0110 0Z",
  pine: "M0 5V1M-5 1L0-9 5 1Z",
  palm: "M0 6Q-2-1 0-5M0-5q-5-3-7 1M0-5q5-3 7 1M0-5q-1-5-5-4",
  build: "M-6 5V-7H0V5M0 5V-3H6V5M-6 5H6",
  house: "M-5 5V-1L0-6 5-1V5Z",
  grave: "M-3 5V-2a3 3 0 016 0V5M-6 5H6",
  fire: "M0 5Q-5 2-2-2 0-4 0-7 5-1 3 3 2 5 0 5",
  rock: "M-7 5L-3-4 1 0 3-5 7 5Z",
  mono: "M-3 5V-7H3V5Z",
  hive: "M-5 5Q-4-6 0-6T5 5Z",
  tent: "M-7 5L0-6 7 5Z",
  field: "M-7 3H7M-5-1H5M-7 7H7",
};

// Mark used in each domain
const GROUND_TYPES = {
  1: "dune",
  2: "rock",
  3: "rock",
  4: "dune",
  5: "build",
  6: "dune",
  7: "build",
  8: "build",
  9: "house",
  10: "pine",
  11: "pine",
  12: "build",
  13: "rock",
  14: "rock",
  15: "tree",
  16: "build",
  17: "house",
  18: "pine",
  19: "house",
  20: "build",
  21: "build",
  22: "tent",
  23: "tree",
  24: "palm",
  25: "palm",
  26: "build",
  27: "build",
  28: "field",
  29: "tree",
  30: "grave",
  31: "dune",
  32: "tree",
  33: "tree",
  34: "build",
  35: "palm",
  36: "rock",
  37: "fire",
  38: "grave",
  39: "mono",
  40: "hive",
  43: "rock",
  44: "build",
  46: "build",
  48: "build",
  "41A": "rock",
  56: "tent",
};
