(function () {
  "use strict";

  const SVG_NS = "http:" + "//www.w3.org/2000/svg";
  const COLORS = ["#efeae0", "#c5dac9", "#89b394", "#4a825f", "#234f37"];
  const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const WEEKDAYS = [
    { row: 1, label: "Seg" },
    { row: 3, label: "Qua" },
    { row: 5, label: "Sex" }
  ];

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function renderHeatmap(container, readingLog) {
    const weeks = 52;
    const cell = 13;
    const gap = 3;
    const leftPad = 34;
    const topPad = 22;
    const rightPad = 10;
    const bottomPad = 10;
    const width = leftPad + weeks * (cell + gap) + rightPad;
    const height = topPad + 7 * (cell + gap) + bottomPad;

    const svg = el("svg", {
      viewBox: "0 0 " + width + " " + height,
      width: width,
      height: height,
      class: "heatmap-svg",
      role: "img",
      "aria-label": "Mapa de calor de leitura anual"
    });

    const today = new Date();
    const totalDays = weeks * 7;
    const log = readingLog && typeof readingLog === "object" ? readingLog : {};

    WEEKDAYS.forEach(function (item) {
      const txt = el("text", {
        x: leftPad - 8,
        y: topPad + item.row * (cell + gap) + cell - 2,
        "text-anchor": "end",
        fill: "#7c7266",
        "font-size": 10,
        "font-family": "system-ui, sans-serif"
      });
      txt.textContent = item.label;
      svg.appendChild(txt);
    });

    let lastMonth = -1;
    let lastMonthCol = -4;
    let activeDays = 0;
    let totalSessions = 0;

    for (let i = 0; i < totalDays; i += 1) {
      const offset = totalDays - 1 - i;
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const iso = d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
      const count = log[iso] || 0;
      if (count > 0) {
        activeDays += 1;
        totalSessions += count;
      }
      const colorIdx = count === 0 ? 0 : Math.min(4, count);
      const col = Math.floor(i / 7);
      const row = i % 7;

      if (row === 0 && d.getMonth() !== lastMonth) {
        lastMonth = d.getMonth();
        if (col - lastMonthCol >= 3) {
          lastMonthCol = col;
          const mLabel = el("text", {
            x: leftPad + col * (cell + gap),
            y: topPad - 8,
            fill: "#655d53",
            "font-size": 10,
            "font-family": "Georgia, serif"
          });
          mLabel.textContent = MONTHS[lastMonth];
          svg.appendChild(mLabel);
        }
      }

      const rect = el("rect", {
        x: leftPad + col * (cell + gap),
        y: topPad + row * (cell + gap),
        width: cell,
        height: cell,
        rx: 1.5,
        fill: COLORS[colorIdx],
        stroke: count > 0 ? "rgba(30, 27, 24, 0.14)" : "#e3dbcd",
        "stroke-width": 1
      });
      const tip = el("title");
      tip.textContent = iso + ": " + count + (count === 1 ? " sessão" : " sessões");
      rect.appendChild(tip);
      svg.appendChild(rect);
    }

    container.replaceChildren(svg);

    const summaryEl = document.getElementById("heatmap-summary");
    if (summaryEl) {
      summaryEl.textContent = activeDays + " dias ativos · " + totalSessions + " sessões";
    }
  }

  window.ReadingHeatmap = {
    renderHeatmap: renderHeatmap
  };
})();
