// Studwell core: what to buy to frame and board an internal stud partition
// wall. No DOM in here, so the same file runs in the page and under
// `node --test`.
//
// The idea in plain terms. An internal partition is a timber frame clad with
// plasterboard. The frame is a top rail (the head plate) and a matching bottom
// rail (the sole plate), with upright studs between them at a set spacing, and
// short horizontal noggins between the studs partway up to stiffen it and to
// back the board joints. You board both faces, usually fill the gap with
// insulation for sound, and screw it off.
//
// What Studwell works out from the wall size:
//   1) The studs. One at each end, the rest filled in at the chosen centres
//      (the gap from the middle of one stud to the middle of the next). At
//      400 mm or 600 mm is the usual choice; 400 is the safe default under
//      12.5 mm board. The count is the number of gaps plus one.
//   2) The plates. A head plate and a sole plate, each the full wall length,
//      so two lengths of the wall to buy.
//   3) The noggins. A row of short pieces between every pair of studs, one row
//      up to a 2.4 m wall and two rows taller. Each is the stud gap less a
//      stud's thickness.
//   4) A door. If there's a doorway, it adds a stud each side of the opening
//      and a header across the top, and the opening comes off the board and
//      insulation.
//   5) The boards. The wall area (less any door) over the sheet size, for both
//      faces and however many layers, with a waste allowance.
//   6) The insulation to fill the gap once, and a rough screw count from the
//      framing lines at 300 mm.
//
// The 400/600 mm stud centres and the 12.5 mm board rule follow the British
// Gypsum White Book for timber stud partitions; the mid-height noggin and the
// board-joint backing are standard timber-trade practice (Screwfix/DIY Doctor);
// the 300 mm screw spacing on studs (200 mm at external angles) is the British
// Gypsum / NHBC dry-lining figure. Section sizes, board size, spacing and waste
// are all inputs you can edit, and the figures are a planning guide, not a
// substitute for your drawings and building control.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Studwell = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var FT = 0.3048, YD = 0.9144, IN = 0.0254;
  var TO_M = { m: 1, cm: 0.01, mm: 0.001, ft: FT, yd: YD, in: IN };

  function num(v) {
    var n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(",", "."));
    return isFinite(n) ? n : NaN;
  }
  function toM(value, unit) {
    var n = num(value), k = TO_M[unit];
    if (!isFinite(n) || !k) return NaN;
    return n * k;
  }
  function round1(x) { return Math.round(x * 10) / 10; }
  function round2(x) { return Math.round(x * 100) / 100; }

  // Defaults, all editable from the form.
  var DEF_CENTRES = 400;   // stud spacing, mm (400 safe under 12.5 mm board, 600 max)
  var DEF_STUD_MM = 38;    // stud face thickness fixed to the plate, mm (CLS 38 x 63 etc.)
  var BOARD_W = 1200;      // plasterboard sheet width, mm
  var BOARD_H = 2400;      // plasterboard sheet height, mm
  var SCREW_MM = 300;      // screw spacing down a stud, mm (British Gypsum partition)
  var DEF_WASTE = 10;      // board waste allowance, percent
  var DOOR_H_MM = 2040;    // rough opening height for a standard internal door

  // Number of vertical studs along a wall: a stud at each end, the rest filled
  // in at the centres. Gaps = ceil(length / centres), studs = gaps + 1.
  function studCount(lengthMm, centresMm) {
    var L = num(lengthMm), c = num(centresMm);
    if (!(L > 0) || !(c > 0)) return NaN;
    var bays = Math.max(1, Math.ceil(L / c - 1e-9));
    return bays + 1;
  }

  // Extra studs where the partition meets other walls. A straight run gets a
  // stud at each end, which studCount already counts, but a plain end stud
  // gives you nothing to screw the next wall's board to. So junctions need
  // extras: an internal corner, where two partitions meet in an L, wants one
  // more stud so both boards land on timber; a T-junction, a wall butting into
  // the middle of this one, wants a pair so the board edge each side of it has
  // a fixing. British Gypsum White Book junction details.
  var JUNCTION = { perCorner: 1, perTee: 2 };

  function junctionStuds(corners, tees) {
    var c = Math.max(0, Math.round(num(corners)) || 0);
    var t = Math.max(0, Math.round(num(tees)) || 0);
    return { corners: c, tees: t, extraStuds: c * JUNCTION.perCorner + t * JUNCTION.perTee };
  }

  // The whole plan. Everything arrives as strings from the form.
  function plan(input) {
    input = input || {};
    var unit = TO_M[input.unit] ? input.unit : "m";

    var L = toM(input.length, unit);
    var H = toM(input.height, unit);
    if (!(L > 0) || !(H > 0)) return null;
    var Lmm = L * 1000, Hmm = H * 1000;

    var centres = num(input.centresMm) > 0 ? num(input.centresMm) : DEF_CENTRES;
    var studThk = num(input.studMm) > 0 ? num(input.studMm) : DEF_STUD_MM;
    var boardW = num(input.boardWmm) > 0 ? num(input.boardWmm) : BOARD_W;
    var boardH = num(input.boardHmm) > 0 ? num(input.boardHmm) : BOARD_H;
    var layers = num(input.layers) > 0 ? Math.round(num(input.layers)) : 1;
    var faces = input.oneSide ? 1 : 2;
    var waste = num(input.wastePct) >= 0 ? num(input.wastePct) / 100 : DEF_WASTE / 100;

    var doorWmm = num(input.doorWmm) > 0 ? num(input.doorWmm) : 0;
    var hasDoor = doorWmm > 0 && doorWmm < Lmm;
    var doorHmm = num(input.doorHmm) > 0 ? num(input.doorHmm) : (hasDoor ? DOOR_H_MM : 0);
    if (doorHmm > Hmm) doorHmm = Hmm;

    // Studs: the base frame, plus a trimmer each side of a door opening.
    var bays = Math.max(1, Math.ceil(Lmm / centres - 1e-9));
    var baseStuds = bays + 1;
    var doorStuds = hasDoor ? 2 : 0;
    var junc = junctionStuds(input.corners, input.tees);
    var studs = baseStuds + doorStuds + junc.extraStuds;

    // Plates: a head and a sole plate, each the wall length.
    var plateLenM = 2 * L;

    // Noggins: one row of shorts per stud bay up to a 2.4 m wall, two rows
    // taller. Each is the stud gap less a stud thickness.
    var nogginRows = num(input.nogginRows) > 0 ? Math.round(num(input.nogginRows)) : (Hmm > 2400 ? 2 : 1);
    var nogginCount = bays * nogginRows;
    var nogginLenM = nogginCount * Math.max(0, centres - studThk) / 1000;

    // Door header across the opening, bearing on the two trimmer studs.
    var headerLenM = hasDoor ? (doorWmm + 2 * studThk) / 1000 : 0;

    // Total CLS timber, linear metres: the studs full height, the two plates,
    // the noggins and the header.
    var studLenM = studs * H;
    var timberM = studLenM + plateLenM + nogginLenM + headerLenM;

    // Areas.
    var wallArea = L * H;
    var doorArea = hasDoor ? (doorWmm / 1000) * (doorHmm / 1000) : 0;
    var netArea = Math.max(0, wallArea - doorArea);

    // Plasterboard: both faces, however many layers, over the sheet size, with
    // a waste allowance.
    var sheetArea = (boardW / 1000) * (boardH / 1000);
    var boardedArea = netArea * faces * layers;
    var sheets = boardedArea > 0 ? Math.ceil(boardedArea * (1 + waste) / sheetArea - 1e-9) : 0;

    // Insulation fills the gap once.
    var insulArea = netArea;

    // Screws: along the framing lines at ~300 mm. Density per m2 of board is
    // one line every `centres` across and one screw every `SCREW_MM` down.
    var density = 1 / ((centres / 1000) * (SCREW_MM / 1000));
    var screws = boardedArea > 0 ? Math.ceil(boardedArea * density * 1.05) : 0;

    // Framing fixings: two per stud at each end, two per noggin.
    var frameFix = studs * 4 + nogginCount * 2;

    // A sound note: a single-stud wall boarded one layer each side with wool is
    // a normal domestic partition; two layers or resilient bars do better.
    var soundNote = layers >= 2 ? "two-layer" : (insulArea > 0 ? "insulated" : "bare");

    return {
      unit: unit,
      lengthM: round2(L),
      heightM: round2(H),
      centresMm: Math.round(centres),
      studMm: Math.round(studThk),
      bays: bays,
      baseStuds: baseStuds,
      junctionStuds: junc.extraStuds,
      corners: junc.corners,
      tees: junc.tees,
      studs: studs,
      studLenM: round1(studLenM),
      plateLenM: round1(plateLenM),
      nogginRows: nogginRows,
      nogginCount: nogginCount,
      nogginLenM: round1(nogginLenM),
      hasDoor: hasDoor,
      doorWmm: Math.round(doorWmm),
      doorHmm: Math.round(doorHmm),
      headerLenM: round2(headerLenM),
      timberM: round1(timberM),
      faces: faces,
      layers: layers,
      boardWmm: Math.round(boardW),
      boardHmm: Math.round(boardH),
      wallAreaM2: round2(wallArea),
      doorAreaM2: round2(doorArea),
      netAreaM2: round2(netArea),
      sheetAreaM2: round2(sheetArea),
      sheets: sheets,
      insulAreaM2: round2(insulArea),
      screws: screws,
      frameFix: frameFix,
      soundNote: soundNote,
      screwMm: SCREW_MM
    };
  }

  return {
    toM: toM,
    studCount: studCount,
    junctionStuds: junctionStuds,
    plan: plan,
    DEF_CENTRES: DEF_CENTRES,
    BOARD_W: BOARD_W,
    BOARD_H: BOARD_H,
    SCREW_MM: SCREW_MM
  };
});
