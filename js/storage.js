(function () {
  "use strict";

  const STORAGE_KEY = "estante_leitura_v1";
  const MAX_IMPORT_BYTES = 1024 * 1024;
  const VALID_STATUS = new Set(["lendo", "quero", "lido"]);

  function isoDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  }

  function defaultState() {
    const readingLog = {};
    const sampleOffsets = [
      1, 2, 3, 5, 6, 8, 9, 12, 14, 15, 19, 20, 22, 26, 28, 30, 35, 39, 42,
      47, 51, 56, 61, 64, 70, 74, 81, 88, 94, 101, 108, 115, 123, 130, 142,
      150, 161, 174, 185, 198, 205, 214, 228, 240, 255, 267, 281, 294, 308,
      319, 331, 344, 352
    ];
    sampleOffsets.forEach(function (d, i) {
      readingLog[isoDaysAgo(d)] = (i % 4) + 1;
    });

    return {
      annualGoal: 12,
      books: [
        {
          id: "bk-1",
          title: "Grande Sertão: Veredas",
          author: "Guimarães Rosa",
          totalPages: 608,
          currentPage: 240,
          status: "lendo",
          color: "#2e5945",
          startedAt: isoDaysAgo(16)
        },
        {
          id: "bk-2",
          title: "A Hora da Estrela",
          author: "Clarice Lispector",
          totalPages: 96,
          currentPage: 96,
          status: "lido",
          color: "#8f4f24",
          startedAt: isoDaysAgo(40)
        },
        {
          id: "bk-3",
          title: "O Cortiço",
          author: "Aluísio Azevedo",
          totalPages: 304,
          currentPage: 0,
          status: "quero",
          color: "#7a2e2e",
          startedAt: isoDaysAgo(0)
        },
        {
          id: "bk-4",
          title: "Dom Casmurro",
          author: "Machado de Assis",
          totalPages: 256,
          currentPage: 256,
          status: "lido",
          color: "#334155",
          startedAt: isoDaysAgo(75)
        }
      ],
      notes: [
        {
          id: "nt-1",
          bookId: "bk-1",
          bookTitle: "Grande Sertão: Veredas",
          text: "Viver é muito perigoso.",
          createdAt: isoDaysAgo(4)
        },
        {
          id: "nt-2",
          bookId: "bk-2",
          bookTitle: "A Hora da Estrela",
          text: "Tudo no mundo começou com um sim.",
          createdAt: isoDaysAgo(21)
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
      throw new Error("Estrutura JSON inválida.");
    }
    const books = parsed.books.map(function (b) {
      if (!b || typeof b !== "object") return null;
      const title = cleanStr(b.title, 100);
      if (!title) return null;
      const total = Math.max(1, Math.min(5000, Math.floor(Number(b.totalPages) || 100)));
      const current = Math.max(0, Math.min(total, Math.floor(Number(b.currentPage) || 0)));
      const color = /^#[0-9a-fA-F]{6}$/.test(b.color || "") ? b.color : "#7a2e2e";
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
