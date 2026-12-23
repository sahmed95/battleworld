/* config.js: settings for the whole site */

// Series names and storage keys
const MAIN_SERIES = "Secret Wars ";
const READ_KEY = "battleworld-read";
const ISSUE_KEY = "battleworld-issue";
const WELCOME_KEY = "battleworld-met";
const ICON_KEY = "battleworld-icons";

// Domains with special rules
const DOOMSTADT = 19;
const SHIELD = 41;
const KNOWHERE = "57";

// Widest screen that counts as a phone in pixels
const PHONE_WIDTH = 900;

// Center of the flat map in map units
const MAP_CENTER = [600, 580];

// Largest scale of the flat map
const ZOOM_MAX = 3.6;

// Length of a camera move and a journey leg and a pair step in milliseconds
const CAMERA_MS = 480;
const TRIP_MS = 2400;
const PAIR_TRIP_MS = 2200;

// Radius of the globe and of the flat map wrapped around it
const GLOBE_RADIUS = 300;
const FLAT_RADIUS = 405;

// Two copies of the 3D library in case one is down
const THREE_URLS = [
  "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
  "https://unpkg.com/three@0.160.0/build/three.min.js",
];

// Icon sets with their names
const ICON_SETS = [
  ["drawn", "Drawings"],
  ["stamp", "Stamps"],
  ["model", "Models"],
];
