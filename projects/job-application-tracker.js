(() => {
  const STORAGE_KEY = "musa-job-applications-v1";
  const form = document.querySelector("#applicationForm");
  const table = document.querySelector("#applicationsTable");
  const searchInput = document.querySelector("#searchInput");
  const filterStatus = document.querySelector("#filterStatus");
  const formTitle = document.querySelector("#formTitle");
  const saveButton = document.querySelector("#saveButton");
  const cancelEdit = document.querySelector("#cancelEdit");

  const fields = {
    id: document.querySelector("#applicationId"),
    company: document.querySelector("#company"),
    role: document.querySelector("#role"),
    location: document.querySelector("#location"),
    status: document.querySelector("#status"),
    date: document.querySelector("#date"),
    jobLink: document.querySelector("#jobLink"),
    nextAction: document.querySelector("#nextAction")
  };

  let applications = loadApplications();

  function loadApplications() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(stored) ? stored : [];
    } catch (error) {
      return [];
    }
  }

  function saveApplications() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>'"]/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    })[character]);
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function statusLabel(status) {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  function resetForm() {
    form.reset();
    fields.id.value = "";
    fields.status.value = "applied";
    fields.date.value = new Date().toISOString().slice(0, 10);
    formTitle.textContent = "Add Application";
    saveButton.textContent = "Add Application";
    cancelEdit.hidden = true;
    document.querySelector(".optional-details").open = false;
  }

  function getVisibleApplications() {
    const search = searchInput.value.trim().toLowerCase();
    const status = filterStatus.value;
    return applications
      .filter(application => {
        const matchesStatus = status === "all" || application.status === status;
        const haystack = `${application.company} ${application.role} ${application.location}`.toLowerCase();
        return matchesStatus && (!search || haystack.includes(search));
      })
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }

  function render() {
    const visible = getVisibleApplications();
    table.innerHTML = visible.length ? visible.map(application => {
      const company = application.jobLink
        ? `<a href="${escapeHtml(application.jobLink)}" target="_blank" rel="noopener noreferrer">${escapeHtml(application.company)}</a>`
        : escapeHtml(application.company);
      return `<tr>
        <td><strong>${company}</strong></td>
        <td>${escapeHtml(application.role)}</td>
        <td>${escapeHtml(application.location || "—")}</td>
        <td><span class="status ${escapeHtml(application.status)}">${statusLabel(application.status)}</span></td>
        <td>${formatDate(application.date)}</td>
        <td>${escapeHtml(application.nextAction || "—")}</td>
        <td><div class="row-actions">
          <button class="icon-btn edit-btn" type="button" data-id="${application.id}" aria-label="Edit ${escapeHtml(application.company)}">Edit</button>
          <button class="icon-btn delete-btn" type="button" data-id="${application.id}" aria-label="Delete ${escapeHtml(application.company)}">Delete</button>
        </div></td>
      </tr>`;
    }).join("") : `<tr><td class="empty" colspan="7">No applications match this view.</td></tr>`;

    const interviewStatuses = applications.filter(application => application.status === "interview").length;
    document.querySelector("#totalMetric").textContent = applications.length;
    document.querySelector("#appliedMetric").textContent = applications.filter(application => application.status === "applied").length;
    document.querySelector("#interviewMetric").textContent = interviewStatuses;
    document.querySelector("#offerMetric").textContent = applications.filter(application => application.status === "offer").length;
    document.querySelector("#heroCount").textContent = applications.length;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const id = fields.id.value;
    const application = {
      id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      company: fields.company.value.trim(),
      role: fields.role.value.trim(),
      location: fields.location.value.trim(),
      status: fields.status.value,
      date: fields.date.value,
      jobLink: fields.jobLink.value.trim(),
      nextAction: fields.nextAction.value.trim()
    };

    if (id) {
      applications = applications.map(item => item.id === id ? application : item);
    } else {
      applications.push(application);
    }
    saveApplications();
    resetForm();
    render();
    fields.company.focus();
  });

  table.addEventListener("click", event => {
    const editButton = event.target.closest(".edit-btn");
    const deleteButton = event.target.closest(".delete-btn");
    if (editButton) {
      const application = applications.find(item => item.id === editButton.dataset.id);
      if (!application) return;
      fields.id.value = application.id;
      fields.company.value = application.company;
      fields.role.value = application.role;
      fields.location.value = application.location;
      fields.status.value = application.status;
      fields.date.value = application.date;
      fields.jobLink.value = application.jobLink;
      fields.nextAction.value = application.nextAction;
      formTitle.textContent = "Edit Application";
      saveButton.textContent = "Save Changes";
      cancelEdit.hidden = false;
      document.querySelector(".workspace").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (deleteButton) {
      applications = applications.filter(item => item.id !== deleteButton.dataset.id);
      saveApplications();
      resetForm();
      render();
    }
  });

  cancelEdit.addEventListener("click", resetForm);
  searchInput.addEventListener("input", render);
  filterStatus.addEventListener("change", render);

  function exportCsv() {
    if (!applications.length) return;
    const headers = ["Company", "Role", "Location", "Status", "Application Date", "Job Link", "Next Action"];
    const rows = applications.map(application => [
      application.company, application.role, application.location, statusLabel(application.status),
      application.date, application.jobLink, application.nextAction
    ]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "job-applications.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  document.querySelectorAll(".export-btn, .export-hero").forEach(button => button.addEventListener("click", exportCsv));
  document.querySelector(".clear-btn").addEventListener("click", () => {
    if (!applications.length) return;
    if (window.confirm("Clear all tracked applications?")) {
      applications = [];
      saveApplications();
      resetForm();
      render();
    }
  });

  const themeToggle = document.querySelector(".theme-toggle");
  function syncThemeButton() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeToggle.textContent = dark ? "Light Mode" : "Dark Mode";
    themeToggle.setAttribute("aria-pressed", String(dark));
  }
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
    syncThemeButton();
  });

  document.querySelectorAll(".quick-add-btn, .quick-add-link").forEach(button => {
    button.addEventListener("click", () => {
      setTimeout(() => {
        document.querySelector(".workspace").scrollIntoView({ behavior: "smooth", block: "start" });
        fields.company.focus();
      }, 100);
    });
  });

  resetForm();
  syncThemeButton();
  render();
})();
