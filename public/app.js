const state = {
  books: [],
  testament: "AT",
  currentView: "biblia",
  selectedBook: null,
  selectedChapter: 1,
  notes: [],
  introHtml: null,
  introBookCode: null
};

const el = (id) => document.getElementById(id);
const contentEl = () => document.getElementById("content");
const crumbsEl = () => document.getElementById("crumbs");
const statusPill = () => document.getElementById("statusPill");

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setStatus(text) { statusPill().textContent = text; }
function setCrumbs(html) { crumbsEl().innerHTML = html; }

async function api(path) {
  const res = await fetch(path);
  if (!res.ok) {
    let msg = "Erro ao carregar dados";
    try { const j = await res.json(); msg = j.error || msg; } catch (e) {}
    throw new Error(msg);
  }
  return res.json();
}

function renderBookList() {
  const list = el("bookList");
  const books = state.books.filter((b) => b.testament === state.testament);
  list.innerHTML = books.map((b) => {
    const active = state.selectedBook && state.selectedBook.code === b.code ? "active" : "";
    return '<button class="book-btn ' + active + '" data-book="' + b.code + '">' +
      '<span>' + escapeHtml(b.name) + '</span>' +
      '<span class="book-count">' + b.noteCount + '</span>' +
      '</button>';
  }).join("");

  list.querySelectorAll("[data-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.getAttribute("data-book");
      selectBook(code, 1);
    });
  });
}

function setActiveNav(view) {
  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-view") === view);
  });
  el("booksSection").style.display = view === "biblia" ? "block" : "none";
}

async function loadBooks() {
  state.books = await api("/api/livros");
  const totalNotes = state.books.reduce((acc, b) => acc + (b.noteCount || 0), 0);
  setStatus(totalNotes + " notas");
  renderBookList();
}

async function selectBook(code, chapter) {
  state.currentView = "biblia";
  setActiveNav("biblia");
  state.selectedBook = state.books.find((b) => b.code === code);
  state.selectedChapter = chapter || 1;
  renderBookList();
  await loadChapter();
}

async function loadChapter() {
  const book = state.selectedBook;
  if (!book) return;
  setCrumbs("<strong>Bíblia</strong> / " + escapeHtml(book.name) + " / Capítulo " + state.selectedChapter);
  contentEl().innerHTML = '<div class="loading">Carregando capítulo...</div>';

  try {
    const data = await api("/api/notas/" + book.code + "/" + state.selectedChapter);
    let introData = { html: "" };
    if (state.introBookCode === book.code && state.introHtml) {
      introData = { html: state.introHtml };
    } else {
      introData = await api("/api/introducao/" + book.code).catch(() => ({ html: "" }));
    }
    state.introHtml = introData.html || "";
    state.introBookCode = book.code;
    state.notes = data.notes || [];
    state.verses = data.verses || [];
    state.translation = data.translation || "ACF";
    renderBibleView(book, state.verses, state.notes);
  } catch (err) {
    contentEl().innerHTML = '<div class="error-msg">' + escapeHtml(err.message) + '</div>';
  }
}

function notesForVerse(notes, verseNum) {
  return notes.filter((n) => verseNum >= Number(n.veri) && verseNum <= Number(n.verf));
}

function renderBibleView(book, verses, notes) {
  const chapters = [];
  for (let i = 1; i <= book.chapters; i++) chapters.push(i);

  const chapterButtons = chapters.map((n) => {
    const active = n === state.selectedChapter ? "active" : "";
    return '<button class="ch-btn ' + active + '" data-ch="' + n + '">' + n + '</button>';
  }).join("");

  let versesHtml = "";
  if (!verses.length) {
    versesHtml = '<div class="empty-block">Texto bíblico não disponível para este capítulo.</div>';
  } else {
    versesHtml = '<div class="verses-list">' + verses.map((v) => {
      const vNotes = notesForVerse(notes, v.verse);
      const hasNote = vNotes.length > 0;
      const noteHtml = vNotes.map((n) => {
        const range = n.veri === n.verf ? (n.veri) : (n.veri + "-" + n.verf);
        return '<div class="verse-note">' +
          '<div class="verse-note-label">Nota Apostólica · ' + escapeHtml(book.name) + ' ' + n.cap + ':' + range + '</div>' +
          '<div class="verse-note-text">' + escapeHtml(n.texto) + '</div>' +
        '</div>';
      }).join("");
      return '<div class="verse-row ' + (hasNote ? 'has-note' : '') + '">' +
        '<div class="verse-main">' +
          '<span class="verse-num">' + v.verse + '</span>' +
          '<span class="verse-text">' + escapeHtml(v.text) + '</span>' +
        '</div>' +
        (noteHtml ? '<div class="verse-notes">' + noteHtml + '</div>' : '') +
      '</div>';
    }).join("") + '</div>';
  }

  const introSafe = sanitizeIntro(state.introHtml);
  const translation = state.translation || "ACF";

  contentEl().innerHTML =
    '<div class="page-header">' +
      '<h1 class="page-title">' + escapeHtml(book.name) + ' <span class="chapter-badge">' + state.selectedChapter + '</span></h1>' +
      '<p class="page-subtitle">Texto bíblico (' + escapeHtml(translation) + ') com notas da Bíblia Apostólica. As notas são o conteúdo extraído do aplicativo.</p>' +
    '</div>' +
    '<div class="intro-card">' +
      '<button class="intro-toggle" id="introToggle">Mostrar introdução do livro</button>' +
      '<div class="intro-body hidden" id="introBody">' + introSafe + '</div>' +
    '</div>' +
    '<div class="layout-bible">' +
      '<aside class="panel">' +
        '<div class="panel-header"><h2 class="panel-title">Capítulos</h2></div>' +
        '<div class="panel-body"><div class="chapter-grid">' + chapterButtons + '</div></div>' +
      '</aside>' +
      '<section>' +
        '<div class="chapter-toolbar">' +
          '<div class="chapter-toolbar-left">' +
            '<h2 class="chapter-heading">Capítulo ' + state.selectedChapter + '</h2>' +
            '<span class="chapter-meta">' + verses.length + ' versículos · ' + notes.length + ' notas</span>' +
          '</div>' +
          '<div class="chapter-toolbar-right">' +
            '<span class="source-badge">Texto: ' + escapeHtml(translation) + '</span>' +
            '<span class="source-badge source-badge-note">Notas: Apostólica</span>' +
          '</div>' +
        '</div>' +
        versesHtml +
      '</section>' +
    '</div>';

  contentEl().querySelectorAll("[data-ch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedChapter = Number(btn.getAttribute("data-ch"));
      loadChapter();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  const toggle = el("introToggle");
  const body = el("introBody");
  toggle.addEventListener("click", () => {
    const hidden = body.classList.toggle("hidden");
    toggle.textContent = hidden ? "Mostrar introdução do livro" : "Ocultar introdução do livro";
  });
}

function sanitizeIntro(html) {
  if (!html) return '<p>Introdução não disponível.</p>';
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    doc.querySelectorAll("script, style, link, meta").forEach((n) => n.remove());
    const container = doc.body;
    container.querySelectorAll("*").forEach((node) => {
      const attrs = Array.from(node.attributes || []);
      attrs.forEach((attr) => {
        const name = attr.name.toLowerCase();
        const value = (attr.value || "").toLowerCase();
        if (name.indexOf("on") === 0) node.removeAttribute(attr.name);
        if ((name === "href" || name === "src") && value.indexOf("javascript:") === 0) node.removeAttribute(attr.name);
      });
    });
    return container.innerHTML || '<p>Introdução não disponível.</p>';
  } catch (e) {
    return '<p>Introdução não disponível.</p>';
  }
}

async function showDicionario(query) {
  state.currentView = "dicionario";
  setActiveNav("dicionario");
  setCrumbs("<strong>Dicionário</strong>");
  contentEl().innerHTML = '<div class="loading">Carregando dicionário...</div>';
  try {
    const q = query || "";
    const data = await api("/api/dicionario" + (q ? "?q=" + encodeURIComponent(q) : ""));
    const items = data.items || [];
    contentEl().innerHTML =
      '<div class="page-header">' +
        '<h1 class="page-title">Dicionário</h1>' +
        '<p class="page-subtitle">Termos e definições da Bíblia Apostólica.</p>' +
      '</div>' +
      '<div class="search-bar">' +
        '<input id="dictQ" class="input" type="text" placeholder="Buscar termo..." value="' + escapeHtml(q) + '">' +
        '<button id="dictBtn" class="btn btn-primary">Filtrar</button>' +
      '</div>' +
      '<div class="result-count">' + data.total + ' resultado(s)' + (data.total > items.length ? ' (mostrando ' + items.length + ')' : '') + '</div>' +
      (items.length ? '<div class="dict-list">' + items.map((it) => {
        return '<div class="dict-card">' +
          '<h3 class="dict-term">' + escapeHtml(it.termo) + '</h3>' +
          '<p class="dict-def">' + escapeHtml(it.texto) + '</p>' +
        '</div>';
      }).join("") + '</div>' : '<div class="empty-block">Nenhum termo encontrado.</div>');

    el("dictBtn").addEventListener("click", () => showDicionario(el("dictQ").value.trim()));
    el("dictQ").addEventListener("keydown", (e) => { if (e.key === "Enter") showDicionario(el("dictQ").value.trim()); });
  } catch (err) {
    contentEl().innerHTML = '<div class="error-msg">' + escapeHtml(err.message) + '</div>';
  }
}

async function showList(kind, title, singular) {
  state.currentView = kind;
  setActiveNav(kind);
  setCrumbs("<strong>" + escapeHtml(title) + "</strong>");
  contentEl().innerHTML = '<div class="loading">Carregando...</div>';
  try {
    const items = await api("/api/" + kind);
    contentEl().innerHTML =
      '<div class="page-header">' +
        '<h1 class="page-title">' + escapeHtml(title) + '</h1>' +
        '<p class="page-subtitle">Conteúdo da Bíblia Apostólica.</p>' +
      '</div>' +
      '<div class="list-grid">' + items.map((it) => {
        return '<button class="list-card" data-id="' + escapeHtml(it.id) + '">' +
          '<div class="list-card-title">' + escapeHtml(it.title || (singular + " " + it.id)) + '</div>' +
          '<div class="list-card-meta">' + escapeHtml(singular) + ' ' + escapeHtml(it.id) + '</div>' +
        '</button>';
      }).join("") + '</div>';

    contentEl().querySelectorAll("[data-id]").forEach((btn) => {
      btn.addEventListener("click", () => showReader(kind, btn.getAttribute("data-id"), title, singular));
    });
  } catch (err) {
    contentEl().innerHTML = '<div class="error-msg">' + escapeHtml(err.message) + '</div>';
  }
}

async function showReader(kind, id, title, singular) {
  setCrumbs('<strong>' + escapeHtml(title) + '</strong> / ' + escapeHtml(singular) + ' ' + escapeHtml(id));
  contentEl().innerHTML = '<div class="loading">Carregando...</div>';
  try {
    const data = await api("/api/" + kind + "/" + encodeURIComponent(id));
    const safe = sanitizeIntro(data.html);
    contentEl().innerHTML =
      '<div class="page-header">' +
        '<button class="btn btn-ghost" id="backList">Voltar para lista</button>' +
      '</div>' +
      '<article class="reader">' +
        '<div class="reader-body">' + safe + '</div>' +
      '</article>';
    el("backList").addEventListener("click", () => showList(kind, title, singular));
  } catch (err) {
    contentEl().innerHTML = '<div class="error-msg">' + escapeHtml(err.message) + '</div>';
  }
}

function highlight(escapedText, query) {
  if (!query) return escapedText;
  const q = query.trim();
  if (!q) return escapedText;
  const safe = q.replace(/[.*+?^|[\]\\]/g, "\\$&");
  const re = new RegExp("(" + safe + ")", "ig");
  return escapedText.replace(re, "<mark></mark>");
}

async function showSearch(query) {
  state.currentView = "busca";
  setActiveNav("");
  el("booksSection").style.display = "none";
  setCrumbs("<strong>Busca</strong>");
  contentEl().innerHTML = '<div class="loading">Buscando...</div>';
  try {
    const data = await api("/api/busca?q=" + encodeURIComponent(query));
    const results = data.results || [];
    contentEl().innerHTML =
      '<div class="page-header">' +
        '<h1 class="page-title">Resultados da busca</h1>' +
        '<p class="page-subtitle">Termo: "' + escapeHtml(query) + '"</p>' +
      '</div>' +
      '<div class="result-count">' + results.length + ' nota(s) encontrada(s)' + (results.length >= data.limit ? ' (limite ' + data.limit + ')' : '') + '</div>' +
      (results.length ? '<div class="notes-list">' + results.map((n) => {
        const ref = escapeHtml(n.livroNome || n.livro) + " " + n.cap + ":" + n.veri + (n.verf && n.verf !== n.veri ? "-" + n.verf : "");
        const text = highlight(escapeHtml(n.texto), query);
        return '<article class="note-card">' +
          '<div class="note-ref">' + ref + '</div>' +
          '<p class="note-text">' + text + '</p>' +
        '</article>';
      }).join("") + '</div>' : '<div class="empty-block">Nenhuma nota encontrada para esse termo.</div>');
  } catch (err) {
    contentEl().innerHTML = '<div class="error-msg">' + escapeHtml(err.message) + '</div>';
  }
}

function wireNav() {
  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.getAttribute("data-view");
      if (view === "biblia") {
        if (state.selectedBook) selectBook(state.selectedBook.code, state.selectedChapter);
        else if (state.books.length) selectBook(state.books[0].code, 1);
      } else if (view === "dicionario") {
        showDicionario("");
      } else if (view === "estudos") {
        showList("estudos", "Estudos apostólicos", "Estudo");
      } else if (view === "personagens") {
        showList("personagens", "Personagens", "Personagem");
      } else if (view === "ofertas") {
        showList("ofertas", "Ofertas", "Oferta");
      }
    });
  });

  document.querySelectorAll(".tab[data-testament]").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.testament = tab.getAttribute("data-testament");
      document.querySelectorAll(".tab[data-testament]").forEach((t) => t.classList.toggle("active", t === tab));
      renderBookList();
    });
  });

  el("btnBuscar").addEventListener("click", () => {
    const q = el("buscaGlobal").value.trim();
    if (q.length >= 2) showSearch(q);
  });
  el("buscaGlobal").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const q = el("buscaGlobal").value.trim();
      if (q.length >= 2) showSearch(q);
    }
  });
}

async function init() {
  wireNav();
  try {
    await loadBooks();
    if (state.books.length) {
      await selectBook(state.books[0].code, 1);
    }
  } catch (err) {
    contentEl().innerHTML = '<div class="error-msg">Falha ao iniciar: ' + escapeHtml(err.message) + '</div>';
    setStatus("Erro");
  }
}

init();
