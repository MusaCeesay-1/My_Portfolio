const filters = document.querySelector(".skill-filters");
const buttons = filters.querySelectorAll("button");
const areas = document.querySelectorAll(".skill");

function showSkills(group) {
  let total = 0;
  for (const area of areas) {
    area.hidden = group !== "all" && area.dataset.area !== group;
    if (!area.hidden) total++;
  }
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === group));
  }
  filters.querySelector('[role="status"]').textContent = total + " areas";
}

filters.hidden = false;
for (const button of buttons) {
  button.addEventListener("click", () => {
    if (location.hash) history.replaceState(null, "", location.href.split("#")[0]);
    showSkills(button.dataset.filter);
  });
}

// Reveal a filtered category before following a technology link.
document.querySelector(".toolbelt").addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link && document.getElementById(link.hash.slice(1)).hidden) showSkills("all");
});
window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches(".skill[hidden]")) {
    showSkills("all");
    target.scrollIntoView();
  }
});
