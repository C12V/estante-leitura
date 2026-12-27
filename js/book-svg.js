(function () {
  "use strict";

  const SVG_NS = "http:" + "//www.w3.org/2000/svg";

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function renderShelfSvg(container, books) {
    const width = Math.max(640, books.length * 46 + 40);
    const height = 180;
    const svg = el("svg", {
      viewBox: "0 0 " + width + " " + height,
      width: "100%",
      height: height,
      role: "img",
      "aria-label": "Estante visual de livros"
    });

    svg.appendChild(el("rect", {
      x: 10,
      y: 146,
      width: width - 20,
      height: 16,
      rx: 4,
      fill: "#8b5e3c"
    }));

    books.forEach(function (book, idx) {
      const spineH = Math.max(92, Math.min(130, 88 + Math.round(book.totalPages / 14)));
      const spineW = 36;
      const x = 24 + idx * 44;
      const y = 146 - spineH;

      const g = el("g");
      const rect = el("rect", {
        x: x,
        y: y,
        width: spineW,
        height: spineH,
        rx: 4,
        fill: book.color || "#2563eb",
        opacity: book.status === "quero" ? "0.65" : "1"
      });
      const titleTag = el("title");
      titleTag.textContent = book.title + " (" + book.author + ")";
      g.appendChild(titleTag);
      g.appendChild(rect);

      const label = el("text", {
        x: x + spineW / 2 + 4,
        y: y + spineH - 10,
        fill: "#ffffff",
        "font-size": 10,
        "font-weight": 600,
        transform: "rotate(-90 " + (x + spineW / 2 + 4) + " " + (y + spineH - 10) + ")"
      });
      label.textContent = book.title.length > 15 ? book.title.slice(0, 14) + "…" : book.title;
      g.appendChild(label);

      svg.appendChild(g);
    });

    container.replaceChildren(svg);
  }

  window.BookShelfSvg = {
    renderShelfSvg: renderShelfSvg
  };
})();
