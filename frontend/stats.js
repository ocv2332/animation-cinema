const stats = {
  week: {
    label: "Неделя",
    views: 120,
    completion: 65,
    saved: 36,
    path: "M32 155 L114 140 L197 147 L280 112 L362 125 L445 95 L528 81",
  },
  month: {
    label: "Месяц",
    views: 480,
    completion: 73,
    saved: 165,
    path: "M32 160 L114 123 L197 136 L280 101 L362 115 L445 81 L528 70",
  },
  year: {
    label: "Год",
    views: 1240,
    completion: 81,
    saved: 510,
    path: "M32 165 L114 146 L197 111 L280 124 L362 92 L445 99 L528 67",
  },
};

const periods = document.querySelector("#stats-periods");
const buttons = periods.querySelectorAll("[data-period]");
const viewsLine = document.querySelector("#views-line");
const ring = document.querySelector("#completion-ring");
const bar = document.querySelector("#saved-bar");
const summary = document.querySelector("#chart-summary");
const status = document.querySelector("#stats-status");

const views = document.querySelector("#stat-views");
const completion = document.querySelector("#stat-completion");
const saved = document.querySelector("#stat-saved");

const ringLength = ring.getTotalLength();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const format = new Intl.NumberFormat("ru");
let lineAnimation;

function selectPeriod(button) {
  const data = stats[button.dataset.period];

  for (const periodButton of buttons) {
    periodButton.setAttribute("aria-pressed", String(periodButton === button));
  }

  views.textContent = format.format(data.views);
  completion.textContent = `${data.completion}%`;
  saved.textContent = format.format(data.saved);

  const description =
    `${data.label}. Просмотры: ${views.textContent}. ` +
    `Досмотры: ${completion.textContent}. Добавления в список: ${saved.textContent}.`;

  summary.textContent = description;
  status.textContent = description;

  ring.style.strokeDashoffset = String(ringLength * (1 - data.completion / 100));
  bar.style.setProperty("--saved-share", String(data.saved / data.views));

  lineAnimation?.cancel();
  viewsLine.setAttribute("d", data.path);
  const length = viewsLine.getTotalLength();
  viewsLine.style.strokeDasharray = String(length);

  if (!reduceMotion.matches) {
    lineAnimation = viewsLine.animate(
      [{ strokeDashoffset: String(length) }, { strokeDashoffset: "0" }],
      { duration: 550, easing: "ease-out" },
    );
  }
}

ring.style.strokeDasharray = String(ringLength);
ring.style.strokeDashoffset = String(ringLength * (1 - stats.week.completion / 100));

for (const button of buttons) {
  button.addEventListener("click", () => selectPeriod(button));
}

reduceMotion.addEventListener("change", (event) => {
  if (event.matches) lineAnimation?.cancel();
});

periods.hidden = false;