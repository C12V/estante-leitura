(function () {
  "use strict";

  const SVG_NS = "http:" + "//www.w3.org/2000/svg";
  const COLORS = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) {
      node.setAttribute(k, String(attrs[k]));
    });
    return node;
  }

  function renderHeatmap(container, readingLog) {
    const weeks = 52;
    const cell = 11;
    const gap = 3;
    const pad = 8;
    const width = weeks * (cell + gap) + pad * 2;
    const height = 7 * (cell + gap) + pad * 2;

    const svg = el("svg", {
      viewBox: "0 0 " + width + " " + height,
      width: "100%",
      height: height,
      role: "img",
      "aria-label": "Mapa de calor de leitura anual"
    });

    const today = new Date();
    const totalDays = weeks * 7;

    for (let i = 0; i < totalDays; i++) {
      const offset = totalDays - 1 - i;
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const iso = d.toISOString().slice(0, 10);
      const count = readingLog[iso] || 0;
      const colorIdx = count === 0 ? 0 : Math.min(4, count);
      const col = Math.floor(i / 7);
      const row = i % 7;

      const rect = el("rect", {
        x: pad + col * (cell + gap),
        y: pad + row * (cell + gap),
        width: cell,
        height: cell,
        rx: 2,
        fill: COLORS[colorIdx]
      });
      const tip = el("title");
      tip.textContent = iso + ": " + count + " sessao(oes)";
      rect.appendChild(tip);
      svg.appendChild(rect);
    }

    container.replaceChildren(svg);
  }

  window.ReadingHeatmap = {
    renderHeatmap: renderHeatmap
  };
})();
