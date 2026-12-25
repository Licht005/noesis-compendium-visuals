// Runs every step of chapter 1 and checks the maths behind it.
const A = require('assert'), { V, lessons, near } = require('./lessons.js')('chapter-01');

near(V.cross([1, 0, 0], [0, 1, 0]), [0, 0, 1]); near(V.norm([3, -4, 1], 1), 8); near(V.norm([3, -4], 2), 5); near(V.norm([3, -4], Infinity), 4); near(V.norm([1, 1], 0.5), 4);
near(V.dual([1, 1], [-1, 1]).flat(), [0.5, 0.5, -0.5, 0.5]); near(V.angle([1, 0], [0, 2]), 90); near(V.proj([2, 3], [4, 0]), [2, 0]); A.strictEqual(V.dual([1, 2], [2, 4]), null);
const rules = lessons[0].steps[3]; for (const [rule] of rules.controls[0].options) { const r = rules.rows({ ...lessons[0].state, rule }); A.strictEqual(r[0][1], r[1][1], rule); }
