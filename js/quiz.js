/* quiz.js: the quiz about where the reader would live */

// Answers so far
let answers = [];

/** Open the quiz about where the reader would live */
function show_quiz() {
  clear_map();
  clear_selection();
  answers = [];
  const panel = by_id("panel");
  panel.style.setProperty("--c", "var(--o)");
  panel.innerHTML =
    '<div class="top"><h2>Where would you live?</h2><button id="mo">More</button><button id="x" aria-label="Close">×</button></div><section id="qz" aria-live="polite"></section>';
  open_panel(true);
  if (is_phone()) {
    by_id("mo").click();
  }
  by_id("x").onclick = () => go_to("map");
  ask_question();
}

/** Ask the next question or show the result */
function ask_question() {
  const n_answers = answers.length;
  const box = by_id("qz");
  by_id("panel").scrollTop = 0;

  // Ask the next question
  if (n_answers < QUESTIONS.length) {
    const [question, options] = QUESTIONS[n_answers];
    box.innerHTML =
      `<p class="plain">Question ${n_answers + 1} of ${QUESTIONS.length}</p>` +
      `<h3>${question}</h3>` +
      `<div class="opts">` +
      options.map(([text, key]) => `<button data-k="${key}">${text}</button>`).join("") +
      `</div>` +
      (n_answers ? '<button class="kin" data-k="back">Back</button>' : "");
    return;
  }

  // Weight of each question
  const weights = [2.2, 1.6, 2, 1.5, 1.4];

  // Score every domain
  const ranking = Object.entries(HOME_TRAITS)
    .map(([id, traits]) => [
      find_domain(id),
      answers.reduce(
        (total, answer, j) =>
          total +
          (traits.includes(answer)
            ? weights[j]
            : j === 1
              ? -Math.abs(answer - traits.match(/\d/)[0]) * 0.5
              : 0),
        0,
      ),
    ])
    .sort((first, second) => second[1] - first[1]);

  // Best domain and its first comic
  const domain = ranking[0][0];
  const comic = COMICS.find((comic) => comic.title === domain.comics[0][0]);

  // Write the result
  box.innerHTML =
    `<p class="plain">You would live in</p>` +
    `<h3 class="won">${domain.name}</h3>` +
    `<svg class="g wonart" viewBox="-44 -62 88 68" style="--hc:${color_var(domain.color)}" aria-hidden="true">` +
    (BUILDINGS[domain.id]
      ? icon_svg(domain.id, "model")
      : '<circle cy="-28" r="26" class="f"/><circle cx="-8" cy="-36" r="6"/><circle cx="9" cy="-20" r="4"/>') +
    `</svg>` +
    `<p>${domain.about}</p>` +
    `<p>` +
    `<b>Read first:</b> <i>${domain.comics[0][0]}</i>, ${domain.comics[0][1].split(", ")[0]}.${comic ? " " + comic.pitch : ""}</p>` +
    `<div class="act">` +
    `<button data-s="${domain.slug}">See it on the map</button>` +
    (comic ? `<button data-s="${comic.slug}">Follow the comic</button>` : "") +
    `</div>` +
    `<p>Your second choice would be <button class="kin" data-s="${ranking[1][0].slug}">${ranking[1][0].name}</button>.</p>` +
    `<button class="kin" data-k="again">Start again</button>`;

  // Show the domain on the map
  if (domain.shape) {
    highlight([domain.id]);
    fly_to(domain.shape.x, domain.shape.y, is_phone() ? 0.7 : 1);
  }
}

// Record an answer
by_id("panel").addEventListener(
  "click",
  (event) => {
    const button = event.target.closest("#qz button");
    if (!button) {
      return;
    }
    event.stopImmediatePropagation();
    const k = button.dataset.k;
    if (button.dataset.s) {
      return go_to(button.dataset.s);
    }
    if (k === "back") {
      answers.pop();
    } else if (k === "again") {
      answers = [];
      highlight(null);
    } else {
      answers.push(k);
    }
    ask_question();
  },
  true,
);

/** Add the button that opens the quiz */
function set_up_quiz_button() {
  const button = document.createElement("button");
  button.id = "quiz";
  button.textContent = is_phone() ? "Quiz" : "Where would you live?";
  button.onclick = () => go_to("home");
  by_id("mood").after(button);
}

set_up_quiz_button();
