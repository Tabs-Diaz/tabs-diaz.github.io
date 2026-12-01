(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Opening chat: messages arrive one by one */
  document.querySelectorAll(".bubble").forEach(function (el) {
    setTimeout(
      function () {
        el.classList.add("is-shown");
      },
      reduce ? 0 : 600 + Number(el.dataset.delay) * 900,
    );
  });

  /* Gradient: navy to eggshell as you scroll. Each section holds a mood and blends near its edges,
     so text never sits on a muddy mid-tone for long. Text color flips once the page is light. */
  var secs = [{ el: document.querySelector(".hero"), mood: 0 }];
  document.querySelectorAll("[data-mood]").forEach(function (el) {
    secs.push({ el: el, mood: parseFloat(el.dataset.mood) });
  });
  var BLEND = 140;
  function updateMood() {
    var y = window.scrollY + window.innerHeight * 0.5,
      mood = null,
      i;
    for (i = 1; i < secs.length; i++) {
      var d = y - secs[i].el.offsetTop;
      if (Math.abs(d) < BLEND) {
        mood =
          secs[i - 1].mood +
          (secs[i].mood - secs[i - 1].mood) * ((d + BLEND) / (2 * BLEND));
        break;
      }
    }
    if (mood === null) {
      mood = secs[secs.length - 1].mood;
      for (i = 0; i < secs.length - 1; i++) {
        if (y < secs[i + 1].el.offsetTop) {
          mood = secs[i].mood;
          break;
        }
      }
    }
    root.style.setProperty("--mood", mood.toFixed(3));
    root.classList.toggle("theme-light", mood > 0.5);
  }
  var ticking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () {
          updateMood();
          ticking = false;
        });
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", updateMood);
  updateMood();

  /* Tableau embeds: same behavior as Tableau's own embed code, one block for all three */
  function sizeViz(frame) {
    var obj = frame.querySelector("object.tableauViz");
    if (obj) {
      obj.style.width = "100%";
      obj.style.height =
        Math.round(
          frame.querySelector(".tableauPlaceholder").offsetWidth *
            parseFloat(frame.dataset.ratio || "0.75"),
        ) + "px";
    }
  }
  var frames = document.querySelectorAll(".viz-frame[data-ratio]");
  frames.forEach(function (frame) {
    var obj = frame.querySelector("object.tableauViz");
    if (!obj) {
      return;
    }
    sizeViz(frame);
    var s = document.createElement("script");
    s.src = "https://public.tableau.com/javascripts/api/viz_v1.js";
    obj.parentNode.insertBefore(s, obj);
  });
  window.addEventListener("resize", function () {
    frames.forEach(sizeViz);
  });

  /* Price bars draw once in view */
  var charts = document.querySelectorAll(".chart");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-drawn");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.4 },
    );
    charts.forEach(function (c) {
      io.observe(c);
    });
  } else {
    charts.forEach(function (c) {
      c.classList.add("is-drawn");
    });
  }

  /* Tooltips */
  var pop = null,
    owner = null;
  function closeTip() {
    if (pop) {
      pop.remove();
      pop = null;
    }
    if (owner) {
      owner.removeAttribute("aria-describedby");
      owner = null;
    }
  }
  document.querySelectorAll(".tip").forEach(function (btn) {
    btn.setAttribute("type", "button");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (owner === btn) {
        closeTip();
        return;
      }
      closeTip();
      pop = document.createElement("span");
      pop.className = "tip-pop";
      pop.id = "tip-pop";
      pop.setAttribute("role", "tooltip");
      pop.textContent = btn.dataset.tip;
      document.body.appendChild(pop);
      var r = btn.getBoundingClientRect();
      pop.style.left =
        Math.min(
          Math.max(8, r.left + window.scrollX),
          window.scrollX + window.innerWidth - pop.offsetWidth - 8,
        ) + "px";
      pop.style.top = r.bottom + window.scrollY + 8 + "px";
      btn.setAttribute("aria-describedby", "tip-pop");
      owner = btn;
    });
  });
  document.addEventListener("click", closeTip);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeTip();
  });

  /* Share */
  var shareBtn = document.getElementById("share"),
    status = document.getElementById("share-status");
  shareBtn.addEventListener("click", function () {
    var data = {
      title: document.title,
      text: "A plain-language guide to why Puerto Rico's lights keep going out.",
      url: location.href,
    };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(data.url).then(
        function () {
          status.textContent = "Link copied. Paste it into your family chat.";
        },
        function () {
          status.textContent = "Copy the link from your address bar.";
        },
      );
    } else {
      status.textContent = "Copy the link from your address bar.";
    }
  });
  /* Plum pudding: Census regions (left) and Puerto Rico's share of U.S. + PR (right).
     Source: Census Vintage 2025, POPESTIMATE2025 (NST-EST2025-ALLDATA). */
  (function () {
    var host = document.getElementById("pp");
    if (!host) {
      return;
    }
    var PTS = [
      [237.0, 29.0],
      [289.0, 29.0],
      [333.0, 44.0],
      [152.0, 46.0],
      [197.0, 45.0],
      [258.0, 63.0],
      [300.0, 66.0],
      [375.0, 59.0],
      [110.0, 65.0],
      [175.0, 78.0],
      [218.0, 85.0],
      [264.0, 99.0],
      [343.0, 85.0],
      [383.0, 94.0],
      [89.0, 100.0],
      [138.0, 98.0],
      [189.0, 113.0],
      [309.0, 109.0],
      [430.0, 101.0],
      [350.0, 124.0],
      [55.0, 121.0],
      [113.0, 128.0],
      [232.0, 128.0],
      [398.0, 130.0],
      [453.0, 133.0],
      [155.0, 141.0],
      [277.0, 141.0],
      [200.0, 153.0],
      [318.0, 148.0],
      [360.0, 161.0],
      [33.0, 156.0],
      [82.0, 159.0],
      [242.0, 163.0],
      [424.0, 163.0],
      [472.0, 174.0],
      [123.0, 169.0],
      [167.0, 180.0],
      [287.0, 178.0],
      [328.0, 188.0],
      [392.0, 186.0],
      [208.0, 193.0],
      [23.0, 193.0],
      [90.0, 194.0],
      [252.0, 200.0],
      [434.0, 201.0],
      [475.0, 214.0],
      [130.0, 209.0],
      [175.0, 219.0],
      [219.0, 228.0],
      [295.0, 214.0],
      [339.0, 225.0],
      [384.0, 229.0],
      [59.0, 221.0],
      [102.0, 230.0],
      [428.0, 238.0],
      [24.0, 246.0],
      [142.0, 245.0],
      [187.0, 256.0],
      [264.0, 243.0],
      [305.0, 250.0],
      [350.0, 261.0],
      [69.0, 259.0],
      [109.0, 268.0],
      [393.0, 265.0],
      [473.0, 251.0],
      [439.0, 273.0],
      [229.0, 269.0],
      [273.0, 280.0],
      [33.0, 283.0],
      [75.0, 295.0],
      [153.0, 283.0],
      [198.0, 291.0],
      [317.0, 286.9],
      [241.0, 301.9],
      [359.0, 301.9],
      [407.0, 302.9],
      [118.0, 309.9],
      [451.0, 314.9],
      [62.0, 331.9],
      [164.0, 316.9],
      [204.0, 331.9],
      [284.0, 314.9],
      [329.0, 325.9],
      [383.0, 331.9],
      [425.0, 344.9],
      [248.0, 339.9],
      [134.0, 344.9],
      [91.0, 358.9],
      [174.0, 357.9],
      [303.0, 358.9],
      [346.0, 359.9],
      [391.0, 375.9],
      [217.0, 371.9],
      [127.0, 384.9],
      [264.0, 378.9],
      [169.0, 399.9],
      [345.0, 398.9],
      [299.0, 402.9],
      [211.0, 411.9],
      [257.0, 415.9],
    ]; /* 100 dot centers [x, y]; dot i is the (i+1)th percent */
    var US = 341784857,
      PR = 3184835;
    var REG = [
      { n: "South", v: 133833983, c: "#4f5b61" },
      { n: "West", v: 80146154, c: "#7b5ea7" },
      { n: "Midwest", v: 69762666, c: "#79a385" },
      { n: "Northeast", v: 58042054, c: "#6fb4e8" },
    ];
    var PINK = "#e04aa2",
      EMPTY = "#d3d3d3";
    function fmt(n) {
      return n.toLocaleString("en-US");
    }

    /* Whole dots per region, largest-remainder rounding so the total is exactly 100 */
    var tot = REG.reduce(function (a, r) {
        return a + r.v;
      }, 0),
      used = 0;
    REG.forEach(function (r) {
      r.q = (r.v / tot) * 100;
      r.d = Math.floor(r.q);
      used += r.d;
    });
    REG.slice()
      .sort(function (a, b) {
        return b.q - b.d - (a.q - a.d);
      })
      .slice(0, 100 - used)
      .forEach(function (r) {
        r.d++;
      });
    var cols = [];
    REG.forEach(function (r) {
      for (var i = 0; i < r.d; i++) {
        cols.push(r.c);
      }
    });

    function dots(colorAt, label) {
      var s =
        '<svg viewBox="0 0 500 445" role="img" aria-label="' + label + '">';
      PTS.forEach(function (p, i) {
        s += colorAt(p, i);
      });
      return s + "</svg>";
    }
    var svgRegions = dots(function (p, i) {
      return (
        '<circle cx="' +
        p[0] +
        '" cy="' +
        p[1] +
        '" r="11" fill="' +
        cols[i] +
        '"/>'
      );
    }, "100 dots showing each Census region's share of the U.S. population");

    var share = (PR / (US + PR)) * 100; /* about 0.92 */
    var svgPR = dots(
      function (p, i) {
        var f = Math.max(0, Math.min(1, share - i)),
          x = p[0],
          y = p[1];
        if (f <= 0) {
          return (
            '<circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="11" fill="' +
            EMPTY +
            '"/>'
          );
        }
        if (f >= 1) {
          return (
            '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + PINK + '"/>'
          );
        }
        return (
          '<clipPath id="pp-clip"><rect x="' +
          (x - 11) +
          '" y="' +
          (y + 11 - 22 * f) +
          '" width="22" height="' +
          22 * f +
          '"/></clipPath>' +
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="11" fill="' +
          EMPTY +
          '"/>' +
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="11" fill="' +
          PINK +
          '" clip-path="url(#pp-clip)"/>'
        );
      },
      "Puerto Rico fills " +
        share.toFixed(2) +
        " percent of one dot out of 100",
    );

    var legend = REG.map(function (r) {
      return (
        '<li><i style="background:' +
        r.c +
        '"></i>' +
        r.n +
        " " +
        r.q.toFixed(1) +
        "% (" +
        (r.v / 1e6).toFixed(1) +
        "M)</li>"
      );
    }).join("");

    host.innerHTML =
      '<div class="pp-card"><div class="pp-head">U.S. Population by Census Region</div>' +
      svgRegions +
      '<div class="pp-big">' +
      (US / 1e6).toFixed(1) +
      'M</div><ul class="pp-legend">' +
      legend +
      "</ul></div>" +
      '<div class="pp-arrow" aria-hidden="true"><svg viewBox="0 0 80 36"><line x1="4" y1="18" x2="66" y2="18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M58 6 L76 18 L58 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Puerto Rico’s share</span></div>' +
      '<div class="pp-card"><div class="pp-head">Puerto Rico</div>' +
      svgPR +
      '<div class="pp-big">' +
      share.toFixed(2) +
      '%</div><div class="pp-note">' +
      fmt(PR) +
      " people. The first dot is " +
      share.toFixed(0) +
      "% filled.</div></div>";
  })();
  const container = document.getElementById("video");

  container.innerHTML = `
  <iframe
    width="560"
    height="315"
    src="https://www.youtube.com/embed/WcE1hr0Ut-o?si=KwUUvDaL8Ba719Bd"
    title="YouTube video player"
    frameborder="0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    referrerpolicy="strict-origin-when-cross-origin"
    allowfullscreen
  ></iframe>
`;
})();
