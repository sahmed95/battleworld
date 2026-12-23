/* report.js: the dialog for reporting a mistake */

/** Add the dialog for reporting a mistake */
function set_up_report() {
  // Dialog
  const dialog = document.createElement("dialog");
  dialog.id = "rp";
  dialog.className = "paper";
  document.body.append(dialog);

  // Repository of the site when it runs on GitHub Pages
  const site_match = location.hostname.match(/^([\w-]+)\.github\.io$/);
  const repo =
    site_match &&
    `${site_match[1]}/${location.pathname.split("/")[1] || location.hostname}`;

  // Name of the page on screen
  const page_name = () =>
    document.body.dataset.v === "reading"
      ? "Reading page"
      : document.body.dataset.v === "index"
        ? "Index"
        : (by_id("panel").querySelector("h2")?.textContent || "Map") +
          (traveler && stop >= 0 ? ", stop " + (stop + 1) : "");
  const open_dialog = () => {
    // Write the dialog
    const page = page_name();
    dialog.innerHTML =
      `<form method="dialog">` +
      `<h2>Report a mistake</h2>` +
      `<p>Page: <b>` +
      `</b>` +
      `</p>` +
      `<label for="rt">What is wrong, and how do you know?</label>` +
      `<textarea id="rt" rows="5" placeholder="The fight happens in #8, not #7. Page 12.">` +
      `</textarea>` +
      `<p class="plain">` +
      (repo
        ? "This opens GitHub with your text filled in. You need a free account there, and you can check it before you post."
        : "Copy your text and send it to whoever shared this page with you.") +
      `</p>` +
      `<div class="act">` +
      (repo ? '<a id="rs" target="_blank" rel="noopener">Open GitHub</a>' : "") +
      `<button type="button" id="rc">Copy</button>` +
      `<button value="x">Close</button>` +
      `</div>` +
      `</form>`;
    dialog.querySelector("b").textContent = page;
    const text_box = by_id("rt");
    const report_text = () => `Battleworld atlas, ${page}\n\n${text_box.value.trim()}`;

    // Fill in the link to GitHub
    const github_link = by_id("rs");
    const update_link = () => {
      if (github_link) {
        github_link.href = `https://github.com/${repo}/issues/new?title=${encodeURIComponent("Mistake: " + page)}&body=${encodeURIComponent(report_text())}`;
      }
    };
    update_link();
    text_box.oninput = update_link;

    // Copy the text
    by_id("rc").onclick = async () => {
      try {
        await navigator.clipboard.writeText(report_text());
        by_id("rc").textContent = "Copied";
      } catch {
        text_box.value = report_text();
        text_box.select();
        by_id("rc").textContent = "Select and copy";
      }
    };
    dialog.showModal();
    text_box.focus();
  };

  // Open the dialog from any report button
  document.addEventListener("click", (event) => {
    if (event.target.closest(".rep")) {
      open_dialog();
    }
  });

  // Add a button to the footer
  document
    .querySelector("footer .in")
    .insertAdjacentHTML(
      "beforeend",
      '<p><button class="rep">Report a mistake</button></p>',
    );
}

set_up_report();
