(function () {
  "use strict";

  let state = window.EstanteStorage.loadState();
  let activeTab = "lendo";

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function persistAndRender() {
    window.EstanteStorage.saveState(state);
    render();
  }

  function calcPace(book) {
    const start = new Date(book.startedAt + "T00:00:00");
    const now = new Date();
    const days = Math.max(1, Math.round((now - start) / 86400000));
    const avg = book.currentPage / days;
    const remaining = Math.max(0, book.totalPages - book.currentPage);
    if (remaining === 0) return { pct: 100, avg: avg, eta: "Concluído" };
    if (avg <= 0) return { pct: 0, avg: 0, eta: "Sem ritmo ainda" };
    const etaDays = Math.ceil(remaining / avg);
    const etaDate = new Date();
    etaDate.setDate(etaDate.getDate() + etaDays);
    return {
      pct: Math.round((book.currentPage / book.totalPages) * 100),
      avg: avg,
      eta: "Previsão: " + etaDate.toLocaleDateString("pt-BR") + " (" + etaDays + " dia(s))"
    };
  }

  function renderGoal() {
    const finished = state.books.filter(function (b) { return b.status === "lido"; }).length;
    const goal = Math.max(1, state.annualGoal);
    const pct = Math.min(100, Math.round((finished / goal) * 100));
    document.getElementById("annual-goal-input").value = String(goal);
    document.getElementById("goal-summary").textContent = finished + " de " + goal + " livros concluídos (" + pct + "%)";
    document.getElementById("goal-bar").style.width = pct + "%";
  }

  function renderBooks() {
    const wrap = document.getElementById("books-list");
    const filtered = state.books.filter(function (b) { return b.status === activeTab; });

    if (filtered.length === 0) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "Nenhum livro nesta aba.";
      wrap.replaceChildren(p);
      return;
    }

    const cards = filtered.map(function (book) {
      const pace = calcPace(book);
      const card = document.createElement("article");
      card.className = "book-card";

      const title = document.createElement("div");
      title.className = "book-title";
      title.textContent = book.title;

      const author = document.createElement("div");
      author.className = "book-author";
      author.textContent = book.author;

      const track = document.createElement("div");
      track.className = "progress-track";
      const fill = document.createElement("div");
      fill.className = "progress-fill";
      fill.style.width = pace.pct + "%";
      fill.style.background = book.color;
      track.appendChild(fill);

      const stats = document.createElement("div");
      stats.className = "book-stats";
      stats.textContent = book.currentPage + "/" + book.totalPages + " págs. (" + pace.pct + "%) · " +
        pace.avg.toFixed(1) + " pág/dia · " + pace.eta;

      const actions = document.createElement("div");
      actions.className = "book-actions";

      const pageInput = document.createElement("input");
      pageInput.type = "number";
      pageInput.min = "0";
      pageInput.max = String(book.totalPages);
      pageInput.value = String(book.currentPage);
      pageInput.setAttribute("aria-label", "Página atual");

      const updateBtn = document.createElement("button");
      updateBtn.type = "button";
      updateBtn.className = "btn btn-primary btn-small";
      updateBtn.textContent = "Atualizar";
      updateBtn.addEventListener("click", function () {
        const nextPage = Math.max(0, Math.min(book.totalPages, parseInt(pageInput.value, 10) || 0));
        book.currentPage = nextPage;
        if (nextPage >= book.totalPages) {
          book.status = "lido";
        } else if (nextPage > 0 && book.status === "quero") {
          book.status = "lendo";
        }
        const today = new Date().toISOString().slice(0, 10);
        state.readingLog[today] = (state.readingLog[today] || 0) + 1;
        persistAndRender();
        showToast("Progresso atualizado.");
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger btn-small";
      delBtn.textContent = "Excluir";
      delBtn.addEventListener("click", function () {
        state.books = state.books.filter(function (b) { return b.id !== book.id; });
        persistAndRender();
      });

      actions.appendChild(pageInput);
      actions.appendChild(updateBtn);
      actions.appendChild(delBtn);

      card.appendChild(title);
      card.appendChild(author);
      card.appendChild(track);
      card.appendChild(stats);
      card.appendChild(actions);
      return card;
    });

    wrap.replaceChildren.apply(wrap, cards);
  }

  function renderNoteSelect() {
    const sel = document.getElementById("note-book-select");
    const opts = state.books.map(function (b) {
      const opt = document.createElement("option");
      opt.value = b.id;
      opt.textContent = b.title;
      return opt;
    });
    sel.replaceChildren.apply(sel, opts);
  }

  function renderNotes() {
    const list = document.getElementById("notes-list");
    const query = document.getElementById("note-search").value.trim().toLowerCase();
    const items = state.notes.filter(function (n) {
      if (!query) return true;
      return n.text.toLowerCase().includes(query) || n.bookTitle.toLowerCase().includes(query);
    });

    const nodes = items.map(function (n) {
      const li = document.createElement("li");
      li.className = "note-item";
      const head = document.createElement("div");
      head.className = "note-head";
      const bookSpan = document.createElement("span");
      bookSpan.textContent = n.bookTitle + " · " + n.createdAt;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn-secondary btn-small";
      rm.textContent = "x";
      rm.addEventListener("click", function () {
        state.notes = state.notes.filter(function (item) { return item.id !== n.id; });
        persistAndRender();
      });
      head.appendChild(bookSpan);
      head.appendChild(rm);

      const body = document.createElement("p");
      body.textContent = n.text;

      li.appendChild(head);
      li.appendChild(body);
      return li;
    });
    list.replaceChildren.apply(list, nodes);
  }

  function render() {
    renderGoal();
    document.getElementById("shelf-count").textContent = state.books.length + " livro(s) na estante";
    window.BookShelfSvg.renderShelfSvg(document.getElementById("shelf-svg-wrap"), state.books);
    window.ReadingHeatmap.renderHeatmap(document.getElementById("heatmap-wrap"), state.readingLog);
    renderNoteSelect();
    renderNotes();
    renderBooks();
  }

  function bindEvents() {
    document.getElementById("annual-goal-input").addEventListener("change", function (e) {
      state.annualGoal = Math.max(1, Math.min(365, parseInt(e.target.value, 10) || 12));
      persistAndRender();
    });

    document.querySelectorAll(".tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeTab = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab").forEach(function (t) {
          const on = t === btn;
          t.classList.toggle("active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        renderBooks();
      });
    });

    document.getElementById("form-book").addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("book-title").value.trim();
      const author = document.getElementById("book-author").value.trim();
      const totalPages = Math.max(1, parseInt(document.getElementById("book-total-pages").value, 10) || 100);
      const status = document.getElementById("book-status").value;
      const color = document.getElementById("book-color").value;
      if (!title || !author) return;
      state.books.unshift({
        id: "bk-" + Date.now().toString(36),
        title: title,
        author: author,
        totalPages: totalPages,
        currentPage: status === "lido" ? totalPages : 0,
        status: status,
        color: color,
        startedAt: new Date().toISOString().slice(0, 10)
      });
      activeTab = status;
      e.target.reset();
      document.getElementById("book-total-pages").value = "250";
      document.getElementById("book-color").value = "#7a2e2e";
      persistAndRender();
      showToast("Livro adicionado.");
    });

    document.getElementById("form-note").addEventListener("submit", function (e) {
      e.preventDefault();
      const bookId = document.getElementById("note-book-select").value;
      const text = document.getElementById("note-text").value.trim();
      if (!text) return;
      const book = state.books.find(function (b) { return b.id === bookId; });
      state.notes.unshift({
        id: "nt-" + Date.now().toString(36),
        bookId: bookId,
        bookTitle: book ? book.title : "Livro",
        text: text,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      document.getElementById("note-text").value = "";
      persistAndRender();
      showToast("Nota salva.");
    });

    document.getElementById("note-search").addEventListener("input", renderNotes);

    document.getElementById("btn-export-md").addEventListener("click", function () {
      const lines = ["# Notas de Leitura", ""];
      state.notes.forEach(function (n) {
        lines.push("## " + n.bookTitle + " (" + n.createdAt + ")");
        lines.push("> " + n.text);
        lines.push("");
      });
      const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "notas-leitura.md";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    document.getElementById("btn-export-json").addEventListener("click", function () {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "estante-leitura.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    document.getElementById("input-import").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > window.EstanteStorage.MAX_IMPORT_BYTES) {
        showToast("Arquivo maior que 1 MB.");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        try {
          state = window.EstanteStorage.parseImportJson(String(reader.result || ""));
          persistAndRender();
          showToast("Backup importado.");
        } catch (err) {
          showToast(err.message || "JSON inválido.");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });
  }

  bindEvents();
  render();
})();
