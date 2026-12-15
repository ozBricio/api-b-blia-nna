const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data");

const BOOKS = [
  { code: "01O", name: "Gênesis", testament: "AT", chapters: 50 },
  { code: "02O", name: "Êxodo", testament: "AT", chapters: 40 },
  { code: "03O", name: "Levítico", testament: "AT", chapters: 27 },
  { code: "04O", name: "Números", testament: "AT", chapters: 36 },
  { code: "05O", name: "Deuteronômio", testament: "AT", chapters: 34 },
  { code: "06O", name: "Josué", testament: "AT", chapters: 24 },
  { code: "07O", name: "Juízes", testament: "AT", chapters: 21 },
  { code: "08O", name: "Rute", testament: "AT", chapters: 4 },
  { code: "09O", name: "1 Samuel", testament: "AT", chapters: 31 },
  { code: "10O", name: "2 Samuel", testament: "AT", chapters: 24 },
  { code: "11O", name: "1 Reis", testament: "AT", chapters: 22 },
  { code: "12O", name: "2 Reis", testament: "AT", chapters: 25 },
  { code: "13O", name: "1 Crônicas", testament: "AT", chapters: 29 },
  { code: "14O", name: "2 Crônicas", testament: "AT", chapters: 36 },
  { code: "15O", name: "Esdras", testament: "AT", chapters: 10 },
  { code: "16O", name: "Neemias", testament: "AT", chapters: 13 },
  { code: "17O", name: "Ester", testament: "AT", chapters: 10 },
  { code: "18O", name: "Jó", testament: "AT", chapters: 42 },
  { code: "19O", name: "Salmos", testament: "AT", chapters: 150 },
  { code: "20O", name: "Provérbios", testament: "AT", chapters: 31 },
  { code: "21O", name: "Eclesiastes", testament: "AT", chapters: 12 },
  { code: "22O", name: "Cânticos", testament: "AT", chapters: 8 },
  { code: "23O", name: "Isaías", testament: "AT", chapters: 66 },
  { code: "24O", name: "Jeremias", testament: "AT", chapters: 52 },
  { code: "25O", name: "Lamentações", testament: "AT", chapters: 5 },
  { code: "26O", name: "Ezequiel", testament: "AT", chapters: 48 },
  { code: "27O", name: "Daniel", testament: "AT", chapters: 12 },
  { code: "28O", name: "Oséias", testament: "AT", chapters: 14 },
  { code: "29O", name: "Joel", testament: "AT", chapters: 3 },
  { code: "30O", name: "Amós", testament: "AT", chapters: 9 },
  { code: "31O", name: "Obadias", testament: "AT", chapters: 1 },
  { code: "32O", name: "Jonas", testament: "AT", chapters: 4 },
  { code: "33O", name: "Miquéias", testament: "AT", chapters: 7 },
  { code: "34O", name: "Naum", testament: "AT", chapters: 3 },
  { code: "35O", name: "Habacuque", testament: "AT", chapters: 3 },
  { code: "36O", name: "Sofonias", testament: "AT", chapters: 3 },
  { code: "37O", name: "Ageu", testament: "AT", chapters: 2 },
  { code: "38O", name: "Zacarias", testament: "AT", chapters: 14 },
  { code: "39O", name: "Malaquias", testament: "AT", chapters: 4 },
  { code: "40N", name: "Mateus", testament: "NT", chapters: 28 },
  { code: "41N", name: "Marcos", testament: "NT", chapters: 16 },
  { code: "42N", name: "Lucas", testament: "NT", chapters: 24 },
  { code: "43N", name: "João", testament: "NT", chapters: 21 },
  { code: "44N", name: "Atos", testament: "NT", chapters: 28 },
  { code: "45N", name: "Romanos", testament: "NT", chapters: 16 },
  { code: "46N", name: "1 Coríntios", testament: "NT", chapters: 16 },
  { code: "47N", name: "2 Coríntios", testament: "NT", chapters: 13 },
  { code: "48N", name: "Gálatas", testament: "NT", chapters: 6 },
  { code: "49N", name: "Efésios", testament: "NT", chapters: 6 },
  { code: "50N", name: "Filipenses", testament: "NT", chapters: 4 },
  { code: "51N", name: "Colossenses", testament: "NT", chapters: 4 },
  { code: "52N", name: "1 Tessalonicenses", testament: "NT", chapters: 5 },
  { code: "53N", name: "2 Tessalonicenses", testament: "NT", chapters: 3 },
  { code: "54N", name: "1 Timóteo", testament: "NT", chapters: 6 },
  { code: "55N", name: "2 Timóteo", testament: "NT", chapters: 4 },
  { code: "56N", name: "Tito", testament: "NT", chapters: 3 },
  { code: "57N", name: "Filemom", testament: "NT", chapters: 1 },
  { code: "58N", name: "Hebreus", testament: "NT", chapters: 13 },
  { code: "59N", name: "Tiago", testament: "NT", chapters: 5 },
  { code: "60N", name: "1 Pedro", testament: "NT", chapters: 5 },
  { code: "61N", name: "2 Pedro", testament: "NT", chapters: 3 },
  { code: "62N", name: "1 João", testament: "NT", chapters: 5 },
  { code: "63N", name: "2 João", testament: "NT", chapters: 1 },
  { code: "64N", name: "3 João", testament: "NT", chapters: 1 },
  { code: "65N", name: "Judas", testament: "NT", chapters: 1 },
  { code: "66N", name: "Apocalipse", testament: "NT", chapters: 22 }
];

const BOOK_BY_CODE = Object.fromEntries(BOOKS.map((b) => [b.code, b]));

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

let BIBLE = null;
let BIBLE_TRANSLATION = "NAA";
let BIBLE_MTIME = 0;

function cleanVerseText(t) {
  if (!t) return "";
  return String(t)
    .replace(/<sup[^>]*>.*?<\/sup>/gi, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function loadBible() {
  const naa = path.join(DATA, "bible", "naa_by_code.json");
  if (!fs.existsSync(naa)) {
    BIBLE = null;
    BIBLE_MTIME = 0;
    return null;
  }
  const stat = fs.statSync(naa);
  const mtime = stat.mtimeMs || 0;
  if (BIBLE && BIBLE_MTIME === mtime) return BIBLE;
  const raw = readJson(naa);
  const cleaned = {};
  for (const code of Object.keys(raw)) {
    cleaned[code] = (raw[code] || []).map((chapter) =>
      (chapter || []).map((v) => cleanVerseText(v))
    );
  }
  BIBLE = cleaned;
  BIBLE_TRANSLATION = "NAA";
  BIBLE_MTIME = mtime;
  return BIBLE;
}

function listHtml(dir) {
  const full = path.join(DATA, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((f) => f.endsWith(".html")).map((f) => {
    const id = f.replace(/\.html$/, "");
    const html = fs.readFileSync(path.join(full, f), "utf-8");
    const titleMatch = html.match(/<p[^>]*class=MsoTitle[^>]*>([\s\S]*?)<\/p>/i) || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const raw = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : id;
    return { id, title: raw };
  }).sort((a, b) => Number(a.id) - Number(b.id));
}

function readHtml(dir, id) {
  const full = path.join(DATA, dir, id + ".html");
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, "utf-8");
}

function normalize(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/livros", (req, res) => {
  const result = BOOKS.map((b) => {
    const noteFile = path.join(DATA, "notas", b.code + ".json");
    let noteCount = 0;
    if (fs.existsSync(noteFile)) {
      try { noteCount = readJson(noteFile).length; } catch (e) { noteCount = 0; }
    }
    return { ...b, noteCount };
  });
  res.json(result);
});

app.get("/api/notas/:livro", (req, res) => {
  const code = req.params.livro.toUpperCase();
  const book = BOOK_BY_CODE[code];
  if (!book) return res.status(404).json({ error: "Livro não encontrado" });
  const file = path.join(DATA, "notas", code + ".json");
  if (!fs.existsSync(file)) return res.json({ book, notes: [] });
  const notes = readJson(file);
  res.json({ book, total: notes.length, notes });
});

app.get("/api/notas/:livro/:cap", (req, res) => {
  const code = req.params.livro.toUpperCase();
  const cap = Number(req.params.cap);
  const book = BOOK_BY_CODE[code];
  if (!book) return res.status(404).json({ error: "Livro não encontrado" });
  const file = path.join(DATA, "notas", code + ".json");
  const notes = fs.existsSync(file) ? readJson(file).filter((n) => Number(n.cap) === cap) : [];
  const bible = loadBible();
  let verses = [];
  if (bible && bible[code] && bible[code][cap - 1]) {
    verses = bible[code][cap - 1].map((t, i) => ({ verse: i + 1, text: t }));
  }
  res.json({ book, chapter: cap, total: notes.length, notes, verses, translation: BIBLE_TRANSLATION });
});

app.get("/api/notas/:livro/:cap/:ver", (req, res) => {
  const code = req.params.livro.toUpperCase();
  const cap = Number(req.params.cap);
  const ver = Number(req.params.ver);
  const book = BOOK_BY_CODE[code];
  if (!book) return res.status(404).json({ error: "Livro não encontrado" });
  const file = path.join(DATA, "notas", code + ".json");
  if (!fs.existsSync(file)) return res.json({ book, chapter: cap, verse: ver, notes: [] });
  const notes = readJson(file).filter((n) => Number(n.cap) === cap && ver >= Number(n.veri) && ver <= Number(n.verf));
  res.json({ book, chapter: cap, verse: ver, total: notes.length, notes });
});

app.get("/api/dicionario", (req, res) => {
  const q = normalize(req.query.q || "");
  const file = path.join(DATA, "dicionario", "dicionario.json");
  const items = readJson(file);
  if (!q) return res.json({ total: items.length, items: items.slice(0, 200) });
  const filtered = items.filter((it) => normalize(it.termo).includes(q) || normalize(it.texto).includes(q));
  res.json({ total: filtered.length, items: filtered.slice(0, 200) });
});

app.get("/api/introducao/:livro", (req, res) => {
  const code = req.params.livro.toUpperCase();
  const book = BOOK_BY_CODE[code];
  if (!book) return res.status(404).json({ error: "Livro não encontrado" });
  const file = path.join(DATA, "capitulos", code + ".html");
  if (!fs.existsSync(file)) return res.status(404).json({ error: "Introdução não encontrada" });
  const html = fs.readFileSync(file, "utf-8");
  res.json({ book, html });
});

app.get("/api/estudos", (req, res) => {
  res.json(listHtml("estudosapostolicos"));
});

app.get("/api/estudos/:id", (req, res) => {
  const html = readHtml("estudosapostolicos", req.params.id);
  if (!html) return res.status(404).json({ error: "Não encontrado" });
  res.json({ id: req.params.id, html });
});

app.get("/api/personagens", (req, res) => {
  res.json(listHtml("personagens"));
});

app.get("/api/personagens/:id", (req, res) => {
  const html = readHtml("personagens", req.params.id);
  if (!html) return res.status(404).json({ error: "Não encontrado" });
  res.json({ id: req.params.id, html });
});

app.get("/api/ofertas", (req, res) => {
  res.json(listHtml("ofertas"));
});

app.get("/api/ofertas/:id", (req, res) => {
  const html = readHtml("ofertas", req.params.id);
  if (!html) return res.status(404).json({ error: "Não encontrado" });
  res.json({ id: req.params.id, html });
});

app.get("/api/busca", (req, res) => {
  const q = normalize(req.query.q || "");
  if (!q || q.length < 2) return res.status(400).json({ error: "Informe q com pelo menos 2 caracteres" });
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const results = [];
  for (const book of BOOKS) {
    const file = path.join(DATA, "notas", book.code + ".json");
    if (!fs.existsSync(file)) continue;
    const notes = readJson(file);
    for (const n of notes) {
      if (normalize(n.texto).includes(q)) {
        results.push({ ...n, livroNome: book.name });
        if (results.length >= limit) return res.json({ total: results.length, limit, results });
      }
    }
  }
  res.json({ total: results.length, limit, results });
});

app.get("/api/texto/:livro/:cap", (req, res) => {
  const code = req.params.livro.toUpperCase();
  const cap = Number(req.params.cap);
  const book = BOOK_BY_CODE[code];
  if (!book) return res.status(404).json({ error: "Livro não encontrado" });
  const bible = loadBible();
  if (!bible || !bible[code] || !bible[code][cap - 1]) {
    return res.status(404).json({ error: "Texto não encontrado para este capítulo" });
  }
  const verses = bible[code][cap - 1].map((t, i) => ({ verse: i + 1, text: t }));
  res.json({ book, chapter: cap, translation: BIBLE_TRANSLATION, verses });
});

app.get("/api/status", (req, res) => {
  loadBible();
  const bible = loadBible();
  res.json({
    name: "Bíblia Apostólica - API local",
    source: "Notas extraídas do APK Bíblia Apostólica (pacote apostolica.zip). Texto bíblico base: " + BIBLE_TRANSLATION + ".",
    includes: ["texto bíblico (" + BIBLE_TRANSLATION + ") por capítulo/versículo", "notas apostólicas por livro/capítulo/versículo", "dicionário", "introduções", "estudos apostólicos", "personagens", "ofertas"],
    ready: !!bible,
    note: "A camada Apostólica (notas/dicionário/estudos) veio do APK. O texto bíblico integrado é NAA. Outras traduções foram descartadas."
  });
});

app.listen(PORT, () => {
  console.log("Servidor rodando em http://localhost:" + PORT);
});
