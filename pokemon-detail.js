let currentPokemonId = null;

const prevIdSpan = document.querySelector(".prev-pokemon-id");
const currentIdSpanDisplaySpan = document.querySelector(".current-pokemon-id");
const nextIdSpan = document.querySelector(".next-pokemon-id");

document.addEventListener("DOMContentLoaded", () => {
  const MAX_POKEMONS = 649;
  const pokemonID = new URLSearchParams(window.location.search).get("id");
  const pokeId = parseInt(pokemonID, 10);

  if (isNaN(pokeId) || pokeId < 1 || pokeId > MAX_POKEMONS) {
    return (window.location.href = "./index.html");
  }

  currentPokemonId = pokeId;
  loadPokemon(pokeId);
});

async function loadPokemon(id) {
  try {
    const [pokemon, pokemonSpecies] = await Promise.all([
      fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then((res) =>
        res.json()
      ),
      fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`).then((res) =>
        res.json()
      ),
    ]);

    const abilitiesWrapper = document.querySelector(".pokemon-detail.move");
    if (abilitiesWrapper) abilitiesWrapper.innerHTML = "";

    if (currentPokemonId === id) {
      displayPokemonDetails(pokemon);
      const flavorText = getEnglishFlavorText(pokemonSpecies);
      const descEl = document.querySelector(".body3-fonts.pokemon-description");
      if (descEl) descEl.textContent = flavorText;
      updateNavigation(id);

      window.history.pushState({}, "", `./detail.html?id=${id}`);
    }

    return true;
  } catch (error) {
    console.error("An error occurred while loading Pokémon data:", error);
    return false;
  }
}

async function navigatePokemon(id) {
  currentPokemonId = id;
  await loadPokemon(id);
}

const typeColors = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  grass: "#78C850",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
};

function setElementStyles(elements, cssProperty, value) {
  Array.from(elements).forEach((element) => {
    if (!element) return;
    element.style[cssProperty] = value;
  });
}

function rgbaFromHex(hexColor) {
  if (!hexColor || typeof hexColor !== "string") return "0, 0, 0";
  return [
    parseInt(hexColor.slice(1, 3), 16),
    parseInt(hexColor.slice(3, 5), 16),
    parseInt(hexColor.slice(5, 7), 16),
  ].join(", ");
}

function setTypeBackgroundColor(pokemon) {
  if (!pokemon || !pokemon.types || !pokemon.types[0]) return;
  const mainType = pokemon.types[0].type.name;
  const color = typeColors[mainType];

  if (!color) {
    console.warn(`No color defined for type: ${mainType}`);
    return;
  }

  const detailMainElement = document.querySelector(".detail-main");

  setElementStyles([detailMainElement], "backgroundColor", color);
  setElementStyles([detailMainElement], "borderColor", color);

  setElementStyles(
    document.querySelectorAll(".power-wrapper > p"),
    "backgroundColor",
    color
  );

  setElementStyles(
    document.querySelectorAll(".stats-wrap p.stats"),
    "color",
    color
  );

  setElementStyles(
    document.querySelectorAll(".stats-wrap .progress-bar"),
    "color",
    color
  );

  const rgbaColor = rgbaFromHex(color);
  let styleTag = document.getElementById("type-progress-styles");
  if (!styleTag) {
    styleTag = document.createElement("style");
    styleTag.id = "type-progress-styles";
    document.head.appendChild(styleTag);
  }
  styleTag.innerHTML = `.stats-wrap .progress-bar::-webkit-progress-bar {
        background-color: rgba(${rgbaColor}, 0.5);
    }
    .stats-wrap .progress-bar::-webkit-progress-value {
        background-color: ${color};
    }`;
  document.head.appendChild(styleTag);
}

function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

function createAndAppendElement(parent, tag, options = {}) {
  const element = document.createElement(tag);
  Object.keys(options).forEach((key) => {
    element[key] = options[key];
  });
  parent.appendChild(element);
  return element;
}

function displayPokemonDetails(pokemon) {
  if (!pokemon) return;
  const { name, id, types, weight, height, abilities, stats } = pokemon;
  const capitalizePokemonName = capitalizeFirstLetter(name);

  document.title = capitalizePokemonName;

  const detailMainElement = document.querySelector(".detail-main");
  if (detailMainElement) detailMainElement.classList.add(name.toLowerCase());

  const nameEl = document.querySelector(".name-wrap .name");
  if (nameEl) nameEl.textContent = capitalizePokemonName;

  /*   const idEl = document.querySelector(".pokemon-id-wrap .body2-fonts");
  if (idEl) idEl.textContent = `#${String(id).padStart(3, "0")}`; */

  const imageElement = document.querySelector(".detail-img-wrapper img");
  if (imageElement) {
    imageElement.src = `https://raw.githubusercontent.com/pokeapi/sprites/master/sprites/pokemon/other/dream-world/${id}.svg`;
    imageElement.alt = name;
  }

  const typeWrapper = document.querySelector(".power-wrapper");
  if (typeWrapper) {
    typeWrapper.innerHTML = "";
    (types || []).forEach(({ type }) => {
      createAndAppendElement(typeWrapper, "p", {
        className: `body3-fonts type ${type.name}`,
        textContent: type.name,
      });
    });
  }

  const weightEl = document.querySelector(".weight");
  if (weightEl && weight != null) weightEl.textContent = `${weight / 10} kg`;

  const heightEl = document.querySelector(".height");
  if (heightEl && height != null) heightEl.textContent = `${height / 10} m`;

  const abilitiesWrapper = document.querySelector(".pokemon-detail.move");
  if (abilitiesWrapper) {
    abilitiesWrapper.innerHTML = "";
    (abilities || []).forEach(({ ability }) => {
      createAndAppendElement(abilitiesWrapper, "p", {
        className: "body3-fonts",
        textContent: ability.name,
      });
    });
  }

  const statsWrapper = document.querySelector(".stats-wrapper");
  if (statsWrapper) {
    statsWrapper.innerHTML = "";

    const statNameMapping = {
      hp: "HP",
      attack: "ATK",
      defense: "DEF",
      "special-attack": "SATK",
      "special-defense": "SDEF",
      speed: "SPD",
    };

    stats.forEach(({ stat, base_stat }) => {
      const statDiv = document.createElement("div");
      statDiv.className = "stats-wrap";
      statsWrapper.appendChild(statDiv);

      createAndAppendElement(statDiv, "p", {
        className: "body3-fonts stats",
        textContent: statNameMapping[stat.name] ?? stat.name,
      });
      createAndAppendElement(statDiv, "p", {
        className: "body3-fonts",
        textContent: String(base_stat).padStart(3, "0"),
      });
      createAndAppendElement(statDiv, "progress", {
        className: "progress-bar",
        value: base_stat,
        max: 100,
      });
    });

    setTypeBackgroundColor(pokemon);
  }
}

function getEnglishFlavorText(pokemonSpecies) {
  for (let entry of pokemonSpecies.flavor_text_entries) {
    if (entry.language.name === "en") {
      let flavor = entry.flavor_text.replace(/\f/g, " ");
      return flavor;
    }
  }
  return "";
}

const MAX_POKEMONS = 649;

function updateNavigation(currentId) {
  let prevId = currentId - 1;
  let nextId = currentId + 1;

  if (prevId < 1) {
    prevId = MAX_POKEMONS;
  }
  if (nextId > MAX_POKEMONS) {
    nextId = 1;
  }

  const formatId = (id) => `#${String(id).padStart(3, "0")}`;

  if (prevIdSpan) prevIdSpan.textContent = formatId(prevId);
  if (currentIdSpanDisplaySpan)
    currentIdSpanDisplaySpan.textContent = formatId(currentId);
  if (nextIdSpan) nextIdSpan.textContent = formatId(nextId);

  const leftArrow = document.querySelector("#leftArrow");
  const rightArrow = document.querySelector("#rightArrow");

  if (leftArrow) leftArrow.href = `./detail.html?id=${prevId}`;
  if (rightArrow) rightArrow.href = `./detail.html?id=${nextId}`;
}
