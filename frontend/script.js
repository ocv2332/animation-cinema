import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const motion = gsap.matchMedia();

motion.add("(prefers-reduced-motion: no-preference)", () => {
  const entrance = { y: 16, opacity: 0, duration: 0.4 };

  gsap.timeline({ defaults: { ease: "power2.out" } })
    .from(".hero h1", entrance)
    .from(".hero p", entrance, "-=0.15")
    .from(".hero .primary-link", entrance, "-=0.15");

  const sections = document.querySelectorAll("#benefits, .catalog, #contacts");

  sections.forEach((section) => {
    gsap.from(section.querySelectorAll("[data-reveal]"), {
      y: 20,
      opacity: 0,
      duration: 0.5,
      stagger: 0.12,
      ease: "power2.out",
      scrollTrigger: {
        trigger: section,
        start: "clamp(top 82%)",
        once: true,
      },
    });
  });

  const gallery = gsap.timeline({ paused: true }).from(".collection-list li", {
    y: 16,
    opacity: 0.25,
    duration: 0.65,
    stagger: 0.3,
    immediateRender: false,
  });

  const controls = document.querySelector("#gallery-controls");
  const controller = new AbortController();
  const options = { signal: controller.signal };

  controls.hidden = false;
  controls.querySelector("[data-play]").addEventListener("click", () => gallery.play(), options);
  controls.querySelector("[data-pause]").addEventListener("click", () => gallery.pause(), options);
  controls.querySelector("[data-restart]").addEventListener("click", () => gallery.restart(), options);

  return () => {
    controller.abort();
    controls.hidden = true;
  };
});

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
    const response = await fetch("/api/movies");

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
    ScrollTrigger.refresh();
    catalogStatus.textContent = "";
  } catch (error) {
    catalogStatus.textContent = "Каталог не загрузился. Обновите страницу.";
    console.error("Ошибка загрузки каталога", error);
  } finally {
    catalogStatus.classList.remove("is-loading");
  }
}

loadMovies();

const projectorSection = document.querySelector("#projector");
const projectorStatus = document.querySelector("#projector-status");

const projectorObserver = new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;

  observer.disconnect();
  import("./projector.js").catch((error) => {
    projectorStatus.textContent = "Не удалось загрузить 3D-сцену.";
    projectorStatus.hidden = false;
    console.error("Ошибка загрузки 3D-сцены", error);
  });
}, { rootMargin: "200px 0px" });

projectorObserver.observe(projectorSection);