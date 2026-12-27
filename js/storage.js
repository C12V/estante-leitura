(function () {
  "use strict";

  const STORAGE_KEY = "estante_leitura_v1";
  const MAX_IMPORT_BYTES = 1024 * 1024;
  const VALID_STATUS = new Set(["lendo", "quero", "lido"]);

  function isoDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }

  function defaultState() {
    const readingLog = {};
    [1, 2, 4, 5, 7, 8, 12, 15, 20, 21, 22, 30, 35].forEach(function (d, i) {
      readingLog[isoDaysAgo(d)] = (i % 3) + 1;
    });

    return {
      annualGoal: 12,
      books: [
        {
          id: "bk-1",
          title: "Grande Sertao: Veredas",
          author: "Guimaraes Rosa",
          totalPages: 608,
          currentPage: 240,
          status: "lendo",
          color: "#0f766e",
          startedAt: isoDaysAgo(16)
        },
        {
          id: "bk-2",
          title: "A Hora da Estrela",
          author: "Clarice Lispector",
          totalPages: 96,
          currentPage: 96,
          status: "lido",
          color: "#b45309",
          startedAt: isoDaysAgo(40)
        },
        {
          id: "bk-3",
          title: "O Cortico",
          author: "Aluisio Azevedo",
          totalPages: 304,
          currentPage: 0,
          status: "quero",
          color: "#1d4ed8",
          startedAt: isoDaysAgo(0)
        }
      ],
      notes: [
        {
          id: "nt-1",
          bookId: "bk-1",
          bookTitle: "Grande Sertao: Veredas",
          text: "Viver e muito perigoso.",
          createdAt: isoDaysAgo(4)
        }
      ],
      readingLog: readingLog
    };
  }

  function cleanStr(val, max) {
    return typeof val === "string" ? val.trim().slice(0, max) : "";
  }

  function validateState(parsed) {
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.books)) {
      throw new Error("Estrutura JSON invalida.");
    }
    const books = parsed.books.map(function (b) {
      if (!b || typeof b !== "object") return null;
      const title = cleanStr(b.title, 100);
      if (!title) return null;
      const total = Math.max(1, Math.min(5000, Math.floor(Number(b.totalPages) || 100)));
      const current = Math.max(0, Math.min(total, Math.floor(Number(b.currentPage) || 0)));
      const color = /^#[0-9a-fA-F]{6}$/.test(b.color || "") ? b.color : "#2563eb";
      return {
        id: cleanStr(b.id, 60) || "bk-" + Math.random().toString(36).slice(2, 8),
        title: title,
        author: cleanStr(b.author, 80) || "Autor desconhecido",
        totalPages: total,
        currentPage: current,
        status: VALID_STATUS.has(b.status) ? b.status : "quero",
        color: color,
        startedAt: /^\d{4}-\d{2}-\d{2}$/.test(b.startedAt || "") ? b.startedAt : isoDaysAgo(0)
      };
    }).filter(Boolean);

    const notes = Array.isArray(parsed.notes)
      ? parsed.notes.map(function (n) {
          if (!n || typeof n !== "object") return null;
          const text = cleanStr(n.text, 500);
          if (!text) return null;
          return {
            id: cleanStr(n.id, 60) || "nt-" + Math.random().toString(36).slice(2, 8),
            bookId: cleanStr(n.bookId, 60),
            bookTitle: cleanStr(n.bookTitle, 100) || "Livro",
            text: text,
            createdAt: /^\d{4}-\d{2}-\d{2}$/.test(n.createdAt || "") ? n.createdAt : isoDaysAgo(0)
          };
        }).filter(Boolean)
      : [];

    const readingLog = {};
    if (parsed.readingLog && typeof parsed.readingLog === "object") {
      Object.keys(parsed.readingLog).forEach(function (k) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
          readingLog[k] = Math.max(1, Math.min(50, Math.floor(Number(parsed.readingLog[k]) || 1)));
        }
      });
    }

    return {
      annualGoal: Math.max(1, Math.min(365, Math.floor(Number(parsed.annualGoal) || 12))),
      books: books,
      notes: notes,
      readingLog: readingLog
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return validateState(JSON.parse(raw));
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function parseImportJson(text) {
    if (typeof text !== "string" || text.length > MAX_IMPORT_BYTES) {
      throw new Error("Arquivo excede 1 MB.");
    }
    return validateState(JSON.parse(text));
  }

  window.EstanteStorage = {
    loadState: loadState,
    saveState: saveState,
    parseImportJson: parseImportJson,
    MAX_IMPORT_BYTES: MAX_IMPORT_BYTES
  };
})();
