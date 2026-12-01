// Noggin, the little timber offcut who helps you frame the wall. Noggin offers
// a tip when tapped, grins when the frame's worked out, and keeps quiet while
// you type. Everything Noggin says goes through the bubble's live region so a
// screen reader hears it too. Moods come from the app, never a timer.
(function () {
  "use strict";
  var btn = document.getElementById("noggin");
  var bubble = document.getElementById("noggin-bubble");
  var dock = document.getElementById("noggin-dock");
  var hide = document.getElementById("noggin-hide");
  if (!btn) { window.Noggin = { react: function () {}, context: function () {}, say: function () {} }; return; }

  var baseMood = "calm", tipKey = "start", bubbleTimer = null, flashTimer = null, taps = [], tipAt = {};

  var TIPS = {
    start: [
      "Hi, I'm Noggin! Give me the wall length and the height and I'll work out the timber, the boards and the screws.",
      "Studs usually go at 400 mm apart. You can space them 600 under 12.5 mm board, but 400 holds the board flatter.",
      "There's always a stud at each end, then the rest filled in between — so it's the gaps plus one."
    ],
    result: [
      "Fix the sole plate down first and plumb the end studs, then drop the rest in off a line.",
      "Stagger the board joints and land every edge on a stud or a noggin, or the join will crack.",
      "Pack the gap with wool before you board the second side — you can't get to it after."
    ],
    door: [
      "The header sits across the opening on the two door studs. Keep it level or the lining will fight you.",
      "Leave the opening a touch wider than the door lining so you've room to pack and plumb it."
    ]
  };

  function setMood(m) { btn.setAttribute("data-mood", m); }
  function say(text, ms) {
    if (dock.classList.contains("tucked")) return;
    bubble.textContent = text;
    bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.textContent = ""; }, ms || 7000);
  }
  function flash(m, ms) {
    setMood(m);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { setMood(baseMood); }, ms || 1600);
  }
  function tip() {
    var list = TIPS[tipKey] || TIPS.start;
    var i = (tipAt[tipKey] || 0) % list.length;
    tipAt[tipKey] = i + 1;
    say(list[i]);
  }

  btn.addEventListener("click", function () {
    tip();
    var now = Date.now();
    taps = taps.filter(function (t) { return now - t < 1200; });
    taps.push(now);
    if (taps.length >= 5) { taps = []; flash("happy", 1200); say("Steady! One wall at a time.", 2500); }
  });
  hide.addEventListener("click", function () { dock.classList.add("tucked"); bubble.textContent = ""; });

  window.Noggin = {
    react: function (m) { flash(m); },
    context: function (k) { tipKey = k; },
    say: say
  };
})();
