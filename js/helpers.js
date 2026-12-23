/* helpers.js: small functions shared by the other files */

/** Link to a video tour of the domains */
function tour_link() {
  return video_link("fV3aGLl2qwI", "Tour of the domains");
}

/** Return the page element with this id */
function by_id(i) {
  return document.getElementById(i);
}

/** Find a domain by its address or its id */
function find_domain(key) {
  return DOMAINS.find((domain) => domain.slug === key || String(domain.id) === key);
}

/** Return a map color from the style sheet */
function color_var(name) {
  return `var(--${name})`;
}

/** Capitalize the first letter */
function capital(text) {
  return text[0].toUpperCase() + text.slice(1);
}

/** Test for a small screen */
function is_phone() {
  return innerWidth <= PHONE_WIDTH;
}

// Reader asked for reduced motion
const calm = matchMedia("(prefers-reduced-motion:reduce)");

/** List the issues in a text such as "#1-4" */
function issue_numbers(text) {
  const numbers = [];
  for (const match of text.split(", ")[0].matchAll(/#(\d+\/\d+|\d+)(?:-(\d+))?/g)) {
    if (match[2]) {
      for (let i = +match[1]; i <= +match[2]; i++) {
        numbers.push(String(i));
      }
    } else {
      numbers.push(match[1]);
    }
  }
  return numbers;
}

/** List the issues of a series as "Title #n" */
function issue_keys(title, text) {
  return issue_numbers(text).map((number) => title + " #" + number);
}

/** Link to a YouTube video */
function video_link(id, text) {
  return `<a class="yt" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${text}</a>`;
}

/** Link to a YouTube search */
function video_search_link(query, text) {
  return `<a class="yt" href="https://www.youtube.com/results?search_query=${encodeURIComponent(query)}" target="_blank" rel="noopener">${text}</a>`;
}

/** Reduce a name to plain lowercase words */
function simplify_text(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’'.]/g, "")
    .replace(/-/g, " ")
    .replace(/^the /, "");
}
