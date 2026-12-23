# Battleworld atlas

An unofficial fan map of Battleworld from Marvel's *Secret Wars* (2015). It shows who lives in each domain, which comics are set there and how the story moves across the map.

The site is live at https://sahmed95.github.io/battleworld/.

## Run

There is no build step. Open `index.html` in a browser. The fonts and the 3D view need an internet connection.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page |
| `css/style.css` | Colors and layout |
| `js/config.js` | Settings: sizes, speeds, storage keys, the address of the 3D library |
| `js/helpers.js` | Small functions the other files share |
| `js/data/` | The content: domains, characters, comics, stories, drawings |
| `js/map.js` | The flat map and its camera |
| `js/people.js`, `js/journey.js` | Characters and their journeys |
| `js/comics.js`, `js/shelves.js`, `js/progress.js` | Comics, shelves and the issues you have read |
| `js/story.js` | The main series, issue by issue |
| `js/planet.js` | The 3D view |
| `js/pages.js`, `js/start.js` | Which page to show, and the start of the site |
| `js/search.js`, `js/icons.js`, `js/ground.js`, `js/moon.js`, `js/pair.js`, `js/quiz.js`, `js/report.js` | One feature each |

The files load in the order listed in `index.html`. Each one uses what the files before it define.

## Change the content

- **A domain:** edit its row in `js/data/domains.js`.
- **A character:** edit the row in `js/data/people.js`. The stops of a main character are in `js/data/journeys.js`.
- **The story of a side comic:** edit `js/data/comic_stories.js`. Each stop has a domain, an issue, a sentence without the final period and an emblem.
- **The main series:** edit `js/data/story.js`.

## Sources

The text was put together from online recaps, wikis and reviews, not from the comics themselves. Some details may be wrong. Please open an issue if you find a mistake.

Marvel, Secret Wars and all character names belong to Marvel. The map and the drawings are original.
