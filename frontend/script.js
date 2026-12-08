const list = document.querySelector("#movie-list");
const catalogStatus = document.querySelector("#catalog-status");
const preview = document.querySelector(".movie-preview");
const dialog = document.querySelector("#movie-dialog");

const previewTitle = document.querySelector("#preview-title");
const previewGenre = document.querySelector("#preview-genre");
const previewDescription = document.querySelector("#preview-description");

const dialogTitle = document.querySelector("#dialog-title");
const dialogGenre = document.querySelector("#dialog-genre");
const dialogDescription = document.querySelector("#dialog-description");

let selectedButton;

function selectMovie(movie, button) {
  selectedButton?.removeAttribute("aria-current");
  button.setAttribute("aria-current", "true");
  selectedButton = button;

  previewTitle.textContent = movie.title;
  previewGenre.textContent = movie.genre;
  previewDescription.textContent = movie.description;
}

function renderMovie(movie, index) {
  const item = document.createElement("li");
  item.style.setProperty("--card-delay", `${index * 55}ms`);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "movie-card";
  button.setAttribute("aria-haspopup", "dialog");

  const title = document.createElement("strong");
  title.textContent = movie.title;

  const genre = document.createElement("span");
  genre.className = "movie-genre";
  genre.textContent = movie.genre;

  button.append(title, genre);
  item.append(button);
  list.append(item);

  if (index === 0) {
    selectMovie(movie, button);
  }

  button.addEventListener("click", () => {
    selectMovie(movie, button);
    dialogTitle.textContent = movie.title;
    dialogGenre.textContent = movie.genre;
    dialogDescription.textContent = movie.description;
    dialog.showModal();
  });
}

dialog.addEventListener("close", () => {
  selectedButton?.focus();
});

async function loadMovies() {
  catalogStatus.textContent = "Загружаем фильмы…";
  catalogStatus.classList.add("is-loading");

  try {
    const response = await fetch(import.meta.env.BASE_URL + "movies.json");

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const movies = await response.json();

    if (movies.length === 0) {
      catalogStatus.textContent = "В каталоге пока нет фильмов.";
      return;
    }

    movies.forEach(renderMovie);
    preview.hidden = false;
    catalogStatus.textContent = "";
  } catch (error) {
    catalogStatus.textContent = "Каталог не загрузился. Обновите страницу.";
    console.error("Ошибка загрузки каталога", error);
  } finally {
    catalogStatus.classList.remove("is-loading");
  }
}

loadMovies();
