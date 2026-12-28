(function () {
  "use strict";

  const STORAGE_KEY = "transcheck_saved_checklists_v1";

  const CATEGORIES = [
    "Identity Documents",
    "Civil Certificates",
    "Academic Records",
    "Legal & Court",
    "Employment & Financial"
  ];

  const DEFAULT_SAVED = [
    {
      id: "sc-1",
      title: "Passport & National ID Renewal",
      category: "Identity Documents",
      updatedAt: "Today",
      tasks: [
        { id: "t1", text: "Scan passport bio page in colour", done: true },
        { id: "t2", text: "Verify exact spelling of full name", done: true },
        { id: "t3", text: "Attach national ID front and back", done: false }
      ]
    },
    {
      id: "sc-2",
      title: "Marriage & Birth Certificate Packet",
      category: "Civil Certificates",
      updatedAt: "Yesterday",
      tasks: [
        { id: "t4", text: "Locate official government-issued originals", done: true },
        { id: "t5", text: "Check if Apostille is required first", done: false },
        { id: "t6", text: "Upload reverse-side stamps and seals", done: false }
      ]
    },
    {
      id: "sc-3",
      title: "University Admissions Transcripts",
      category: "Academic Records",
      updatedAt: "2 days ago",
      tasks: [
        { id: "t7", text: "Gather degree certificate copy", done: true },
        { id: "t8", text: "Include semester grading scale page", done: true },
        { id: "t9", text: "Confirm certified PDF format with portal", done: true }
      ]
    }
  ];

  let state = {
    saved: loadSaved(),
    activeId: null,
    activeTitle: "",
    activeCategory: "Identity Documents",
    activeTasks: [],
    filterCategory: "All"
  };

  // Load first saved checklist by default so the workspace feels ready
  if (state.saved.length) {
    loadIntoEditor(state.saved[0]);
  }

  const els = {
    headerSavedCount: document.getElementById("headerSavedCount"),
    newChecklistBtn: document.getElementById("newChecklistBtn"),
    heroSaved: document.getElementById("heroSaved"),
    heroDone: document.getElementById("heroDone"),
    heroPending: document.getElementById("heroPending"),
    editorHeading: document.getElementById("editorHeading"),
    editorSub: document.getElementById("editorSub"),
    saveChecklistBtn: document.getElementById("saveChecklistBtn"),
    checklistTitle: document.getElementById("checklistTitle"),
    checklistCategory: document.getElementById("checklistCategory"),
    activeProgressLabel: document.getElementById("activeProgressLabel"),
    activePendingLabel: document.getElementById("activePendingLabel"),
    activeProgressBar: document.getElementById("activeProgressBar"),
    addTaskForm: document.getElementById("addTaskForm"),
    newTaskInput: document.getElementById("newTaskInput"),
    activeTasksList: document.getElementById("activeTasksList"),
    categoryTabs: document.getElementById("categoryTabs"),
    savedLibrary: document.getElementById("savedLibrary"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_SAVED.map((item) => ({ ...item, tasks: item.tasks.map((t) => ({ ...t })) }));
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return DEFAULT_SAVED.map((item) => ({ ...item, tasks: item.tasks.map((t) => ({ ...t })) }));
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.saved));
    } catch {
      // Ignore storage errors
    }
  }

  function loadIntoEditor(item) {
    state.activeId = item.id;
    state.activeTitle = item.title;
    state.activeCategory = item.category;
    state.activeTasks = item.tasks.map((t) => ({ ...t }));
  }

  function startNewChecklist() {
    state.activeId = null;
    state.activeTitle = "";
    state.activeCategory = "Identity Documents";
    state.activeTasks = [
      { id: `t-${Date.now()}-1`, text: "Prepare clear colour scan (front & back)", done: false },
      { id: `t-${Date.now()}-2`, text: "Verify passport spelling of names", done: false }
    ];
    syncEditorInputs();
    renderAll();
    els.checklistTitle.focus();
  }

  function syncEditorInputs() {
    els.checklistTitle.value = state.activeTitle;
    els.checklistCategory.value = state.activeCategory;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  function getStats(tasks) {
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const pending = total - done;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, pending, pct };
  }

  function renderStatsAndEditor() {
    const stats = getStats(state.activeTasks);

    els.headerSavedCount.textContent = state.saved.length === 1 ? "1 saved" : `${state.saved.length} saved`;
    els.heroSaved.textContent = String(state.saved.length);
    els.heroDone.textContent = String(stats.done);
    els.heroPending.textContent = String(stats.pending);

    els.editorHeading.textContent = state.activeId ? "Editing Saved Checklist" : "New Document Checklist";
    els.editorSub.textContent = state.activeId
      ? "Toggle tasks below and click Save Checklist to keep your progress."
      : "Give your checklist a name, choose a category, and click Save Checklist.";

    els.activeProgressLabel.textContent = `${stats.done} of ${stats.total} completed (${stats.pct}%)`;
    els.activePendingLabel.textContent = `${stats.pending} pending`;
    els.activeProgressBar.style.width = `${stats.pct}%`;

    if (!state.activeTasks.length) {
      els.activeTasksList.innerHTML = `<li class="empty-row">No tasks yet. Use the field above to add document requirements.</li>`;
      return;
    }

    els.activeTasksList.innerHTML = state.activeTasks
      .map(
        (task) => `
      <li class="task-row ${task.done ? "done" : ""}">
        <label class="task-label">
          <input type="checkbox" data-toggle-task="${escapeHtml(task.id)}" ${task.done ? "checked" : ""} />
          <span class="task-text">${escapeHtml(task.text)}</span>
        </label>
        <div class="task-right">
          <span class="pill ${task.done ? "pill-emerald" : "pill-amber"}">${task.done ? "Completed" : "Pending"}</span>
          <button type="button" class="btn-x" data-remove-task="${escapeHtml(task.id)}" aria-label="Remove task">✕</button>
        </div>
      </li>`
      )
      .join("");
  }

  function renderCategoryTabs() {
    const tabs = ["All", ...CATEGORIES];
    els.categoryTabs.innerHTML = tabs
      .map(
        (cat) => `
      <button type="button" class="cat-tab ${state.filterCategory === cat ? "active" : ""}" role="tab" aria-selected="${state.filterCategory === cat}" data-filter-cat="${escapeHtml(cat)}">
        ${escapeHtml(cat)}
      </button>`
      )
      .join("");
  }

  function renderLibrary() {
    const filtered =
      state.filterCategory === "All"
        ? state.saved
        : state.saved.filter((item) => item.category === state.filterCategory);

    if (!filtered.length) {
      els.savedLibrary.innerHTML = `<div class="empty-state">No saved checklists in this category yet. Save the checklist above to keep it here!</div>`;
      return;
    }

    const groups = new Map();
    filtered.forEach((item) => {
      if (!groups.has(item.category)) groups.set(item.category, []);
      groups.get(item.category).push(item);
    });

    els.savedLibrary.innerHTML = Array.from(groups.entries())
      .map(
        ([category, items]) => `
      <div>
        <div class="cat-group-head">
          <h3>${escapeHtml(category)}</h3>
          <span class="pill pill-blue">${items.length} saved</span>
        </div>
        <div class="saved-grid">
          ${items
            .map((item) => {
              const s = getStats(item.tasks);
              const isActive = item.id === state.activeId;
              return `
                <article class="saved-card ${isActive ? "active" : ""}">
                  <div>
                    <h4>${escapeHtml(item.title)}</h4>
                    <div class="saved-meta">Updated: ${escapeHtml(item.updatedAt)}</div>
                  </div>
                  <div class="saved-counts">
                    <span class="pill pill-emerald">${s.done} completed</span>
                    <span class="pill pill-amber">${s.pending} pending</span>
                  </div>
                  <div class="progress-track">
                    <span class="progress-fill" style="width: ${s.pct}%"></span>
                  </div>
                  <div class="saved-actions">
                    <button type="button" class="btn btn-primary btn-sm btn-open" data-open-id="${escapeHtml(item.id)}">
                      ${isActive ? "Currently Open" : "Open Checklist"}
                    </button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-delete-id="${escapeHtml(item.id)}">Delete</button>
                  </div>
                </article>`;
            })
            .join("")}
        </div>
      </div>`
      )
      .join("");
  }

  function renderAll() {
    renderStatsAndEditor();
    renderCategoryTabs();
    renderLibrary();
  }

  function saveCurrentChecklist() {
    const title = els.checklistTitle.value.trim();
    const category = els.checklistCategory.value;
    if (!title) {
      showToast("Please enter a checklist name before saving.");
      els.checklistTitle.focus();
      return;
    }

    const updatedAt = new Date().toLocaleDateString(undefined, { dateStyle: "medium" });

    if (state.activeId) {
      const idx = state.saved.findIndex((item) => item.id === state.activeId);
      if (idx !== -1) {
        state.saved[idx] = {
          ...state.saved[idx],
          title,
          category,
          updatedAt,
          tasks: state.activeTasks.map((t) => ({ ...t }))
        };
      }
      showToast(`Saved updates to "${title}".`);
    } else {
      const newItem = {
        id: `sc-${Date.now()}`,
        title,
        category,
        updatedAt,
        tasks: state.activeTasks.map((t) => ({ ...t }))
      };
      state.saved.unshift(newItem);
      state.activeId = newItem.id;
      showToast(`Checklist "${title}" saved under ${category}!`);
    }

    state.activeTitle = title;
    state.activeCategory = category;
    persistSaved();
    renderAll();
  }

  function bindEvents() {
    els.newChecklistBtn.addEventListener("click", startNewChecklist);
    els.saveChecklistBtn.addEventListener("click", saveCurrentChecklist);

    els.addTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = els.newTaskInput.value.trim();
      if (!text) return;
      state.activeTasks.push({ id: `t-${Date.now()}`, text, done: false });
      els.newTaskInput.value = "";
      renderStatsAndEditor();
    });

    els.activeTasksList.addEventListener("change", (e) => {
      const cb = e.target.closest("[data-toggle-task]");
      if (!cb) return;
      const task = state.activeTasks.find((t) => t.id === cb.dataset.toggleTask);
      if (!task) return;
      task.done = cb.checked;
      renderStatsAndEditor();
    });

    els.activeTasksList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-task]");
      if (!btn) return;
      state.activeTasks = state.activeTasks.filter((t) => t.id !== btn.dataset.removeTask);
      renderStatsAndEditor();
    });

    els.categoryTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-filter-cat]");
      if (!tab) return;
      state.filterCategory = tab.dataset.filterCat;
      renderCategoryTabs();
      renderLibrary();
    });

    els.savedLibrary.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-id]");
      if (openBtn) {
        const found = state.saved.find((item) => item.id === openBtn.dataset.openId);
        if (!found) return;
        loadIntoEditor(found);
        syncEditorInputs();
        renderAll();
        document.querySelector(".workspace-card").scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Opened "${found.title}".`);
        return;
      }

      const delBtn = e.target.closest("[data-delete-id]");
      if (delBtn) {
        const id = delBtn.dataset.deleteId;
        state.saved = state.saved.filter((item) => item.id !== id);
        if (state.activeId === id) {
          state.activeId = null;
        }
        persistSaved();
        renderAll();
        showToast("Saved checklist deleted.");
      }
    });
  }

  syncEditorInputs();
  renderAll();
  bindEvents();
})();
