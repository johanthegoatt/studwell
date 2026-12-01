"use strict";
const test = require("node:test");
const assert = require("node:assert");
const S = require("../src/core.js");

test("toM converts units and keeps metres", () => {
  assert.strictEqual(S.toM(4, "m"), 4);
  assert.ok(Math.abs(S.toM(300, "cm") - 3) < 1e-9);
  assert.ok(Math.abs(S.toM(10, "ft") - 3.048) < 1e-9);
  assert.ok(Number.isNaN(S.toM("", "m")));
});

test("studCount is one at each end plus the gaps between", () => {
  assert.strictEqual(S.studCount(4000, 400), 11); // 10 gaps + 1
  assert.strictEqual(S.studCount(4800, 600), 9);  // 8 gaps + 1
  assert.strictEqual(S.studCount(100, 400), 2);   // at least one gap
  assert.ok(Number.isNaN(S.studCount(0, 400)));
});

test("plan returns null without a length and a height", () => {
  assert.strictEqual(S.plan({}), null);
  assert.strictEqual(S.plan({ length: "4" }), null);
  assert.strictEqual(S.plan({ height: "2.4" }), null);
});

test("plan frames a plain 4 m x 2.4 m wall at 400 centres", () => {
  const r = S.plan({ length: "4", height: "2.4", unit: "m", centresMm: "400" });
  assert.strictEqual(r.bays, 10);
  assert.strictEqual(r.studs, 11);
  assert.strictEqual(r.plateLenM, 8);          // head + sole, each 4 m
  assert.strictEqual(r.nogginRows, 1);         // 2.4 m wall, one row
  assert.strictEqual(r.nogginCount, 10);
  assert.strictEqual(r.nogginLenM, 3.6);       // 10 x (400-38) mm
  assert.strictEqual(r.hasDoor, false);
  assert.strictEqual(r.timberM, 38);           // 26.4 studs + 8 plates + 3.62 noggins
  assert.strictEqual(r.wallAreaM2, 9.6);
  assert.strictEqual(r.sheets, 8);             // both faces, 19.2 m2 + 10% over 2.88
  assert.strictEqual(r.insulAreaM2, 9.6);
  assert.strictEqual(r.frameFix, 64);          // 11x4 + 10x2
  assert.ok(r.screws >= 160 && r.screws <= 175);
});

test("a door adds two trimmer studs, a header, and comes off the boards", () => {
  const r = S.plan({ length: "4", height: "2.4", unit: "m", centresMm: "400", doorWmm: "800" });
  assert.strictEqual(r.hasDoor, true);
  assert.strictEqual(r.studs, 13);             // 11 + 2 trimmers
  assert.strictEqual(r.doorHmm, 2040);         // default rough opening
  assert.strictEqual(r.headerLenM, 0.88);      // 800 + 2x38 mm
  assert.ok(r.doorAreaM2 > 1.6 && r.doorAreaM2 < 1.64);
  assert.strictEqual(r.netAreaM2, 7.97);       // 9.6 less the door
  assert.strictEqual(r.sheets, 7);             // fewer boards than the plain wall
  assert.strictEqual(r.frameFix, 72);          // 13x4 + 10x2
});

test("600 centres means fewer studs than 400", () => {
  const a = S.plan({ length: "4.8", height: "2.4", centresMm: "400" });
  const b = S.plan({ length: "4.8", height: "2.4", centresMm: "600" });
  assert.strictEqual(a.studs, 13); // ceil(4800/400)=12 gaps + 1
  assert.ok(b.studs < a.studs);
  assert.strictEqual(b.studs, 9);  // 8 gaps + 1
});

test("a wall over 2.4 m gets two rows of noggins", () => {
  const r = S.plan({ length: "4", height: "3", centresMm: "400" });
  assert.strictEqual(r.nogginRows, 2);
  assert.strictEqual(r.nogginCount, 20);
});

test("boarding one side only halves the sheets and the screws", () => {
  const both = S.plan({ length: "4", height: "2.4", centresMm: "400" });
  const one = S.plan({ length: "4", height: "2.4", centresMm: "400", oneSide: true });
  assert.strictEqual(one.faces, 1);
  assert.ok(one.sheets < both.sheets);
  assert.ok(one.screws < both.screws);
});

test("two layers doubles the board and flags the better sound", () => {
  const r = S.plan({ length: "4", height: "2.4", centresMm: "400", layers: "2" });
  assert.strictEqual(r.layers, 2);
  assert.strictEqual(r.soundNote, "two-layer");
  const one = S.plan({ length: "4", height: "2.4", centresMm: "400" });
  assert.ok(r.sheets > one.sheets); // twice the boarded area means more sheets
  assert.ok(r.sheets >= 14 && r.sheets <= 16);
});
