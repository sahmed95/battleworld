/* moon.js: move Knowhere around the map */

/** Let Knowhere circle the map */
function set_up_moon() {
  const moon = by_id("moon");

  // Angle and time of the last frame
  let angle = -1.1;
  let last_time = 0;
  let is_held = false;

  // Hold the moon while it is pointed at
  for (const [event_name, value] of [
    ["pointerenter", 1],
    ["pointerleave", 0],
    ["focus", 1],
    ["blur", 0],
  ]) {
    moon.addEventListener(event_name, () => {
      is_held = !!value;
    });
  }
  moon.onclick = () => go_to("knowhere");

  // Move the moon and keep it on screen
  const orbit = (now) => {
    if (
      !is_held &&
      !calm.matches &&
      location.hash !== "#knowhere" &&
      !moon.classList.contains("on")
    ) {
      angle += (Math.min(60, now - last_time) * 2 * Math.PI) / 130000;
    }
    last_time = now;
    if (!by_id("atlas").hidden) {
      const cos_a = Math.cos(angle);
      const sin_a = Math.sin(angle);
      let moon_x = offset_x + (600 + (cos_a < 0 ? 1000 : 780) * cos_a) * scale;
      let moon_y = offset_y + (395 + (sin_a < 0 ? 480 : 900) * sin_a) * scale;
      if (scale < fit_scale() * 1.6) {
        moon_x = Math.max(32, Math.min(map_width - panel_right - 76, moon_x));
        moon_y = Math.max(
          top_space() + 32,
          Math.min(top_space() + view_height() - 32, moon_y),
        );
      }
      moon.style.transform = `translate(${moon_x.toFixed(1)}px,${moon_y.toFixed(1)}px)`;
    }
    requestAnimationFrame(orbit);
  };
  requestAnimationFrame(orbit);
}

set_up_moon();
