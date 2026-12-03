// Studwell page glue: read the form, run the engine in core.js, show the timber
// and boards to buy, draw the frame to scale with the studs, noggins and any
// door, keep a share link in the URL, and tell Noggin what's happening. The
// sums all live in core.js.
(function () {
  "use strict";
  var S = window.Studwell;
  var $ = function (id) { return document.getElementById(id); };
  var ids = ["length", "height", "unit", "centres", "stud", "door", "corners", "tees", "layers", "oneside", "waste"];
  var el = {};
  ids.forEach(function (id) { el[id] = $(id); });
  var out = $("out");

  function readState() {
    var s = {};
    ids.forEach(function (id) {
      s[id] = el[id].type === "checkbox" ? (el[id].checked ? "1" : "") : el[id].value;
    });
    return s;
  }

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]; }); }

  // A front-on view of the frame: the head and sole plates, the end and
  // intermediate studs at their centres, the noggin row(s) and any door
  // opening with its header, all drawn to the wall's proportions.
  function drawFrame(r) {
    var vw = 340, vh = 180, pad = 16;
    var innerW = vw - pad * 2, innerH = vh - pad * 2 - 14;
    var Lmm = r.lengthM * 1000, Hmm = r.heightM * 1000;
    var sx = innerW / Lmm, sy = innerH / Hmm;
    var x0 = pad, y0 = pad, x1 = pad + innerW, y1 = pad + innerH;
    function X(mm) { return x0 + mm * sx; }
    function Y(mm) { return y1 - mm * sy; } // 0 at the floor
    var plateT = Math.max(5, 9 * sy * 38); // visual plate thickness, clamped
    plateT = Math.min(10, Math.max(5, plateT));
    var studW = Math.min(6, Math.max(3, r.studMm * sx));

    var g = ['<svg class="plan" viewBox="0 0 ' + vw + ' ' + vh + '" role="img" aria-label="Front view of the frame: ' + r.studs + ' studs at ' + r.centresMm + ' mm, ' + r.nogginRows + ' row of noggins' + (r.hasDoor ? ', with a door opening' : '') + '">'];

    // head and sole plates
    g.push('<rect x="' + x0 + '" y="' + y0 + '" width="' + innerW + '" height="' + plateT + '" fill="var(--plate)"/>');
    g.push('<rect x="' + x0 + '" y="' + (y1 - plateT) + '" width="' + innerW + '" height="' + plateT + '" fill="var(--plate)"/>');

    // door opening position: centred-ish, clamped inside the wall
    var doorX0 = 0, doorX1 = 0;
    if (r.hasDoor) {
      var dStart = Math.min(Lmm - r.doorWmm - r.studMm, Math.max(r.studMm, Lmm * 0.5 - r.doorWmm / 2));
      doorX0 = dStart; doorX1 = dStart + r.doorWmm;
    }

    // intermediate studs at centres (plus the two end studs)
    var studsX = [];
    for (var m = 0; m <= Lmm + 1; m += r.centresMm) studsX.push(Math.min(m, Lmm));
    if (studsX[studsX.length - 1] < Lmm - 1) studsX.push(Lmm);
    studsX.forEach(function (mm) {
      var inDoor = r.hasDoor && mm > doorX0 + 1 && mm < doorX1 - 1;
      var topY = inDoor ? Y(r.doorHmm) : y0 + plateT;
      var x = Math.min(x1 - studW, Math.max(x0, X(mm) - studW / 2));
      g.push('<rect x="' + x.toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + studW.toFixed(1) + '" height="' + (y1 - plateT - topY).toFixed(1) + '" fill="var(--stud)"/>');
    });

    // door opening + header + the trimmer studs each side
    if (r.hasDoor) {
      g.push('<rect x="' + X(doorX0).toFixed(1) + '" y="' + Y(r.doorHmm).toFixed(1) + '" width="' + ((doorX1 - doorX0) * sx).toFixed(1) + '" height="' + (r.doorHmm * sy).toFixed(1) + '" fill="var(--door)" opacity="0.35"/>');
      // header
      g.push('<rect x="' + X(doorX0 - r.studMm).toFixed(1) + '" y="' + (Y(r.doorHmm) - plateT).toFixed(1) + '" width="' + ((doorX1 - doorX0 + 2 * r.studMm) * sx).toFixed(1) + '" height="' + plateT + '" fill="var(--plate)"/>');
      // trimmers
      [doorX0, doorX1].forEach(function (mm) {
        var x = Math.min(x1 - studW, Math.max(x0, X(mm) - studW / 2));
        g.push('<rect x="' + x.toFixed(1) + '" y="' + (y0 + plateT) + '" width="' + studW.toFixed(1) + '" height="' + (y1 - plateT - (y0 + plateT)).toFixed(1) + '" fill="var(--stud)"/>');
      });
    }

    // noggin rows between the studs
    var rowsY = r.nogginRows === 2 ? [Hmm / 3, 2 * Hmm / 3] : [Hmm / 2];
    rowsY.forEach(function (mm) {
      var yy = Y(mm);
      g.push('<line x1="' + x0 + '" y1="' + yy.toFixed(1) + '" x2="' + x1 + '" y2="' + yy.toFixed(1) + '" stroke="var(--plate)" stroke-width="2.5" stroke-dasharray="' + (6 * sx * r.centresMm).toFixed(0) + ' 2"/>');
    });

    // floor label
    g.push('<text x="' + x0 + '" y="' + (vh - 3) + '" font-size="10" fill="var(--muted)">' + r.lengthM + ' m wide × ' + r.heightM + ' m high</text>');
    g.push('</svg>');
    return g.join("");
  }

  function render(r) {
    if (!r) {
      out.innerHTML = "";
      window.Noggin && window.Noggin.context("start");
      return;
    }

    var cards = [
      ["studs", r.studs, r.centresMm + " mm centres, " + r.studLenM + " m of stud"],
      ["plasterboard", r.sheets + " sheets", r.faces === 2 ? "both faces" : "one face" + (r.layers > 1 ? ", " + r.layers + " layers" : ""), ],
      ["timber", r.timberM + " m", "studs, plates" + (r.hasDoor ? ", header" : "") + " and noggins"],
      ["screws", "~" + r.screws, "board, at " + r.screwMm + " mm on the studs"]
    ];
    var cardHtml = cards.map(function (c) {
      return '<div class="card"><div class="n">' + esc(c[1]) + '</div><div class="k">' + esc(c[0]) + '</div><div class="x">' + esc(c[2]) + '</div></div>';
    }).join("");

    // the shopping list
    var items = [];
    items.push('<b>' + r.studs + '</b> studs at ' + r.heightM + ' m (' + r.studLenM + ' m of CLS)');
    items.push('<b>2</b> plates at ' + r.lengthM + ' m — a head and a sole (' + r.plateLenM + ' m)');
    items.push('<b>' + r.nogginCount + '</b> noggins, ' + r.nogginRows + ' row' + (r.nogginRows > 1 ? "s" : "") + ' (' + r.nogginLenM + ' m of offcut)');
    if (r.hasDoor) items.push('<b>1</b> door header across the ' + r.doorWmm + ' mm opening (' + r.headerLenM + ' m)');
    items.push('<b>' + r.sheets + '</b> plasterboard sheets ' + (r.boardWmm / 1000) + ' × ' + (r.boardHmm / 1000) + ' m for ' + (r.faces === 2 ? "both faces" : "one face") + (r.layers > 1 ? ', ' + r.layers + ' layers' : ''));
    items.push('<b>' + r.insulAreaM2 + ' m²</b> of insulation to fill the gap');
    items.push('about <b>' + r.screws + '</b> drywall screws and <b>' + r.frameFix + '</b> framing fixings');
    var listHtml = '<ul class="list">' + items.map(function (i) { return '<li>' + i + '</li>'; }).join("") + '</ul>';

    var notes = [];
    notes.push('<div class="note good"><b>Build order:</b> fix the sole plate to the floor and the head plate to the ceiling joists, plumb the two end studs, then drop the rest in at ' + r.centresMm + ' mm. Add the noggin row' + (r.nogginRows > 1 ? "s" : "") + ' to stiffen the wall and to back the board joints.</div>');
    if (r.centresMm > 400) {
      notes.push('<div class="note warn"><b>Spacing:</b> ' + r.centresMm + ' mm centres are the most you\'d use under 12.5 mm board. Drop to 400 mm if the board feels springy or you\'re tiling onto it.</div>');
    }
    if (r.hasDoor) {
      notes.push('<div class="note"><b>The door:</b> a stud each side of the ' + r.doorWmm + ' mm opening carries a header across the top; short cripple studs go above it. The opening comes off the board and insulation.</div>');
    }

    if (r.junctionStuds > 0) {
      var jbits = [];
      if (r.corners > 0) jbits.push(r.corners + ' corner' + (r.corners > 1 ? 's' : '') + ' (one stud each)');
      if (r.tees > 0) jbits.push(r.tees + ' joining wall' + (r.tees > 1 ? 's' : '') + ' (two studs each)');
      notes.push('<div class="note"><b>Where it meets other walls:</b> ' + r.junctionStuds + ' extra stud' + (r.junctionStuds > 1 ? 's' : '') + ' — ' + jbits.join(' and ') + ' — so the plasterboard edge on the joining wall has timber to screw to, not just a plate. These are in the ' + r.studs + ' above. White Book junction detail.</div>');
    }
    var sound = r.soundNote === "two-layer"
      ? 'Two layers of board each side with the gap filled is a solid sound wall.'
      : (r.insulAreaM2 > 0 ? 'One layer each side with the gap filled is a normal domestic partition; a second layer or resilient bars do better for sound.' : 'Filling the gap with wool cuts the sound through. Add a layer of board for more.');
    notes.push('<div class="note"><b>Sound:</b> ' + sound + '</div>');

    out.innerHTML =
      '<div class="headline"><div class="big"><span>' + r.studs + '</span> studs, <span>' + r.sheets + '</span> boards</div>' +
      '<div class="sub">' + r.lengthM + ' × ' + r.heightM + ' m · ' + r.centresMm + ' mm centres · ' + r.timberM + ' m of timber</div></div>' +
      '<div class="cards">' + cardHtml + '</div>' +
      drawFrame(r) +
      listHtml +
      notes.join("");

    if (window.Noggin) {
      window.Noggin.context(r.hasDoor ? "door" : "result");
      window.Noggin.react("happy");
    }
  }

  function run() {
    var s = readState();
    render(S.plan({
      length: s.length, height: s.height, unit: s.unit,
      centresMm: s.centres, studMm: s.stud, doorWmm: s.door,
      corners: s.corners, tees: s.tees,
      layers: s.layers, oneSide: s.oneside === "1", wastePct: s.waste
    }));
    syncUrl(s);
  }

  function syncUrl(s) {
    try {
      var q = Object.keys(s).filter(function (k) { return s[k] !== ""; })
        .map(function (k) { return k + "=" + encodeURIComponent(s[k]); }).join("&");
      history.replaceState(null, "", q ? "#" + q : location.pathname);
    } catch (e) {}
  }

  function loadFromUrl() {
    try {
      var h = (location.hash || "").replace(/^#/, "");
      if (!h) return;
      h.split("&").forEach(function (pair) {
        var kv = pair.split("=");
        var k = decodeURIComponent(kv[0] || ""), v = decodeURIComponent(kv[1] || "");
        if (el[k] == null) return;
        if (el[k].type === "checkbox") el[k].checked = v === "1";
        else el[k].value = v;
      });
    } catch (e) {}
  }

  ids.forEach(function (id) {
    el[id].addEventListener("input", run);
    el[id].addEventListener("change", run);
  });
  loadFromUrl();
  run();
})();
