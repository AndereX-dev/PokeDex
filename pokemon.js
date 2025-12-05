const MAX_POKEMON = 649;
const listWrapper = document.querySelector(".list-wrapper");
const searchInput = document.querySelector("#search-input");
const numberFilter = document.querySelector("#number");
const nameFilter = document.querySelector("#name");
const notFoundMessage = document.querySelector("#not-found-message");
const closeButton = document.querySelector(".search-close-icon");

let allPokemons = [];

fetch(`https://pokeapi.co/api/v2/pokemon?limit=${MAX_POKEMON}`)
  .then((response) => response.json())
  .then((data) => {
    allPokemons = data.results;
    displayPokemons(allPokemons);
    /*console.log(data);
    console.log(data.results);
    console.log(data.results[0]);
    console.log(data.results[0]).name;
    console.log(data.results[0].url);
    console.log(allPokemons);*/
  })
  .catch((error) => {
    console.error("Failed to fetch Pokémon list:", error);
  });

async function fetchPokemonDataBeforeRedirect(id) {
  try {
    await Promise.all([
      fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then((res) =>
        res.json()
      ),
      fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`).then((res) =>
        res.json()
      ),
    ]);
    return true;
  } catch (error) {
    console.error("Failed to fetch Pokémon data before redirecting");
    return false;
  }
}

function displayPokemons(pokemonList) {
  if (!listWrapper) return;

  const list = Array.isArray(pokemonList) ? pokemonList : allPokemons;

  listWrapper.innerHTML = "";

  list.forEach((pokemon) => {
    const pokemonID = pokemon.url.split("/").filter(Boolean).pop();
    const listItem = document.createElement("div");
    listItem.className = "list-item";
    listItem.innerHTML = `
            <div class="number-wrap">
            <p class="caption-fonts">#${pokemonID}</p>
            </div>
            <div class="img-wrap">
            <img src="https://raw.githubusercontent.com/pokeapi/sprites/master/sprites/pokemon/other/dream-world/${pokemonID}.svg" alt="${pokemon.name}">
            </div>
            <div class="name-wrap">
                <p class="body3-fonts">${pokemon.name}</p>
            </div>
        `;

    listItem.addEventListener("click", async (event) => {
      event.preventDefault();
      console.log(event);
      const success = await fetchPokemonDataBeforeRedirect(pokemonID);

      if (success) {
        window.location.href = `./detail.html?id=${pokemonID}`;
      }
    });

    listWrapper.appendChild(listItem);
  });
}

function handleSearch() {
  const searchTerm = searchInput.value.toLowerCase();
  let filteredPokemons = allPokemons;

  if (numberFilter?.checked) {
    filteredPokemons = allPokemons.filter((pokemon) => {
      const pokemonID = pokemon.url.split("/").filter(Boolean).pop();
      const paddedID = pokemonID.padStart(3, "0");
      const paddedSearchTerm = searchTerm.padStart(3, "0");
      return paddedID.startsWith(paddedSearchTerm);
    });
  } else if (nameFilter?.checked) {
    filteredPokemons = allPokemons.filter((pokemon) =>
      pokemon.name.toLowerCase().startsWith(searchTerm)
    );
  }

  displayPokemons(filteredPokemons);

  if (notFoundMessage) {
    notFoundMessage.style.display =
      filteredPokemons.length === 0 ? "block" : "none";
  }
  if (closeButton) {
    closeButton.classList.toggle(
      "search-close-icon-visible",
      searchTerm.length > 0
    );
  }
}

function clearSearch() {
  if (searchInput) searchInput.value = "";
  displayPokemons(allPokemons);
  if (notFoundMessage) notFoundMessage.style.display = "none";
  if (closeButton) closeButton.classList.remove("search-close-icon-visible");
}

if (searchInput) {
  searchInput.addEventListener("keyup", handleSearch);
}

if (closeButton) {
  closeButton.addEventListener("click", clearSearch);
}

if (nameFilter) {
  nameFilter.addEventListener("change", handleSearch);
}

if (numberFilter) {
  numberFilter.addEventListener("change", handleSearch);
}

document.getElementById("sort-icon").addEventListener("click", () => {
  document
    .querySelector(".filter-wrapper")
    .classList.toggle("filter-wrapper-open");
});
