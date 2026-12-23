/* people.js: look up characters and choose their emblems */

// Capitalize the roles
for (const person of PEOPLE) {
  for (const i in person.roles) {
    person.roles[i] = capital(person.roles[i]);
  }
}

/**
 * Find the character with this name in a domain
 *
 * Inputs
 *     text   name or other name
 *     id     id of the domain
 */
function find_person(text, id) {
  const target = simplify_text(text);
  return PEOPLE.find(
    (person) =>
      id in person.roles &&
      [person.name, ...person.other_names].some((name) => simplify_text(name) === target),
  );
}

// Add the characters that only the domains mention
for (const domain of DOMAINS) {
  for (const [name, role] of domain.residents) {
    if (!find_person(name, domain.id) && (/^Baby/.test(name) || !/, | and /.test(name))) {
      const person_known = PEOPLE.find((person) => person.name === name);
      if (person_known) {
        person_known.roles[domain.id] = role;
      } else {
        PEOPLE.push({
          name,
          other_names: [],
          roles: {
            [domain.id]: role,
          },
        });
      }
    }
  }
}

// Sort by name and give each character an address
PEOPLE.sort((first, second) =>
  simplify_text(first.name).localeCompare(simplify_text(second.name)),
);

for (const person of PEOPLE) {
  person.slug = "who-" + simplify_text(person.name).replace(/[^a-z0-9]+/g, "-");
}

/**
 * Turn a list of names into links
 *
 * Inputs
 *     text   names joined by commas and the word and
 *     id     id of the domain
 */
function link_names(text, id) {
  return text
    .split(/(, | and )/)
    .map((name, i) => {
      if (i % 2) {
        return name;
      }
      const person = find_person(name, id);
      return person
        ? `<button class="kin" data-s="${person.slug}">${name}</button>`
        : `<b>${name}</b>`;
    })
    .join("");
}

/** Summarize where a character appears */
function summary_of(person) {
  // Count the versions of the character
  const n_versions = Object.keys(person.roles).length;
  const lines = [];
  if (n_versions) {
    lines.push(
      n_versions > 1
        ? `${n_versions} versions`
        : find_domain(Object.keys(person.roles)[0]).name,
    );
  }

  // Count the domains on the journey
  const n_places = person.journey
    ? new Set(person.journey.map((stop) => stop[0])).size
    : 0;
  if (n_places > 1) {
    lines.push(`travels to ${n_places} domains`);
  }
  return lines.join(", ");
}

/** Choose an emblem from a role */
function emblem_for_role(person, role) {
  return (
    (ROLE_EMBLEMS.find(([pattern]) => new RegExp(pattern.source, "i").test(role)) ||
      [])[1] ||
    PERSON_EMBLEMS[person.name] ||
    "team"
  );
}

/** Choose the emblem of a character or a comic */
function emblem_of(person) {
  return person.comic
    ? person.lead
      ? emblem_of(person.lead)
      : "scroll"
    : PERSON_EMBLEMS[person.name] ||
        emblem_for_role(person, Object.values(person.roles)[0] || "");
}
