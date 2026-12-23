/* planet.js: the 3D view of the map */

// --------------------------------------------------------------------------
// Button and library
// --------------------------------------------------------------------------

// Places on the far side of the planet
const FAR_PLACES = ["43", "44", "46", "48", "41A", "56"];

// State of the 3D view
let planet_on = false;
let planet = null;

/** Test whether the planet is on screen */
function planet_is_on() {
  return planet_on && document.body.dataset.v === "atlas";
}

/** Test whether the story is open */
function in_story() {
  return document.body.dataset.h === "story";
}

// Box that holds the globe and its pins
const globe_box = document.createElement("div");

globe_box.id = "globe";
globe_box.hidden = true;

globe_box.innerHTML =
  '<div id="gl"></div><svg id="gp2" viewBox="-26 -68 52 70" aria-hidden="true"><path d="M0 0C-5-13-24-19-24-40a24 24 0 0148 0C24-19 5-13 0 0Z"/><path class="ge" transform="translate(0 -40) scale(1.25)"/></svg><b id="gc"></b><svg id="gp" viewBox="-26 -68 52 70" aria-hidden="true"><path d="M0 0C-5-13-24-19-24-40a24 24 0 0148 0C24-19 5-13 0 0Z"/><path id="ge" transform="translate(0 -40) scale(1.25)"/></svg>';

by_id("svg").after(globe_box);

// Button that switches the view
const view_button = document.createElement("button");

view_button.id = "g3";
view_button.textContent = "3D";
view_button.setAttribute("aria-label", "Show the map as a planet");
document.querySelector(".zoom").prepend(view_button);

/** Load the 3D library from the first address that works */
function load_three() {
  return new Promise((resolve, reject) => {
    const try_url = (i) => {
      if (!THREE_URLS[i]) {
        return reject(Error("three"));
      }
      const slug = document.createElement("script");
      slug.src = THREE_URLS[i];
      slug.onload = () => (window.THREE ? resolve(window.THREE) : try_url(i + 1));
      slug.onerror = () => try_url(i + 1);
      document.head.append(slug);
    };
    try_url(0);
  });
}

/** Switch between the flat map and the planet */
function switch_view(is_on) {
  planet_on = is_on;
  document.body.classList.toggle("g3", is_on);
  view_button.textContent = is_on ? "Flat" : "3D";
  view_button.setAttribute(
    "aria-label",
    is_on ? "Show the flat map" : "Show the map as a planet",
  );
  if (planet) {
    planet.wake(true);
  }
}

// Load the library on the first press
view_button.onclick = async () => {
  if (planet_on) {
    return switch_view(false);
  }
  hide_welcome();
  if (!planet) {
    view_button.disabled = true;
    view_button.textContent = "...";
    try {
      await load_three();
      planet = build_planet();
    } catch (event) {
      console.error(event);
      view_button.textContent = "3D";

      // Say when the view did not load
      view_button.disabled = false;
      const notice = document.createElement("p");
      notice.className = "g3no";
      notice.setAttribute("role", "status");
      notice.textContent =
        "The 3D view didn’t load. It needs an internet connection and a browser with 3D graphics.";
      view_button.closest(".view").append(notice);
      setTimeout(() => notice.remove(), 6000);
      return;
    }
    view_button.disabled = false;
  }
  switch_view(true);
};

/**
 * Build the planet once the library has loaded
 *
 * Outputs
 *     functions that wake the planet and move its camera
 */
function build_planet() {
  // Read a color from the style sheet
  const read_color = (name) =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--" + name)
      .trim();
  const vec = (x, y, z) => new THREE.Vector3(x, y, z);

  // --------------------------------------------------------------------------
  // Scene
  // --------------------------------------------------------------------------

  // Scene and camera and light
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  globe_box.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 20, 6000);
  scene.background = new THREE.Color("#08211e");
  scene.add(new THREE.AmbientLight("#fff", 2));
  const light = new THREE.DirectionalLight("#fff", 1.35);
  light.position.set(-300, 420, 500);
  cam.add(light);
  scene.add(cam);

  // Sea
  const sea = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS, 160, 110),
    new THREE.MeshLambertMaterial({
      color: "#0e4b43",
    }),
  );
  scene.add(sea);

  // Stars
  const values = [];
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 650; i++) {
    const sphere_z = random() * 2 - 1;
    const angle = random() * 6.283;
    const ring = Math.sqrt(1 - sphere_z * sphere_z);
    values.push(
      ring * Math.cos(angle) * 3200,
      sphere_z * 3200,
      ring * Math.sin(angle) * 3200,
    );
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(values, 3));
  scene.add(
    new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: "#ece6d2",
        size: 2,
        sizeAttenuation: false,
      }),
    ),
  );

  // Direction of a point at offset dx and dy from the map center
  const flat_direction = (dx, dy) => {
    const distance = Math.hypot(dx, dy) || 1e-6;
    const angle = distance / FLAT_RADIUS;
    const ratio = Math.sin(angle) / distance;
    return vec(dx * ratio, -dy * ratio, Math.cos(angle));
  };
  const far_turns = {};

  // Turn the far side places and keep north up
  FAR_PLACES.forEach((id, i) => {
    const angle = (i * Math.PI) / 3 + 0.5;
    const distance = 2.35;
    far_turns[id] = new THREE.Quaternion().setFromUnitVectors(
      vec(0, 0, 1),
      vec(
        Math.sin(distance) * Math.cos(angle),
        Math.sin(distance) * Math.sin(angle) * 0.8,
        Math.cos(distance),
      ).normalize(),
    );
    const normal = vec(0, 0, 1).applyQuaternion(far_turns[id]);
    const up = vec(0, 1, 0).applyQuaternion(far_turns[id]);
    const north = vec(0, 1, 0).addScaledVector(normal, -normal.y).normalize();
    far_turns[id].premultiply(new THREE.Quaternion().setFromUnitVectors(up, north));
  });

  // Direction of a map point from the center of the planet
  const direction_of = (domain, x, y) =>
    far_turns[domain.id]
      ? flat_direction(x - domain.shape.x, y - domain.shape.y).applyQuaternion(
          far_turns[domain.id],
        )
      : flat_direction(x - MAP_CENTER[0], y - MAP_CENTER[1]);

  // Direction of the building
  const building_direction = (domain) =>
    domain.id === SHIELD
      ? direction_of(domain, 610, 962)
      : direction_of(domain, domain.shape.x, domain.shape.y);

  // Height of the land above the sea
  const land_height = (domain) =>
    domain.id === SHIELD
      ? 36
      : domain.id === DOOMSTADT
        ? 27
        : 12 + ((parseInt(domain.id) * 7) % 4) * 3;

  // Mesh from lists of numbers
  const mesh = (positions, normals, indices, material) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    if (normals) {
      geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    }
    if (indices) {
      geometry.setIndex(indices);
    }
    return new THREE.Mesh(geometry, material);
  };

  // Materials for the outlines and the coast rings
  const outline_material = new THREE.MeshBasicMaterial({
    color: "#15211e",
    side: THREE.DoubleSide,
  });
  const coast_rings = [
    [27, "#24675d", 0.6],
    [25.5, "#0e4b43", 1],
    [19, "#2c7468", 1.4],
    [17.5, "#0e4b43", 1.8],
    [11, "#3a8779", 2.2],
    [9.5, "#0e4b43", 2.6],
  ].map(([width, color, height]) => [
    width,
    new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
    }),
    height,
  ]);

  // Ribbon of half width w along an outline
  const band = (domain, outline, half_width, height, material) => {
    const n_points = outline.length;
    const positions = [];
    const indices = [];
    for (let i = 0; i < n_points; i++) {
      const before = outline[(i + n_points - 1) % n_points];
      const after = outline[(i + 1) % n_points];
      const length = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1;
      const normal_x = (-(after[1] - before[1]) / length) * half_width;
      const normal_y = ((after[0] - before[0]) / length) * half_width;
      for (const side of [1, -1]) {
        const edge = direction_of(
          domain,
          outline[i][0] + normal_x * side,
          outline[i][1] + normal_y * side,
        ).multiplyScalar(GLOBE_RADIUS + height);
        positions.push(edge.x, edge.y, edge.z);
      }
      const row = i * 2;
      const row_next = ((i + 1) % n_points) * 2;
      indices.push(row, row + 1, row_next, row_next, row + 1, row_next + 1);
    }
    return mesh(positions, null, indices, material);
  };

  // Picture of a drawing for a sprite
  const icon_texture = (id, icon_set, color) =>
    new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 288;
        canvas.height = 252;
        canvas.getContext("2d").drawImage(image, 0, 0, 288, 252);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        resolve(texture);
      };
      image.onerror = () => resolve(null);
      image.src =
        "data:image/svg+xml," +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="252" viewBox="-48 -78 96 84">` +
            `<style>path{fill:none;stroke:#15211e;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}.f{fill:#ece6d2}.k{fill:#15211e}</style>${icon_svg(id, icon_set, color)}</svg>`,
        );
    });

  // --------------------------------------------------------------------------
  // Land
  // --------------------------------------------------------------------------

  // Coast rings and pieces of land
  const coast_group = new THREE.Group();
  const ring_vertices = [];
  scene.add(coast_group);
  const lands = placed.map((domain, index) => {
    // Outline with a point at least every 22 units
    const corners = [
      ...domain.shape.outline.matchAll(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g),
    ].map((match) => [+match[1], +match[2]]);
    const outline = [];
    corners.forEach((point, i) => {
      const point_next = corners[(i + 1) % corners.length];
      const length = Math.hypot(point_next[0] - point[0], point_next[1] - point[1]);
      if (length < 0.5) {
        return;
      }
      const n_steps = Math.ceil(length / 22);
      for (let j = 0; j < n_steps; j++) {
        outline.push([
          point[0] + ((point_next[0] - point[0]) * j) / n_steps,
          point[1] + ((point_next[1] - point[1]) * j) / n_steps,
        ]);
      }
    });

    // Colors and materials
    const height = land_height(domain);
    const group = new THREE.Group();
    const color = new THREE.Color(read_color(domain.color));
    const top_material = new THREE.MeshLambertMaterial({
      color: color.clone(),
    });
    const wall_material = new THREE.MeshLambertMaterial({
      color: color.clone().multiplyScalar(0.5),
      side: THREE.DoubleSide,
    });

    // Cut the top into small triangles that follow the curve
    const points = outline.map((point) => point);
    const midpoints = new Map();
    const midpoint = (a, b) => {
      const key = a < b ? a + "_" + b : b + "_" + a;
      if (!midpoints.has(key)) {
        midpoints.set(key, points.length);
        points.push([
          (points[a][0] + points[b][0]) / 2,
          (points[a][1] + points[b][1]) / 2,
        ]);
      }
      return midpoints.get(key);
    };
    const side_length = (a, b) =>
      Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]);
    const triangles = [];
    const split_triangle = (a, b, c, depth) => {
      const lengths = [side_length(a, b), side_length(b, c), side_length(c, a)];
      const longest = Math.max(...lengths);
      if (longest < 30 || depth > 9) {
        triangles.push(a, b, c);
        return;
      }
      if (lengths[0] === longest) {
        const middle = midpoint(a, b);
        split_triangle(a, middle, c, depth + 1);
        split_triangle(middle, b, c, depth + 1);
      } else if (lengths[1] === longest) {
        const middle = midpoint(b, c);
        split_triangle(a, b, middle, depth + 1);
        split_triangle(a, middle, c, depth + 1);
      } else {
        const middle = midpoint(c, a);
        split_triangle(a, b, middle, depth + 1);
        split_triangle(middle, b, c, depth + 1);
      }
    };
    for (const triangle of THREE.ShapeUtils.triangulateShape(
      outline.map((point) => new THREE.Vector2(...point)),
      [],
    )) {
      split_triangle(...triangle, 0);
    }

    // Positions and normals of the top
    const directions = points.map((point) => direction_of(domain, ...point));
    const top_positions = directions.flatMap((direction) => [
      direction.x * (GLOBE_RADIUS + height),
      direction.y * (GLOBE_RADIUS + height),
      direction.z * (GLOBE_RADIUS + height),
    ]);
    const top_normals = directions.flatMap((direction) => [
      direction.x,
      direction.y,
      direction.z,
    ]);

    // Turn every triangle outward
    for (let i = 0; i < triangles.length; i += 3) {
      const [corner_a, corner_b, corner_c] = [
        directions[triangles[i]],
        directions[triangles[i + 1]],
        directions[triangles[i + 2]],
      ];
      if (
        corner_b
          .clone()
          .sub(corner_a)
          .cross(corner_c.clone().sub(corner_a))
          .dot(corner_a) < 0
      ) {
        const swap = triangles[i + 1];
        triangles[i + 1] = triangles[i + 2];
        triangles[i + 2] = swap;
      }
    }
    const top_mesh = mesh(top_positions, top_normals, triangles, top_material);
    top_mesh.userData.domain = domain;
    group.add(top_mesh);

    // Wall from the top down into the sea
    const wall_positions = [];
    const wall_triangles = [];
    outline.forEach((point, i) => {
      const direction = directions[i];
      wall_positions.push(
        direction.x * (GLOBE_RADIUS + height),
        direction.y * (GLOBE_RADIUS + height),
        direction.z * (GLOBE_RADIUS + height),
        direction.x * (GLOBE_RADIUS - 14),
        direction.y * (GLOBE_RADIUS - 14),
        direction.z * (GLOBE_RADIUS - 14),
      );
      const j = i * 2;
      const k_next = ((i + 1) % outline.length) * 2;
      wall_triangles.push(j, j + 1, k_next, k_next, j + 1, k_next + 1);
    });
    const wall = mesh(wall_positions, null, wall_triangles, wall_material);
    wall.geometry.computeVertexNormals();
    wall.userData.domain = domain;
    group.add(wall);

    // Bottom that shows when the land breaks away
    const underside = mesh(
      directions.flatMap((direction) => [
        direction.x * (GLOBE_RADIUS - 14),
        direction.y * (GLOBE_RADIUS - 14),
        direction.z * (GLOBE_RADIUS - 14),
      ]),
      directions.flatMap((direction) => [-direction.x, -direction.y, -direction.z]),
      triangles.slice().reverse(),
      wall_material,
    );
    underside.visible = false;
    group.add(underside);
    group.add(band(domain, outline, 1.5, height + 0.5, outline_material));

    // Collect the coast rings of every domain
    coast_rings.forEach(([half_width, material, height], i) => {
      const geometry = band(domain, outline, half_width, height, material).geometry;
      const rim = (ring_vertices[i] ??= [[], []]);
      const n_before = rim[0].length / 3;
      for (const v of geometry.attributes.position.array) {
        rim[0].push(v);
      }
      for (const v of geometry.index.array) {
        rim[1].push(v + n_before);
      }
    });

    // State of the piece of land
    const land = {
      domain,
      group,
      underside,
      top_material,
      wall_material,
      color,
      height,
      direction: building_direction(domain),
      lift: 0,
      lift_target: 0,
      dim: 0,
      dim_target: 0,
    };
    land.icon_size = Math.max(30, Math.min(60, domain.shape.radius * 0.92));

    // Direction and spin when the land breaks away
    const pseudo_random = (frequency, factor) => {
      const value = Math.sin((index + 1) * frequency) * factor;
      return value - Math.floor(value);
    };
    land.drift = 70 + pseudo_random(12.9, 437) * 300;
    land.spin_axis = vec(
      pseudo_random(3.1, 91) - 0.5,
      pseudo_random(7.7, 53) - 0.5,
      pseudo_random(5.3, 77) - 0.5,
    ).normalize();
    land.spin_angle = (pseudo_random(9.1, 61) - 0.5) * 3;
    scene.add(group);

    // Name label
    const label = document.createElement("button");
    label.tabIndex = -1;
    label.style.setProperty("--h", read_color(domain.color));
    label.innerHTML = domain.label.replace("|", "<br>");
    label.onclick = () => go_to(domain.slug);
    by_id("gl").append(label);
    land.label = label;
    land.rank = ([DOOMSTADT, SHIELD].includes(domain.id) ? 900 : 0) + domain.shape.radius;
    return land;
  });

  // Add the coast rings as six meshes
  ring_vertices.forEach(([ring_part, i], ring) =>
    coast_group.add(mesh(ring_part, null, i, coast_rings[ring][1])),
  );

  // --------------------------------------------------------------------------
  // Icons
  // --------------------------------------------------------------------------

  // Materials of the models
  const model_materials = {
    bone: new THREE.MeshLambertMaterial({
      color: "#ece6d2",
    }),
    ink: new THREE.MeshLambertMaterial({
      color: "#15211e",
    }),
    line: new THREE.LineBasicMaterial({
      color: "#15211e",
    }),
  };

  /** Build a solid model from a drawing */
  function build_model(id, land_color) {
    // Vertices by material and the edge lines
    const vertices = {
      bone: [],
      side: [],
      ink: [],
    };
    const edges = [];
    const parts = drawing_parts(id);
    let front_offset = 0;

    // Collect the triangles of a geometry
    const collect = (geometry, material_of, offset) => {
      const flat_geometry = geometry.index ? geometry.toNonIndexed() : geometry;
      const positions = flat_geometry.attributes.position.array;
      const normals = flat_geometry.attributes.normal.array;
      for (let i = 0; i < positions.length / 3; i++) {
        const material =
          typeof material_of === "string" ? material_of : material_of(i, flat_geometry);
        vertices[material].push(
          positions[i * 3],
          positions[i * 3 + 1],
          positions[i * 3 + 2] + offset,
          normals[i * 3],
          normals[i * 3 + 1],
          normals[i * 3 + 2],
        );
      }
    };

    // Build each part of the drawing
    parts.forEach((part, i) => {
      const element = parts.elements[i];
      const segments = part.path.split(/(?=M)/);
      for (const segment of segments) {
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", segment);
        const length = path.getTotalLength();
        if (length < 1) {
          continue;
        }

        // Sample the path
        let points = [];
        const n_samples = Math.ceil(length / 0.8);
        for (let k = 0; k <= n_samples; k++) {
          const point = path.getPointAtLength((length * k) / n_samples);
          points.push([point.x, -point.y]);
        }
        const simplify = (start, end) => {
          let distance_max = 0;
          let farthest = -1;
          const [first, last] = [points[start], points[end]];
          const length = Math.hypot(last[0] - first[0], last[1] - first[1]);
          for (let k = start + 1; k < end; k++) {
            const distance =
              length < 0.01
                ? Math.hypot(points[k][0] - first[0], points[k][1] - first[1])
                : Math.abs(
                    (last[0] - first[0]) * (first[1] - points[k][1]) -
                      (first[0] - points[k][0]) * (last[1] - first[1]),
                  ) / length;
            if (distance > distance_max) {
              distance_max = distance;
              farthest = k;
            }
          }
          return distance_max > 0.32
            ? [...simplify(start, farthest), ...simplify(farthest, end)]
            : [points[start]];
        };
        const corners = [...simplify(0, points.length - 1), points.at(-1)];

        // Pull a filled shape forward
        if (part.kind) {
          const shape = new THREE.Shape(
            corners.map((point) => new THREE.Vector2(...point)),
          );
          const depth = part.kind === "k" ? 1.2 : 12;
          const geometry = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: false,
          });
          const side_start = geometry.groups[1].start;
          if (part.kind === "f") {
            front_offset += 0.35;
          }
          const offset = part.kind === "k" ? 6 + front_offset : -6 + front_offset;
          collect(
            geometry,
            part.kind === "k" ? "ink" : (i) => (i < side_start ? "bone" : "side"),
            offset,
          );
          if (part.kind === "f") {
            const edge_values = new THREE.EdgesGeometry(geometry, 28).attributes.position
              .array;
            for (let k = 0; k < edge_values.length; k += 3) {
              edges.push(edge_values[k], edge_values[k + 1], edge_values[k + 2] + offset);
            }
          }
        } else {
          // Build a line from thin boxes
          for (let k = 1; k < corners.length; k++) {
            const [start, end] = [corners[k - 1], corners[k]];
            const length_side = Math.hypot(end[0] - start[0], end[1] - start[1]);
            const geometry = new THREE.BoxGeometry(length_side + 1.6, 2, 2);
            geometry.rotateZ(Math.atan2(end[1] - start[1], end[0] - start[0]));
            geometry.translate((start[0] + end[0]) / 2, (start[1] + end[1]) / 2, 0);
            collect(geometry, "ink", part.is_inside ? 6.4 + front_offset : 0);
          }
        }
      }
    });

    // Join everything into one group
    const model = new THREE.Group();
    const side_material = new THREE.MeshLambertMaterial({
      color: land_color.clone().lerp(new THREE.Color("#15211e"), 0.45),
    });
    for (const [material, values] of Object.entries(vertices)) {
      if (!values.length) {
        continue;
      }
      const mesh_geometry = new THREE.BufferGeometry();
      const buffer = new THREE.InterleavedBuffer(new Float32Array(values), 6);
      mesh_geometry.setAttribute(
        "position",
        new THREE.InterleavedBufferAttribute(buffer, 3, 0),
      );
      mesh_geometry.setAttribute(
        "normal",
        new THREE.InterleavedBufferAttribute(buffer, 3, 3),
      );
      model.add(
        new THREE.Mesh(
          mesh_geometry,
          material === "side" ? side_material : model_materials[material].clone(),
        ),
      );
    }
    const edge_geometry = new THREE.BufferGeometry();
    edge_geometry.setAttribute("position", new THREE.Float32BufferAttribute(edges, 3));
    model.add(new THREE.LineSegments(edge_geometry, model_materials.line.clone()));
    model.children.forEach((child) => {
      child.base = child.material.color.clone();
    });
    return model;
  }

  /** Add the icons of the current set to the planet */
  function add_icons() {
    const icon_set = icons.globe;
    for (const land of lands) {
      // Leave the Shield without a model
      if (land.domain.id === SHIELD && icon_set === "model") {
        if (land.sprite) {
          land.group.remove(land.sprite);
        }
        land.model = null;
        land.sprite = null;
        continue;
      }

      // Remove the old icon
      if (land.sprite) {
        land.group.remove(land.sprite);
        land.sprite.material.map.dispose();
        land.sprite.material.dispose();
        land.sprite = null;
      }
      if (land.model) {
        land.group.remove(land.model);
        land.model.children.forEach((child) => {
          child.geometry.dispose();
          child.material.dispose();
        });
        land.model = null;
      }
      if (!BUILDINGS[land.domain.id]) {
        continue;
      }

      // Add the new icon
      if (icon_set === "model") {
        const model = build_model(land.domain.id, land.color);
        model.scale.setScalar(land.icon_size / 74);
        model.position.copy(land.direction).multiplyScalar(GLOBE_RADIUS + land.height);
        land.group.add(model);
        land.model = model;
      } else {
        icon_texture(land.domain.id, icon_set, read_color(land.domain.color)).then(
          (texture) => {
            if (!texture || icons.globe !== icon_set || land.sprite) {
              return;
            }
            const sprite = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: false,
                depthWrite: false,
              }),
            );
            sprite.center.set(0.5, 0.07);
            sprite.scale.set((land.icon_size * 96) / 84, land.icon_size, 1);
            sprite.position
              .copy(land.direction)
              .multiplyScalar(GLOBE_RADIUS + land.height + 0.5);
            land.group.add(sprite);
            land.sprite = sprite;
            wake(true);
          },
        );
      }
    }
    wake(true);
  }

  // Reused by the loop
  const basis = new THREE.Matrix4();
  const inverse_turn = new THREE.Quaternion();
  const screen_right = vec(0, 0, 0);
  const screen_up = vec(0, 0, 0);

  /** Keep a model upright on the screen while it leans with the ground */
  function stand_model(land) {
    screen_right.setFromMatrixColumn(cam.matrixWorld, 0);
    screen_up.setFromMatrixColumn(cam.matrixWorld, 1);

    // Blend the screen direction with the ground
    const normal = land.direction;
    const up = screen_up.clone().multiplyScalar(0.8).add(normal);
    up.addScaledVector(screen_right, -normal.dot(screen_right) * 0.6).normalize();
    const facing = cam.position
      .clone()
      .addScaledVector(normal, -GLOBE_RADIUS)
      .normalize();
    facing.addScaledVector(up, -facing.dot(up)).normalize().applyAxisAngle(up, -0.45);
    const side = up.clone().cross(facing);

    // Turn the model
    basis.makeBasis(side, up, facing);
    land.model.quaternion.setFromRotationMatrix(basis);
    if (land.is_apart) {
      land.model.quaternion.premultiply(
        inverse_turn.copy(land.group.quaternion).invert(),
      );
    }
  }
  const earth_texture = (() => {
    // Paint the sea and the land
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const context = canvas.getContext("2d");
    context.fillStyle = "#7da0b4";
    context.fillRect(0, 0, 2048, 1024);
    context.lineWidth = 5;
    context.lineJoin = "round";
    context.strokeStyle = "#15211e";
    CONTINENTS.forEach((outline, index) => {
      context.beginPath();
      outline.forEach(([lon, lat]) =>
        context.lineTo(((lon + 180) / 360) * 2048, ((90 - lat) / 180) * 1024),
      );
      context.closePath();
      context.fillStyle = index > 5 ? "#ece6d2" : "#96a354";
      context.fill();
      context.stroke();
    });
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  })();

  // --------------------------------------------------------------------------
  // Earth and the moon
  // --------------------------------------------------------------------------

  // Hidden copy of Earth
  const make_earth = (radius, rotation) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 64, 44),
      new THREE.MeshLambertMaterial({
        map: earth_texture,
      }),
    );
    mesh.rotation.y = rotation;
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  };

  // Two Earths for the crash and one for the ending
  const earth_1 = make_earth(150, -0.6);
  const earth_2 = make_earth(150, 1.7);
  const earth_3 = make_earth(270, -0.5);
  [earth_1, earth_2, earth_3].forEach((earth) => {
    earth.rotation.x = 0.5;
  });

  // Flash of the crash
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 28),
    new THREE.MeshBasicMaterial({
      color: "#f7f3e4",
      transparent: true,
    }),
  );
  flash.visible = false;
  scene.add(flash);

  // Battlements on the Shield
  const shield = lands.find((land) => land.domain.id === SHIELD);
  const block_material = new THREE.MeshLambertMaterial({
    color: read_color("w"),
  });
  const block_shape = new THREE.BoxGeometry(9, 9, 9);
  for (let i = 0; i < 30; i++) {
    const x = 150 + i * 32;
    const shield_domain = placed.find((domain) => domain.id === SHIELD);
    const outline = new Path2D(shield_domain.shape.outline);
    const context = document.createElement("canvas").getContext("2d");

    // Find the north edge of the wall at x
    let edge_y = null;
    for (let y = 880; y < 1080; y += 3) {
      if (
        context.isPointInPath(outline, x, y) &&
        context.isPointInPath(outline, x - 7, y + 4) &&
        context.isPointInPath(outline, x + 7, y + 4)
      ) {
        edge_y = y + 5;
        break;
      }
    }
    if (edge_y === null) {
      continue;
    }
    const direction = direction_of(shield_domain, x, edge_y);
    const block = new THREE.Mesh(block_shape, block_material);
    block.position.copy(direction).multiplyScalar(GLOBE_RADIUS + shield.height + 4);
    block.quaternion.setFromUnitVectors(vec(0, 0, 1), direction);
    block.userData.domain = shield_domain;
    shield.group.add(block);
  }
  shield.battlement_material = block_material;

  // Moon with craters
  const moon = new THREE.Group();
  const moon_body = new THREE.Mesh(
    new THREE.SphereGeometry(26, 40, 28),
    new THREE.MeshLambertMaterial({
      color: "#ece6d2",
    }),
  );
  moon_body.userData.moon = 1;
  moon.add(moon_body);
  const crater_material = new THREE.MeshLambertMaterial({
    color: "#b9b39c",
  });
  for (const [x, y, z, radius] of [
    [0.3, 0.4, 0.86, 7],
    [-0.5, 0.1, 0.86, 5],
    [0.1, -0.5, 0.86, 6],
    [-0.2, 0.75, 0.62, 4],
    [0.8, -0.1, 0.6, 5],
    [-0.85, -0.35, 0.4, 6],
    [0.5, 0.2, -0.84, 7],
    [-0.4, -0.3, -0.86, 6],
  ]) {
    const normal = vec(x, y, z).normalize();
    const crater = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), crater_material);
    crater.position.copy(normal).multiplyScalar(26 * Math.cos(radius / 26) + 0.9);
    crater.quaternion.setFromUnitVectors(vec(0, 0, 1), normal);
    moon.add(crater);
  }

  // Place the moon beside the planet
  moon.position.copy(
    vec(-0.8, 0.5, 0.42)
      .normalize()
      .multiplyScalar(GLOBE_RADIUS * 1.36),
  );
  scene.add(moon);

  // Labels of the moon and the rafts
  const moon_label = document.createElement("button");
  moon_label.tabIndex = -1;
  moon_label.className = "m";
  moon_label.textContent = "Knowhere";
  moon_label.onclick = () => go_to("knowhere");
  by_id("gl").append(moon_label);
  const raft_labels = [0, 1].map((i) => {
    const label = document.createElement("button");
    label.tabIndex = -1;
    label.className = "pl";
    label.innerHTML =
      (i ? "Second raft" : "First raft") +
      "<small>" +
      (i ? "9" : "7") +
      " people</small>";
    label.onclick = () =>
      document.querySelectorAll("#pins .raft")[i]?.onclick(new Event("x"));
    by_id("gl").append(label);
    return label;
  });

  // --------------------------------------------------------------------------
  // Camera
  // --------------------------------------------------------------------------

  // Camera: longitude and latitude and closeness z from 0 to 1
  const view = {
    lon: -1.5,
    lat: 0.1,
    closeness: 0,
  };

  // Target of the camera
  let view_goal = null;

  // Size of the view
  let width = 0;
  let height = 0;

  // State of the loop
  let frame_request = 0;
  let last_time = 0;
  let force_draw = true;
  let was_moving = true;

  // Longitude and latitude of a direction
  const lon_lat = (direction) => ({
    lon: Math.atan2(direction.x, direction.z),
    lat: Math.asin(Math.max(-1, Math.min(1, direction.y / direction.length()))),
  });

  // View of the whole planet
  const HOME_DIRECTION = flat_direction(0, -30);
  const aim_at = (direction, closeness) => {
    view_goal = {
      ...lon_lat(direction),
      closeness,
    };
  };

  /** Place the camera from its longitude and latitude and closeness */
  function place_camera() {
    // Direction of the camera and the north direction there
    const cos_lat = Math.cos(view.lat);
    const direction = vec(
      Math.sin(view.lon) * cos_lat,
      Math.sin(view.lat),
      Math.cos(view.lon) * cos_lat,
    );
    const north = vec(
      -Math.sin(view.lon) * Math.sin(view.lat),
      cos_lat,
      -Math.cos(view.lon) * Math.sin(view.lat),
    );

    // Distance that fits the planet
    const view_width = width;
    const view_height = height - top_space();
    const half_angle = Math.tan((cam.fov * Math.PI) / 360);
    const half_size = (Math.min(view_width, view_height) / height) * half_angle;
    const distance_far =
      ((GLOBE_RADIUS * 1.16) / Math.sin(Math.atan(half_size))) *
      (1 + shares.apart * 0.75);

    // Share of the close view
    const closeness = view.closeness;
    const share = closeness * closeness * (3 - 2 * closeness) * 0.35 + closeness * 0.65;

    // Far position and close position
    const position_far = direction
      .clone()
      .multiplyScalar(distance_far * 0.96)
      .addScaledVector(north, -distance_far * 0.28);
    const distance_close =
      250 *
      Math.max(
        1,
        (height / Math.max(1, view_width)) * 0.62,
        (height / Math.max(1, view_height)) * 0.8,
      );
    const position_close = direction
      .clone()
      .multiplyScalar(GLOBE_RADIUS + Math.cos(0.98) * distance_close)
      .addScaledVector(north, -Math.sin(0.98) * distance_close);

    // Place the camera
    cam.position.copy(position_far.lerp(position_close, share));
    cam.up.copy(north);
    cam.lookAt(direction.clone().multiplyScalar(GLOBE_RADIUS * share));
    cam.aspect = width / height;
    cam.setViewOffset(width, height, 0, -top_space() / 2, width, height);
    cam.updateMatrixWorld();
  }

  // --------------------------------------------------------------------------
  // Journeys
  // --------------------------------------------------------------------------

  // Paths of the journeys
  const path_group = new THREE.Group();
  const path_material = new THREE.MeshBasicMaterial({
    color: "#15211e",
    transparent: true,
  });
  scene.add(path_group);

  // Trip being played and the last state of the panel
  let current_trip = null;
  let last_state = "";
  const bone_material = new THREE.MeshBasicMaterial({
    color: "#f7f3e4",
    transparent: true,
  });
  const dot_shape = new THREE.SphereGeometry(1.9, 10, 8);

  // Curve above the ground from a to b
  const arc = (from, to) => {
    const angle = from.angleTo(to);
    const axis = from.clone().cross(to).normalize();
    return (share) =>
      from
        .clone()
        .applyAxisAngle(axis, angle * share)
        .multiplyScalar(
          GLOBE_RADIUS + 24 + Math.sin(Math.PI * share) * angle * GLOBE_RADIUS * 0.2,
        );
  };
  const gold_material = new THREE.MeshBasicMaterial({
    color: "#e6b440",
    transparent: true,
  });

  // Trips still to play
  let trip_queue = [];
  const land_of = (domain) => lands.find((land) => land.domain === domain);

  /** Add the curve of a trip and queue it when it is animated */
  function add_trip(from, to, duration, is_second = 0, caption = "", emblem = "") {
    if (!from || !to || from === to) {
      return;
    }

    // Curve and its tube
    const curve_at = arc(from.direction, to.direction);
    const angle = from.direction.angleTo(to.direction);
    const n_segments = Math.max(16, Math.ceil(angle * 40));
    const curve = new THREE.CatmullRomCurve3(
      Array.from(
        {
          length: n_segments + 1,
        },
        (_, k) => curve_at(k / n_segments),
      ),
    );
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, n_segments, 2.9, 8),
      path_material,
    );
    tube.renderOrder = 3;
    path_group.add(tube);

    // Dots along the curve
    const dots = [];
    const n_dots = Math.max(4, Math.round((angle * GLOBE_RADIUS) / 9));
    for (let k = 0; k <= n_dots; k++) {
      const dot_mesh = new THREE.Mesh(
        dot_shape,
        is_second ? gold_material : bone_material,
      );
      dot_mesh.scale.setScalar(1.75);
      dot_mesh.renderOrder = 4;
      dot_mesh.position.copy(curve_at(k / n_dots));
      dot_mesh.share = k / n_dots;
      path_group.add(dot_mesh);
      dots.push(dot_mesh);
    }

    // Trip for the loop to play
    const trip = {
      curve_at,
      tube,
      dots,
      n_vertices: tube.geometry.index.count,
      angle,
      is_second,
      caption,
      emblem,
      end: to,
      duration: calm.matches ? 0 : duration,
    };
    if (duration) {
      tube.visible = false;
      dots.forEach((dot_mesh) => {
        dot_mesh.visible = false;
      });
      trip_queue.push(trip);
    }
    return trip;
  }

  // Start the next trip
  const next_trip = (wait) => {
    current_trip = trip_queue.shift() || null;
    if (current_trip) {
      current_trip.start_time = performance.now() + wait;
      current_trip.tube.visible = true;
    }
    return current_trip;
  };

  // Remove every path
  const clear_paths = () => {
    path_group.traverse((object) => {
      if (object.geometry && object.geometry !== dot_shape) {
        object.geometry.dispose();
      }
    });
    path_group.clear();
    trip_queue = [];
    current_trip = null;
  };

  /** Draw a journey up to a stop */
  function show_journey(person, index, is_animated) {
    clear_paths();
    const stops = person.journey
      .slice(0, index + 1)
      .map((entry) => lands.find((land) => String(land.domain.id) === String(entry[0])));
    for (let j = 1; j <= index; j++) {
      add_trip(stops[j - 1], stops[j], j === index && is_animated ? 2400 : 0);
    }
    next_trip(500);
    return stops;
  }

  // Point just above a building
  const point_above = (land) =>
    land.direction.clone().multiplyScalar(GLOBE_RADIUS + land.height + 8);

  /** Aim the camera at several pieces of land */
  function aim_at_lands(list) {
    if (!list.length) {
      return aim_at(HOME_DIRECTION, 0);
    }
    const center = list.reduce((total, land) => total.add(land.direction), vec(0, 0, 0));
    if (center.length() < 0.2) {
      center.copy(list[0].direction);
    }
    center.normalize();
    const spread = Math.max(...list.map((land) => center.angleTo(land.direction)));
    aim_at(center, Math.max(0, 0.52 - spread * 0.72));
  }

  // --------------------------------------------------------------------------
  // Story
  // --------------------------------------------------------------------------

  // Shares: broken apart and land shown and Earths and the wall
  const shares = {
    apart: 0,
    land: 1,
    two_earths: 0,
    one_earth: 0,
    wall: 0,
  };

  // Issue and scene the planet shows
  let planet_issue = 0;
  let issue_start = 0;
  let after_trips = null;
  let planet_scene = -1;

  /** Targets of the shares for the current issue */
  function story_shares(now) {
    const issue = in_story() ? current_issue : 0;
    const seconds = calm.matches ? 99 : (now - issue_start) / 1000;
    let apart = 0;
    let land = 1;
    let two_earths = 0;
    let one_earth = 0;
    let wall = 0;

    // Crash the two Earths and scatter the land
    if (issue === 1) {
      apart = 1;
      if (seconds < 3.4) {
        land = 0;
        two_earths = 1;
        shares.apart = 1;
        if (seconds < 0.1) {
          shares.land = 0;
        }
        const share = Math.min(1, seconds / 3.2);
        const distance = 440 - 300 * share * share;
        earth_1.position.set(-distance, 20, 0);
        earth_2.position.set(distance, -20, 0);
        earth_1.rotation.y += 0.004;
        earth_2.rotation.y -= 0.004;
      } else {
        shares.two_earths = 0;
      }
    }

    // Scatter the land and bring back Earth
    if (issue > 9) {
      apart = 1;
      if (seconds > 2.6) {
        land = 0;
        one_earth = 1;
      }
    }

    // Raise the Shield in #6 and lower it after
    if (issue === 6 && !current_trip && !trip_queue.length) {
      wall = 1;
    }
    if (issue > 6 && issue < 10) {
      wall = -1;
    }

    // Show the flash
    const flash_time = issue === 1 ? seconds - 3.2 : 9;
    flash.visible = flash_time > 0 && flash_time < 0.9;
    if (flash.visible) {
      flash.scale.setScalar(60 + flash_time * 620);
      flash.material.opacity = 0.95 * (1 - flash_time / 0.9);
    }
    return {
      apart,
      land,
      two_earths,
      one_earth,
      wall,
      is_busy: (issue === 1 && seconds < 4.4) || (issue > 9 && seconds < 2.8),
    };
  }

  /** Add the people of the story to the labels */
  function update_land_labels() {
    for (const land of lands) {
      const group =
        in_story() && current_issue > 1 && current_issue < 10
          ? groups.find((group) => group.domain === land.domain)
          : null;
      const text = group ? group.label : "";
      if (land.label_key === text) {
        continue;
      }
      land.label_key = text;
      land.label_width = land.label_height = undefined;
      land.label.className = group ? "pl" : "";
      land.label.innerHTML = group
        ? `${land.domain.name}<small>${group.label}</small>`
        : land.domain.label.replace("|", "<br>");
      land.label.onclick = group
        ? () => show_group(String(group.id))
        : () => go_to(land.domain.slug);
    }
  }

  // --------------------------------------------------------------------------
  // Panel and labels
  // --------------------------------------------------------------------------

  // Pins of the first and the second character
  const first_pin = {
    position: null,
    emblem: "team",
  };
  const second_pin = {
    position: null,
    emblem: "team",
  };

  /** Follow whatever the panel shows */
  function read_panel() {
    // Raise or dim each piece of land
    const is_busy = map_svg.classList.contains("busy");
    for (const land of lands) {
      const id = land.domain.id;
      land.dim_target = is_busy && by_id("d" + id).classList.contains("dim") ? 1 : 0;
      land.lift_target =
        selected === land.domain || (is_busy && !land.dim_target) ? 1 : 0;
    }

    // Describe the state of the panel
    const state = [
      traveler ? traveler.slug : "",
      traveler ? stop : "",
      selected ? selected.id : "",
      document.body.dataset.h,
      panel_right,
      panel_bottom,
      in_story() ? "s" + current_issue : "",
      pair ? "d" + pair.index : "",
    ].join();
    update_land_labels();

    // Follow the scene being read
    if (in_story() && current_scene !== planet_scene) {
      planet_scene = current_scene;
      force_draw = true;
      const scene_element = document.querySelectorAll(".scene")[current_scene];
      const land =
        scene_element &&
        lands.find((land) => String(land.domain.id) === scene_element.dataset.d);
      if (
        !current_trip &&
        current_scene >= 0 &&
        current_issue > 1 &&
        current_issue < 10
      ) {
        if (land) {
          aim_at(land.direction, 0.45);
        } else {
          aim_at_lands(lands.filter((land) => land.lift_target));
        }
      }
    }
    if (state === last_state) {
      return;
    }
    force_draw = true;

    // Compare with the last state
    const state_old = last_state.split(",");
    const is_same = traveler && state_old[0] === traveler.slug;
    const is_next =
      is_same &&
      stop === +state_old[1] + 1 &&
      state_old[1] !== "-1" &&
      state_old[1] !== "";
    last_state = state;
    second_pin.position = null;
    first_pin.position = null;
    second_pin.land = null;
    first_pin.land = null;
    first_pin.caption = "";

    // Show an issue of the story
    if (in_story()) {
      if (current_issue === planet_issue) {
        aim_at_lands(lands.filter((land) => land.lift_target));
        return;
      }

      // Start the new issue
      const issue_old = planet_issue;
      planet_issue = current_issue;
      planet_scene = current_scene;
      issue_start = performance.now();
      clear_paths();
      first_pin.end_position = null;
      after_trips = null;
      if (current_issue === 1 || current_issue > 9) {
        aim_at(HOME_DIRECTION, 0);
        return;
      }

      // Queue the trips of this issue
      const trips = issue_old ? trips_between(current_issue, issue_old) : [];
      const is_animated = trips.length && current_issue === issue_old + 1;
      for (const trip of trips) {
        const names = trip.members.map(
          (member) => SHORT_NAMES[member.person.name] || member.person.name,
        );
        add_trip(
          land_of(find_domain(String(trip.from))),
          land_of(find_domain(String(trip.to))),
          is_animated ? 1800 : 0,
          0,
          names.length < 3
            ? names.join(" and ")
            : `${names[0]}, ${names[1]} and ${names.length - 2} more`,
          emblem_of(trip.members[0].person),
        );
      }
      after_trips = () => aim_at_lands(lands.filter((land) => land.lift_target));
      if (!next_trip(issue_old === 1 ? 2600 : 500)) {
        after_trips();
      }
      return;
    }
    planet_issue = 0;

    // Show a pair of characters
    if (pair) {
      clear_paths();
      second_pin.end_position = null;
      first_pin.end_position = null;
      const index = pair.index;
      const paths_now =
        index < 0
          ? [
              {
                domains: [pair.steps.flatMap((step) => step.first)[0].domain],
                n_before: 1,
                emblem: pair.steps.flatMap((step) => step.first)[0].emblem,
              },
              {
                domains: [pair.steps.flatMap((step) => step.second)[0].domain],
                n_before: 1,
                emblem: pair.steps.flatMap((step) => step.second)[0].emblem,
              },
            ]
          : pair_paths(index);
      const is_animated = index > 0 && state_old.at(-1) === "d" + (index - 1);
      paths_now.forEach((path, is_second) => {
        const map_pin = is_second ? second_pin : first_pin;
        const path_lands = path.domains.map(land_of);
        if (!path_lands.length) {
          return;
        }
        map_pin.emblem = path.emblem;
        for (let j = 1; j < path_lands.length; j++) {
          add_trip(
            path_lands[j - 1],
            path_lands[j],
            is_animated && j >= Math.max(1, path.n_before) ? 2200 : 0,
            is_second,
          );
        }
        const end_land = path_lands.at(-1);
        const start_land = is_animated
          ? path_lands[Math.max(0, path.n_before - 1)]
          : end_land;
        map_pin.position = point_above(start_land);
        map_pin.end_position = point_above(end_land);
        map_pin.land = end_land;
      });
      after_trips = () => aim_at_lands([first_pin.land, second_pin.land].filter(Boolean));
      if (!next_trip(400)) {
        after_trips();
      }
      return;
    }
    after_trips = null;

    // Show a journey
    if (traveler?.journey && stop >= 0) {
      if (is_same && state_old[1] === String(stop)) {
        first_pin.position = first_pin.end_position;
        return;
      }
      const stops = show_journey(traveler, stop, is_next);
      const land = stops[stop];
      if (!land) {
        first_pin.end_position = null;
        aim_at(moon.position, 0);
        return;
      }
      first_pin.land = land;
      first_pin.position = first_pin.end_position = land.direction
        .clone()
        .multiplyScalar(GLOBE_RADIUS + land.height + 8);
      first_pin.emblem = traveler.journey[stop][3] || emblem_of(traveler);
      if (!current_trip) {
        aim_at(land.direction, 0.5);
      }
      return;
    }

    // Show a domain
    clear_paths();
    first_pin.end_position = null;
    if (selected) {
      const land = lands.find((land) => land.domain === selected);
      if (land) {
        aim_at(land.direction, 0.5);
      } else if (selected.id === KNOWHERE) {
        aim_at(moon.position, 0);
      }
      return;
    }

    // Show several places at once
    if (is_busy) {
      const places = lands.filter((land) => land.lift_target);
      if (places.length) {
        const center = places.reduce(
          (total, land) => total.add(land.direction),
          vec(0, 0, 0),
        );
        if (center.length() < 0.2) {
          center.copy(places[0].direction);
        }
        center.normalize();
        const spread = Math.max(...places.map((land) => center.angleTo(land.direction)));
        aim_at(center, Math.max(0, 0.62 - spread * 0.75));
        if (places.length === 1) {
          const land = places[0];
          first_pin.land = land;
          first_pin.position = first_pin.end_position = land.direction
            .clone()
            .multiplyScalar(GLOBE_RADIUS + land.height + 8);
          first_pin.emblem = emblem_of(traveler);
        }
      }
      return;
    }
    if (state_old[3] === document.body.dataset.h) {
      return;
    }

    // Show the whole planet
    aim_at(HOME_DIRECTION, 0);
  }

  // Color of dimmed land
  const dim_color = new THREE.Color("#1f5c52");
  const vec_temp = vec(0, 0, 0);

  // Position on the screen
  const to_screen = (point) => {
    vec_temp.copy(point).project(cam);
    return [((vec_temp.x + 1) / 2) * width, ((1 - vec_temp.y) / 2) * height];
  };

  // Test whether a point faces the camera
  const is_facing = (point) => {
    const camera_position = cam.position;
    const length = camera_position.length();
    return (
      vec_temp.copy(point).normalize().dot(camera_position) / length >
      (GLOBE_RADIUS / length) * 0.99 + 0.03
    );
  };

  // Distance past the horizon
  const past_horizon = (direction) => {
    const camera_position = cam.position;
    const length = camera_position.length();
    return direction.dot(camera_position) / length - GLOBE_RADIUS / length;
  };

  /** Place the labels and the pins on the screen */
  function place_labels() {
    // Place the names and hide the ones that overlap
    const used = [];
    for (const land of [...lands].sort(
      (first, second) =>
        second.lift_target * 2000 + second.rank - (first.lift_target * 2000 + first.rank),
    )) {
      const point = land.direction
        .clone()
        .multiplyScalar((GLOBE_RADIUS + land.height) * (1 + land.lift * 0.03));
      let is_shown =
        !land.is_apart &&
        is_facing(land.direction) &&
        !(current_issue === 1 && in_story()) &&
        !(land.dim_target && !land.lift_target);
      if (is_shown) {
        let [x, y] = to_screen(point);
        land.label_width ??= land.label.offsetWidth;
        land.label_height ??= land.label.offsetHeight;

        // Keep the label of a group inside the view
        if (land.label_key && x > -30 && x < width + 30) {
          x = Math.max(
            land.label_width / 2 + 5,
            Math.min(width - (innerWidth > 900 ? 52 : 6) - land.label_width / 2, x),
          );
        }

        // Check the label against the ones already placed
        const area = [
          x - land.label_width / 2 - 3,
          y,
          x + land.label_width / 2 + 3,
          y + land.label_height + 2,
        ];
        if (
          x < -40 ||
          x > width + 40 ||
          y < top_space() - 20 ||
          y > height ||
          used.some(
            (other) =>
              area[0] < other[2] &&
              area[2] > other[0] &&
              area[1] < other[3] &&
              area[3] > other[1],
          )
        ) {
          is_shown = false;
        } else {
          used.push(area);
          land.label.style.transform = `translate(${(x - land.label_width / 2).toFixed(1)}px,${(y + 4).toFixed(1)}px)`;
        }
      }
      land.label.style.visibility = is_shown ? "visible" : "hidden";
    }

    // Hide the moon label when the planet is in front of it
    const moon_position = moon.position;
    const origin = cam.position.clone();
    const direction = moon_position.clone().sub(origin);
    const length = direction.length();
    direction.normalize();
    const along = -origin.dot(direction);
    const distance = origin.clone().addScaledVector(direction, along).length();
    const is_hidden = distance < GLOBE_RADIUS + 8 && along < length;
    const [x, y] = to_screen(moon_position.clone().addScaledVector(cam.up, -32));
    moon_label.style.visibility = is_hidden || !moon.visible ? "hidden" : "visible";
    moon_label.style.transform = `translate(${x}px,${y}px) translateX(-50%)`;
    moon_label.classList.toggle(
      "on",
      by_id("moon").classList.contains("on") || selected?.id === KNOWHERE,
    );

    // Place the pins side by side when they meet
    const is_same_place =
      second_pin.position &&
      first_pin.position &&
      second_pin.position.distanceTo(first_pin.position) < 4;
    [
      [first_pin, by_id("gp"), is_same_place ? -22 : 0],
      [second_pin, by_id("gp2"), is_same_place ? 22 : 0],
    ].forEach(([map_pin, element, x]) => {
      if (map_pin.position && is_facing(map_pin.position)) {
        const [screen_x, screen_y] = to_screen(map_pin.position);
        element.style.display = "block";
        element.style.transform = `translate(${screen_x - 29 + x}px,${screen_y - 76}px)`;
        element.lastElementChild.setAttribute(
          "d",
          EMBLEMS[map_pin.emblem] || EMBLEMS.team,
        );
        if (!x && element.id === "gp" && map_pin.caption) {
          by_id("gc").style.display = "block";
          by_id("gc").textContent = map_pin.caption;
          by_id("gc").style.transform =
            `translate(${screen_x}px,${screen_y + 4}px) translateX(-50%)`;
          return;
        }
      } else {
        element.style.display = "none";
      }
      if (element.id === "gp") {
        by_id("gc").style.display = "none";
      }
    });
    by_id("gp").classList.toggle("w", !!pair);

    // Label the rafts
    const shows_rafts = in_story() && current_issue === 1 && shares.land > 0.9;
    raft_labels.forEach((label, i) => {
      label.style.visibility = shows_rafts ? "visible" : "hidden";
      if (shows_rafts) {
        const [x, y] = to_screen(
          vec(i ? 230 : -230, i ? -60 : 90, 360).applyAxisAngle(vec(0, 1, 0), view.lon),
        );
        label.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      }
    });

    // Label Earth
    earth_label.style.visibility =
      in_story() && current_issue > 9 && shares.one_earth > 0.9 ? "visible" : "hidden";
    if (current_issue > 9) {
      const [x, y] = to_screen(cam.up.clone().multiplyScalar(-300));
      earth_label.style.transform = `translate(${x}px,${y}px) translateX(-50%)`;
    }
  }
  const earth_label = document.createElement("button");
  earth_label.tabIndex = -1;
  earth_label.className = "m";
  earth_label.textContent = "Earth is back";
  by_id("gl").append(earth_label);

  /** Draw one frame of the planet */
  function draw_frame(now) {
    frame_request = 0;

    // Hide the planet when the flat map is on
    if (!planet_is_on()) {
      globe_box.hidden = true;
      return;
    }
    globe_box.hidden = false;

    // Time since the last frame
    const elapsed = Math.min(0.05, (now - last_time) / 1000 || 0.016);
    last_time = now;

    // Fit the view beside the panel
    globe_box.style.right = panel_right + "px";
    globe_box.style.bottom = panel_bottom + "px";
    const box = globe_box.getBoundingClientRect();
    if (box.width !== width || box.height !== height) {
      width = box.width;
      height = box.height;
      renderer.setSize(width, height, false);
      moon.position.copy(
        (innerWidth < 700 ? vec(-0.5, 0.95, 0.3) : vec(-0.8, 0.5, 0.42))
          .normalize()
          .multiplyScalar(GLOBE_RADIUS * 1.4),
      );
      force_draw = true;
    }

    // Update the targets
    read_panel();
    let is_moving = false;
    const shares_new = story_shares(now);
    if (shares_new.is_busy) {
      is_moving = true;
    }
    const step_share = calm.matches
      ? 1
      : 1 - Math.exp(-elapsed * (current_trip ? 5 : 3.4));

    // Move the current trip
    if (current_trip) {
      const share = current_trip.duration
        ? Math.min(
            1,
            Math.max(0, (now - current_trip.start_time) / current_trip.duration),
          )
        : 1;
      const eased = share * share * (3 - 2 * share);
      current_trip.tube.geometry.setDrawRange(
        0,
        Math.floor((current_trip.n_vertices * eased) / 48) * 48,
      );
      current_trip.dots.forEach((dot_mesh) => {
        dot_mesh.visible = dot_mesh.share <= eased;
      });
      const map_pin = current_trip.is_second ? second_pin : first_pin;
      map_pin.position = current_trip.curve_at(eased);
      if (current_trip.emblem) {
        map_pin.emblem = current_trip.emblem;
      }
      first_pin.caption = current_trip.caption;
      const position = current_trip.curve_at(eased);
      aim_at(
        position,
        Math.max(
          0.2,
          0.5 - Math.sin(Math.PI * eased) * Math.min(0.35, current_trip.angle * 0.4),
        ),
      );
      if (share >= 1) {
        map_pin.position = in_story()
          ? null
          : pair
            ? point_above(current_trip.end)
            : map_pin.end_position;
        first_pin.caption = "";
        if (!next_trip(in_story() ? 250 : 300) && after_trips) {
          after_trips();
        }
      }
      is_moving = true;
    }

    // Turn the camera to its target or let it glide
    if (view_goal) {
      let lon_gap = view_goal.lon - view.lon;
      lon_gap =
        ((((lon_gap + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
      const lat_gap = view_goal.lat - view.lat;
      const closeness_gap = view_goal.closeness - view.closeness;
      view.lon += lon_gap * step_share;
      view.lat += lat_gap * step_share;
      view.closeness += closeness_gap * step_share;
      if (Math.abs(lon_gap) + Math.abs(lat_gap) + Math.abs(closeness_gap) < 0.002) {
        view_goal = null;
      }
      is_moving = true;
    } else if (
      Math.hypot(planet_speed_x, planet_speed_y) > 0.02 &&
      !planet_fingers.size
    ) {
      turn_by(planet_speed_x * elapsed * 1000, planet_speed_y * elapsed * 1000);
      const slowdown = Math.exp(-elapsed * 4);
      planet_speed_x *= slowdown;
      planet_speed_y *= slowdown;
      is_moving = true;
    }

    // Ease the shares of the story
    for (const share_name of ["apart", "land", "two_earths", "one_earth", "wall"]) {
      const gap = shares_new[share_name] - shares[share_name];
      if (Math.abs(gap) > 0.002) {
        shares[share_name] +=
          gap *
          (calm.matches
            ? 1
            : 1 -
              Math.exp(
                -elapsed *
                  (share_name === "apart" ? 2.2 : share_name === "wall" ? 1.8 : 4),
              ));
        is_moving = true;
      } else {
        shares[share_name] = shares_new[share_name];
      }
    }

    // Show the sea and the coast and the Earths
    const apart = shares.apart * shares.apart * (3 - 2 * shares.apart);
    coast_group.visible = apart < 0.03;
    sea.visible = apart < 0.97 && shares.land > 0.5;
    sea.scale.setScalar(Math.max(0.01, 1 - apart * 0.98));
    earth_1.visible = earth_2.visible = shares.two_earths > 0.01;
    earth_1.scale.setScalar(Math.max(0.01, shares.two_earths));
    earth_2.scale.copy(earth_1.scale);
    earth_3.visible = shares.one_earth > 0.01;
    earth_3.scale.setScalar(Math.max(0.01, shares.one_earth));
    moon.visible = apart < 0.5;

    // Ease each piece of land
    for (const land of lands) {
      const lift_gap = land.lift_target - land.lift;
      const dim_gap = land.dim_target - land.dim;
      if (Math.abs(lift_gap) + Math.abs(dim_gap) > 0.004) {
        land.lift += lift_gap * Math.max(step_share, 0.12);
        land.dim += dim_gap * Math.max(step_share, 0.12);
        is_moving = true;
      } else {
        land.lift = land.lift_target;
        land.dim = land.dim_target;
      }

      // Break the land away or keep it in place

      const wall_lift =
        land.domain.id === SHIELD
          ? shares.wall > 0
            ? shares.wall * 0.2
            : shares.wall * 0.066
          : 0;
      const size = 1 + land.lift * 0.03 + wall_lift;
      land.is_apart = apart > 0.001;
      land.underside.visible = land.is_apart;
      land.group.visible = shares.land > 0.02;
      if (land.is_apart || shares.land < 1) {
        land.group.quaternion.setFromAxisAngle(land.spin_axis, land.spin_angle * apart);
        const size_shown = size * Math.max(0.02, shares.land);
        land.group.scale.setScalar(size_shown);
        vec_temp
          .copy(land.direction)
          .multiplyScalar(GLOBE_RADIUS * size_shown)
          .applyQuaternion(land.group.quaternion);
        land.group.position
          .copy(land.direction)
          .multiplyScalar(GLOBE_RADIUS + land.drift * apart)
          .sub(vec_temp);
      } else {
        land.group.position.set(0, 0, 0);
        land.group.quaternion.identity();
        land.group.scale.setScalar(size);
      }

      // Show the battlements while the wall stands
      if (land.domain.id === SHIELD) {
        land.group.children.forEach((child) => {
          if (child.geometry?.type === "BoxGeometry") {
            child.visible = shares.wall > -0.3;
          }
        });
      }

      // Update the colors
      land.top_material.color.copy(land.color).lerp(dim_color, land.dim * 0.8);
      land.wall_material.color.copy(land.top_material.color).multiplyScalar(0.5);
      if (land.battlement_material) {
        land.battlement_material.color.copy(land.top_material.color);
      }
    }

    // Stop when nothing has changed
    if (!is_moving && !force_draw && !planet_fingers.size && !was_moving) {
      return;
    }
    was_moving = is_moving;
    place_camera();

    // Update the icons
    for (const land of lands) {
      const icon = land.sprite || land.model;
      if (!icon) {
        continue;
      }
      const visibility = land.is_apart ? 1 : past_horizon(land.direction);
      icon.visible =
        visibility > (land.model ? -0.12 : 0) &&
        !(
          !current_trip &&
          ((first_pin.position && first_pin.land === land) ||
            (second_pin.position && second_pin.land === land))
        );
      if (land.sprite) {
        land.sprite.material.opacity =
          (1 - land.dim * 0.62) * Math.min(1, visibility * 9);
      } else if (icon.visible) {
        stand_model(land);
        if (land.dim_drawn !== land.dim) {
          land.dim_drawn = land.dim;
          land.model.children.forEach((child) =>
            child.material.color.copy(child.base).lerp(dim_color, land.dim * 0.7),
          );
        }
      }
    }
    renderer.render(scene, cam);
    place_labels();

    // Go on while something moves
    if (is_moving || force_draw || planet_fingers.size) {
      force_draw = false;
      wake();
    }
  }

  /** Ask for a frame */
  function wake(is_forced) {
    if (is_forced) {
      force_draw = true;
    }
    if (!frame_request) {
      frame_request = requestAnimationFrame(draw_frame);
    }
  }

  // Look for changes in the panel
  setInterval(() => {
    if (planet_is_on() || !globe_box.hidden) {
      wake();
    }
  }, 120);

  // --------------------------------------------------------------------------
  // Drag and zoom
  // --------------------------------------------------------------------------

  // Fingers on the planet
  const planet_fingers = new Map();
  let planet_drag = 0;
  let planet_speed_x = 0;
  let planet_speed_y = 0;
  let planet_last_move = 0;

  // Element and pointer test
  const canvas = renderer.domElement;
  const raycaster = new THREE.Raycaster();

  // Turn the planet by a drag
  const turn_by = (x, y) => {
    const speed = (1 - view.closeness * 0.8) * 0.0052;
    view.lon -= x * speed;
    view.lat = Math.max(-1.35, Math.min(1.35, view.lat + y * speed));
  };

  // Move closer or further away
  const move_closer = (amount) => {
    view_goal = null;
    view.closeness = Math.max(0, Math.min(1, view.closeness + amount));
    wake();
  };

  // Find what is under the pointer
  const find_hit = (event) => {
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2,
      ),
      cam,
    );
    const hit = raycaster
      .intersectObjects([sea, ...lands.map((land) => land.group), moon], true)
      .find(
        (x) => x.object === sea || x.object.userData.domain || x.object.userData.moon,
      );
    return hit ? hit.object.userData : {};
  };

  // Start a drag
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    planet_fingers.set(event.pointerId, [event.clientX, event.clientY]);
    if (planet_fingers.size === 1) {
      planet_drag = 0;
    }
    planet_speed_y = 0;
    planet_speed_x = 0;
    wake();
  });
  canvas.addEventListener("pointermove", (event) => {
    const finger = planet_fingers.get(event.pointerId);
    if (!finger) {
      if (event.pointerType === "mouse") {
        const target = find_hit(event);
        canvas.style.cursor = target.domain || target.moon ? "pointer" : "grab";
      }
      return;
    }
    const finger_new = [event.clientX, event.clientY];

    // Pinch with two fingers
    if (planet_fingers.size === 2) {
      const other = [...planet_fingers].find(([i]) => i !== event.pointerId)[1];
      move_closer(
        (Math.hypot(finger_new[0] - other[0], finger_new[1] - other[1]) -
          Math.hypot(finger[0] - other[0], finger[1] - other[1])) *
          0.0035,
      );
      planet_drag = 99;

      // Drag with one finger
    } else {
      const x = finger_new[0] - finger[0];
      const y = finger_new[1] - finger[1];
      planet_drag += Math.hypot(x, y);
      if (planet_drag > 6) {
        view_goal = null;
        if (current_trip) {
          current_trip.start_time = -1e9;
        }
        turn_by(x, y);
        const now = performance.now();
        const elapsed = Math.max(8, now - planet_last_move);
        planet_speed_x = x / elapsed;
        planet_speed_y = y / elapsed;
        planet_last_move = now;
      }
    }
    planet_fingers.set(event.pointerId, finger_new);
    wake();
  });

  // End a drag or open what was tapped
  const end_planet_drag = (event) => {
    if (!planet_fingers.delete(event.pointerId)) {
      return;
    }
    if (performance.now() - planet_last_move > 70 || calm.matches) {
      planet_speed_y = 0;
      planet_speed_x = 0;
    }
    if (event.type === "pointerup" && planet_drag <= 6) {
      const target = find_hit(event);
      if (target.domain) {
        go_to(target.domain.slug);
      } else if (target.moon) {
        go_to("knowhere");
      }
    }
    wake();
  };
  canvas.addEventListener("pointerup", end_planet_drag);
  canvas.addEventListener("pointercancel", end_planet_drag);

  // Zoom with the wheel
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      move_closer(-event.deltaY * 0.0011);
    },
    {
      passive: false,
    },
  );

  // Add the icons
  add_icons();
  addEventListener("icons", add_icons);
  return {
    show_place(id) {
      const land = lands.find((land) => String(land.domain.id) === id);
      if (land) {
        clear_paths();
        aim_at(land.direction, 0.5);
        wake();
      }
    },
    wake,
    move_closer,
    show_all() {
      last_state = "";
      aim_at(HOME_DIRECTION, 0);
      wake();
    },
  };
}

// Share the map buttons between the two views
for (const [i, amount] of [
  ["zi", 0.2],
  ["zo", -0.2],
]) {
  const on_flat_map = by_id(i).onclick;
  by_id(i).onclick = (event) =>
    planet_is_on() ? planet.move_closer(amount) : on_flat_map(event);
}

{
  const on_flat_map = by_id("zf").onclick;
  by_id("zf").onclick = (event) => {
    on_flat_map(event);
    if (planet_is_on()) {
      planet.show_all();
    }
  };
}

// Turn the planet to a place named in the story
by_id("panel").addEventListener("click", (event) => {
  const button = event.target.closest("[data-at]");
  if (button && planet_is_on()) {
    planet.show_place(button.dataset.at);
  }
});

addEventListener("hashchange", () => planet && planet.wake());
