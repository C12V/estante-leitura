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
    const spineW = 46;
    const gap = 8;
    const width = Math.max(820, books.length * (spineW + gap) + 96);
    const height = 216;
    const shelfY = 178;

    const svg = el("svg", {
      viewBox: "0 0 " + width + " " + height,
      width: width,
      height: height,
      class: "shelf-svg",
      role: "img",
      "aria-label": "Estante visual de livros"
    });

    svg.appendChild(el("rect", {
      x: 16,
      y: shelfY,
      width: width - 32,
      height: 14,
      fill: "#6c4930"
    }));
    svg.appendChild(el("rect", {
      x: 16,
      y: shelfY,
      width: width - 32,
      height: 2,
      fill: "#8f6547"
    }));
    svg.appendChild(el("rect", {
      x: 24,
      y: shelfY + 14,
      width: width - 48,
      height: 6,
      fill: "rgba(30, 27, 24, 0.14)"
    }));

    const startX = 48;
    const endBookX = startX + books.length * (spineW + gap);
    svg.appendChild(el("rect", {
      x: startX - 14,
      y: shelfY - 46,
      width: 6,
      height: 46,
      fill: "#4b382a"
    }));
    svg.appendChild(el("rect", {
      x: startX - 24,
      y: shelfY - 6,
      width: 16,
      height: 6,
      fill: "#4b382a"
    }));

    books.forEach(function (book, idx) {
      const spineH = Math.max(122, Math.min(162, 114 + Math.round(book.totalPages / 12)));
      const x = startX + idx * (spineW + gap);
      const y = shelfY - spineH;

      const g = el("g");
      const titleTag = el("title");
      titleTag.textContent = book.title + " — " + book.author + " (" + book.currentPage + "/" + book.totalPages + " págs.)";
      g.appendChild(titleTag);

      g.appendChild(el("rect", {
        x: x + 2,
        y: y + 4,
        width: spineW,
        height: spineH - 4,
        fill: "rgba(30, 27, 24, 0.16)"
      }));

      g.appendChild(el("rect", {
        x: x,
        y: y,
        width: spineW,
        height: spineH,
        rx: 2,
        fill: book.color || "#7a2e2e",
        opacity: book.status === "quero" ? "0.78" : "1",
        stroke: "rgba(30, 27, 24, 0.25)",
        "stroke-width": 1
      }));

      g.appendChild(el("rect", {
        x: x,
        y: y + 12,
        width: spineW,
        height: 2,
        fill: "rgba(249, 246, 240, 0.48)"
      }));
      g.appendChild(el("rect", {
        x: x,
        y: shelfY - 16,
        width: spineW,
        height: 2,
        fill: "rgba(249, 246, 240, 0.48)"
      }));

      const labelX = x + spineW / 2 + 4;
      const labelY = shelfY - 24;
      const label = el("text", {
        x: labelX,
        y: labelY,
        fill: "#f9f6f0",
        "font-family": "Georgia, serif",
        "font-size": 9.8,
        "font-weight": 700,
        "letter-spacing": "0.01em",
        transform: "rotate(-90 " + labelX + " " + labelY + ")"
      });
      label.textContent = book.title.length > 20 ? book.title.slice(0, 19) + "…" : book.title;
      g.appendChild(label);

      svg.appendChild(g);
    });

    if (books.length > 0 && endBookX + 44 < width - 24) {
      svg.appendChild(el("rect", {
        x: endBookX + 4,
        y: shelfY - 46,
        width: 6,
        height: 46,
        fill: "#4b382a"
      }));
      svg.appendChild(el("rect", {
        x: endBookX + 4,
        y: shelfY - 6,
        width: 16,
        height: 6,
        fill: "#4b382a"
      }));
    }

    container.replaceChildren(svg);
  }

  window.BookShelfSvg = {
    renderShelfSvg: renderShelfSvg
  };
})();
