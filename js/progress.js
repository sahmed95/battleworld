/* progress.js: keep track of the issues that are read */

// Issues the reader has ticked
let read_issues = {};

try {
  read_issues = JSON.parse(localStorage.getItem(READ_KEY)) || {};
} catch {}

// Split old saved ranges into single issues
for (const key of Object.keys(read_issues)) {
  const split = key.indexOf(" #");
  const title = key.slice(0, split);
  const text = issue_numbers(key.slice(split + 1));
  if (text.length > 1) {
    delete read_issues[key];
    text.forEach((i) => {
      read_issues[title + " #" + i] = 1;
    });
  }
}

/** Link to the video about a comic if there is one */
function comic_video(title) {
  return title === "Secret Wars" ||
    !COMIC_VIDEOS[title] ||
    /from that week|^with/.test(COMIC_VIDEOS[title][1])
    ? ""
    : video_link(COMIC_VIDEOS[title][0], "Video: " + COMIC_VIDEOS[title][1]);
}

/** Mark the covers of the issues that are read */
function mark_read_covers() {
  document.querySelectorAll(".sp").forEach((cover) => {
    const is_read = !!read_issues[cover.dataset.q];
    cover.classList.toggle("got", is_read);
    cover.setAttribute("aria-label", cover.dataset.q + (is_read ? ", read" : ""));
  });
}

/** Save the issues that are read and update the page */
function save_read_issues() {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(read_issues));
  } catch {}
  update_totals();
}

/** Update the totals and the button for the next issue */
function update_totals() {
  update_flags();
  mark_read_covers();

  // Count the issues that are read
  const keys = [
    ...new Set(
      [...document.querySelectorAll("#reading .shelf [data-q]")].map(
        (cover) => cover.dataset.q,
      ),
    ),
  ];
  const n_read = keys.filter((key) => read_issues[key]).length;

  // Show the totals
  by_id("redo").hidden = !n_read;
  by_id("redo").textContent = "Put everything back";
  by_id("count").hidden = !n_read;
  by_id("count").textContent =
    `${n_read} of ${keys.length} issues read. ${FLAG_DOMAINS.filter((domain) => by_id("f" + domain.id).classList.contains("up")).length} of ${FLAG_DOMAINS.length} domains finished.`;

  // Find the next issue to read
  const next_key = MAIN_READING_ORDER.flatMap(([title, issues]) =>
    issue_keys(title, issues).map((key) => [key]),
  ).find((key) => !read_issues[key[0]] && key[0] !== "Secret Wars #0");
  by_id("next").textContent = next_key
    ? is_phone()
      ? next_key[0]
          .replace("Secret Wars", "Next: SW")
          .replace(/^(Thors|Siege)/, "Next: $1")
      : "Read next: " + next_key[0]
    : "List finished";
  by_id("next").hidden = !MAIN_READING_ORDER.some(([title, issues]) =>
    issue_keys(title, issues).some((key) => read_issues[key]),
  );

  // Issue of the story the reader stopped at
  const saved_issue = +(() => {
    try {
      return localStorage.getItem(ISSUE_KEY);
    } catch {}
  })();

  // Offer to continue the story
  if (by_id("next").hidden && saved_issue > 1 && saved_issue < 10) {
    by_id("next").hidden = false;
    by_id("next").textContent = is_phone()
      ? "Story #" + saved_issue
      : "Continue the story, #" + saved_issue;
    by_id("next").onclick = () => go_to("story-" + saved_issue);
    return;
  }

  // Show the next issue on the Reading page
  by_id("next").onclick = () => {
    go_to("reading");
    setTimeout(() => {
      const cover = next_key && document.querySelector(`#core [data-q="${next_key[0]}"]`);
      if (cover) {
        cover.scrollIntoView({
          block: "center",
        });
        pull_out(cover);
      }
    }, 80);
  };
}
