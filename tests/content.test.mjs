import test from "node:test";
import assert from "node:assert/strict";
import katex from "katex";
import lessons from "../src/data/lessons.json" with { type: "json" };
import questions from "../src/data/questions.json" with { type: "json" };
function equation(x) {
  katex.renderToString(x, { throwOnError: true, strict: "error" });
}
function rich(x) {
  if (typeof x === "string") {
    const parts = x.split("$");
    assert.equal(parts.length % 2, 1, x);
    parts.forEach((s, i) => {
      if (i % 2) equation(s);
    });
  } else if (x && typeof x === "object") Object.values(x).forEach(rich);
}
test("Course structure and keyed assessments", () => {
  assert.equal(lessons.length, 30);
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  assert.equal(new Set(questions.map((q) => q.prompt)).size, 150);
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  for (const l of lessons) {
    assert.ok(
      l.examples.length >= 2 && l.examples.every((ex) => ex.length >= 3),
    );
    assert.deepEqual(
      questions.filter((q) => q.lesson === l.id).map((q) => q.kind),
      ["check", "base", "advanced", "unit", "final"],
    );
    equation(l.formula);
    rich(l);
  }
  for (const q of questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options[q.answer] && q.why.length > 12);
    rich(q);
  }
});
const det = (a, b, c, d) => a * d - b * c;
const dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);
const cross = ([a, b, c], [x, y, z]) => [
  b * z - c * y,
  c * x - a * z,
  a * y - b * x,
];
const norm = (x) => Math.sqrt(dot(x, x));
test("Independent numerical checks for graded problems", () => {
  const cases = {
    "1.1-4": det(5, 1, 0, -2) / det(2, 1, 1, -2),
    "1.2-1": 8 - 2 * 3,
    "1.2-2": 5 - 3,
    "1.3-2": dot([2, -1, 3], [1, 4, 2]),
    "1.3-4": dot([3, 4], [2, 3]),
    "1.4-4": -2 / det(1, 2, 1, 4),
    "1.5-4": -6 / det(1, 0, 6, 1),
    "1.7-1": (-3) ** 2,
    "2.1-1": det(4, 3, 2, 1),
    "2.1-3": 2 * det(1, 2, 3, 4),
    "2.2-1": 3 * -2 * 5,
    "2.2-2": -1 * -6 * 3,
    "2.2-4": -4 * 5,
    "2.3-2": 4 ** 2 * 3,
    "2.3-3": 2 * -3,
    "2.3-4": det(8, 2, 3, -1) / det(1, 2, 3, -1),
    "10.1-0": norm([6, 8]),
    "10.2-1": norm([1, 2, 2]),
    "10.2-4": Math.sqrt(29 - 2 ** 2 - 3 ** 2),
    "10.3-4": 30 * Math.cos((2 * Math.PI) / 3),
    "10.4-1": 14 / 2,
    "10.4-2": "(" + cross([1, 2, 0], [0, 1, 3]).join(",") + ")",
    "10.4-4": Math.abs(dot([2, -1, 3], [0, 4, 1])),
    "10.5-2": Math.abs(dot([2, -1, 2], [1, 2, 4]) - 2) / norm([2, -1, 2]),
    "10.5-4": "(" + cross([1, 1, 0], [0, 1, 1]).join(",") + ")",
    "10.6-3": Math.sqrt(25 - 9),
    "10.6-4": 4 * Math.cos(Math.PI / 3),
    "11.3-1": norm([-3, 4]),
    "11.3-3": 3 ** 2,
    "11.3-4": 2 * 3 ** 2,
    "11.5-1": Math.sqrt(25 - 9),
    "11.5-2": dot([2, 0, 0], [-3, 4, 0]) / 2,
    "11.5-3": 16 / 8,
    "12.1-1": 2 ** 2 - 2,
    "12.2-0": 2 ** 2 + 1,
    "12.3-3": 2 - 2,
    "12.3-4": 3 * Math.cos(0),
    "12.4-1": 2 * 0.1 - 0.2,
    "12.4-2": 5 * 0.1 + 2 * 0.1,
    "12.4-3": 12 - 0.3,
    "12.4-4": (3 + 4) * 0.02,
    "12.6-1": norm([6, 8]),
    "12.6-4": dot([2, 4], [3, 4]) + "/5",
    "12.8-3": det(2, 4, 4, 3),
    "12.9-2": (10 / 2) ** 2,
    "12.9-3": Math.sqrt(9),
    "12.9-4": 1 ** 2 + 2 ** 2,
  };
  for (const [id, expected] of Object.entries(cases)) {
    const q = questions.find((x) => x.id === id);
    const answer = q.options[q.answer].slice(1, -1);
    if (typeof expected === "string") assert.equal(answer, expected, id);
    else assert.ok(Math.abs(Number(answer) - expected) < 1e-8, id);
  }
});
