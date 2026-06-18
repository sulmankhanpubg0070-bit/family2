(function () {
  "use strict";

  const STORAGE_KEY = "familyTree.v1";

  /** @type {Array<Object>} */
  let people = load();

  // ---------- persistence ----------
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn("Could not read saved tree, falling back to default.", e);
    }
    return clone(window.DEFAULT_FAMILY || []);
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(people));
    } catch (e) {
      console.warn("Could not save tree.", e);
    }
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function uid() {
    return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function byId(id) {
    return people.find((p) => p.id === id) || null;
  }

  // A person is a "spouse" of someone if another person lists them via `spouse`.
  function spouseOwners() {
    const set = new Set();
    people.forEach((p) => { if (p.spouse) set.add(p.spouse); });
    return set;
  }

  // Blood-line roots: no parent and not attached as someone's spouse.
  function roots() {
    const spouses = spouseOwners();
    return people.filter((p) => !p.parent && !spouses.has(p.id));
  }

  function childrenOf(id) {
    return people.filter((p) => p.parent === id);
  }

  // ---------- rendering ----------
  const treeEl = document.getElementById("tree");
  const emptyState = document.getElementById("emptyState");

  function genderClass(g) {
    return g === "f" ? "female" : g === "x" ? "other" : "male";
  }

  function defaultEmoji(g) {
    return g === "f" ? "👩" : g === "x" ? "🧑" : "👨";
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function avatarHtml(p) {
    const photo = (p.photo || "").trim();
    if (photo && /^(https?:)?\/\//.test(photo)) {
      return `<img src="${escapeHtml(photo)}" alt="${escapeHtml(p.name)}" />`;
    }
    return escapeHtml(photo || defaultEmoji(p.gender));
  }

  function datesText(p) {
    if (!p.born && !p.died) return "";
    return `${escapeHtml(p.born || "?")}${p.died ? " – " + escapeHtml(p.died) : ""}`;
  }

  function cardHtml(p) {
    const dates = datesText(p);
    return (
      `<div class="card ${genderClass(p.gender)}" data-id="${p.id}" tabindex="0" role="button">` +
        `<div class="avatar">${avatarHtml(p)}</div>` +
        `<div class="name">${escapeHtml(p.name)}</div>` +
        (dates ? `<div class="dates">${dates}</div>` : "") +
        (p.note ? `<div class="note">${escapeHtml(p.note)}</div>` : "") +
        `<div class="add-child">+ add child</div>` +
      `</div>`
    );
  }

  // Render a person, their spouse, and recurse into children.
  function nodeHtml(p) {
    const sp = p.spouse ? byId(p.spouse) : null;
    const couple =
      `<div class="couple">` +
        cardHtml(p) +
        (sp ? `<div class="link"></div>` + cardHtml(sp) : "") +
      `</div>`;

    const kids = childrenOf(p.id);
    let childrenHtml = "";
    if (kids.length) {
      childrenHtml = `<ul>${kids.map((k) => `<li>${nodeHtml(k)}</li>`).join("")}</ul>`;
    }
    return couple + childrenHtml;
  }

  function render() {
    const rootList = roots();
    if (!people.length) {
      treeEl.innerHTML = "";
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;
    treeEl.innerHTML =
      `<ul>${rootList.map((r) => `<li>${nodeHtml(r)}</li>`).join("")}</ul>`;
    applySearch();
  }

  // ---------- editing ----------
  const dialog = document.getElementById("editDialog");
  const form = document.getElementById("editForm");
  const dialogTitle = document.getElementById("dialogTitle");
  const parentSelect = form.elements.parent;
  const parentField = document.getElementById("parentField");
  const deleteBtn = document.getElementById("deleteBtn");

  let editingId = null;       // id being edited, or null when adding
  let presetParent = null;    // parent id when adding a child

  function populateParentOptions(excludeId) {
    const opts = ['<option value="">— Top of tree (no parent) —</option>'];
    people.forEach((p) => {
      if (p.id === excludeId) return;
      opts.push(`<option value="${p.id}">${escapeHtml(p.name)}</option>`);
    });
    parentSelect.innerHTML = opts.join("");
  }

  function openAdd(parentId) {
    editingId = null;
    presetParent = parentId || null;
    dialogTitle.textContent = parentId ? "Add child" : "Add member";
    form.reset();
    populateParentOptions(null);
    parentSelect.value = parentId || "";
    parentField.hidden = false;
    deleteBtn.hidden = true;
    dialog.showModal();
    form.elements.name.focus();
  }

  function openEdit(id) {
    const p = byId(id);
    if (!p) return;
    editingId = id;
    presetParent = null;
    dialogTitle.textContent = "Edit member";
    form.reset();
    form.elements.name.value = p.name || "";
    form.elements.gender.value = p.gender || "m";
    form.elements.born.value = p.born || "";
    form.elements.died.value = p.died || "";
    form.elements.photo.value = p.photo || "";
    form.elements.note.value = p.note || "";
    populateParentOptions(id);
    parentSelect.value = p.parent || "";
    parentField.hidden = false;
    deleteBtn.hidden = false;
    dialog.showModal();
    form.elements.name.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = {
      name: (form.elements.name.value || "").trim(),
      gender: form.elements.gender.value,
      born: (form.elements.born.value || "").trim(),
      died: (form.elements.died.value || "").trim(),
      photo: (form.elements.photo.value || "").trim(),
      note: (form.elements.note.value || "").trim(),
      parent: form.elements.parent.value || null
    };
    if (!data.name) return;

    if (editingId) {
      const p = byId(editingId);
      Object.assign(p, data);
    } else {
      people.push(Object.assign({ id: uid(), spouse: null }, data));
    }
    save();
    render();
    dialog.close();
  });

  deleteBtn.addEventListener("click", function () {
    if (!editingId) return;
    const p = byId(editingId);
    if (!p) return;
    const kids = childrenOf(editingId);
    const msg = kids.length
      ? `Delete "${p.name}"? Their ${kids.length} child(ren) will move up to the top of the tree.`
      : `Delete "${p.name}"?`;
    if (!confirm(msg)) return;

    people.forEach((x) => {
      if (x.parent === editingId) x.parent = null;
      if (x.spouse === editingId) x.spouse = null;
    });
    people = people.filter((x) => x.id !== editingId);
    save();
    render();
    dialog.close();
  });

  document.getElementById("cancelBtn").addEventListener("click", () => dialog.close());

  // Click / keyboard on a card
  treeEl.addEventListener("click", function (e) {
    const addChild = e.target.closest(".add-child");
    const card = e.target.closest(".card");
    if (!card) return;
    const id = card.getAttribute("data-id");
    if (addChild) openAdd(id);
    else openEdit(id);
  });
  treeEl.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".card");
    if (!card) return;
    e.preventDefault();
    openEdit(card.getAttribute("data-id"));
  });

  // ---------- toolbar ----------
  document.getElementById("addRootBtn").addEventListener("click", () => openAdd(null));

  document.getElementById("resetBtn").addEventListener("click", function () {
    if (!confirm("Restore the sample family? This replaces your current tree.")) return;
    people = clone(window.DEFAULT_FAMILY || []);
    save();
    render();
  });

  // ---------- search ----------
  const searchInput = document.getElementById("search");
  function applySearch() {
    const q = (searchInput.value || "").trim().toLowerCase();
    const cards = treeEl.querySelectorAll(".card");
    cards.forEach((c) => {
      c.classList.remove("match", "dim");
      if (!q) return;
      const p = byId(c.getAttribute("data-id"));
      const hit = p && p.name.toLowerCase().includes(q);
      c.classList.add(hit ? "match" : "dim");
    });
  }
  searchInput.addEventListener("input", applySearch);

  // ---------- go ----------
  render();
})();
