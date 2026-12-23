/* start.js: start the page */

// Page has finished its first draw
let booted = false;

resize_map();
route();
booted = true;
draw_ground();

if (/^(#map)?$/.test(location.hash)) {
  play_opening();
} else {
  map_svg.classList.add("set");
}
