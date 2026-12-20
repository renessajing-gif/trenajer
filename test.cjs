const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
let stored = null;
const ctx = vm.createContext({
  localStorage: { getItem: () => stored, setItem: (k, v) => (stored = v) },
});
for (const f of ["training.js", "validation.js", "storage.js", "export.js"])
  vm.runInContext(fs.readFileSync(f, "utf8"), ctx);
vm.runInContext(
  `globalThis.sample={};stages.forEach(s=>s.fields.forEach(([k,l,v])=>sample[k]=v));globalThis.check=(i,d)=>validate(i,d);globalThis.sampleErrors=stages.flatMap((s,i)=>validate(i,sample));`,
  ctx,
);
assert.equal(ctx.sampleErrors.length, 0);
assert.ok(ctx.check(0, {}).length > 0);
assert.ok(ctx.check(2, { ...ctx.sample, total: "10" }).length > 0);
assert.ok(ctx.check(2, { ...ctx.sample, practice: "-2" }).length > 0);
assert.ok(ctx.check(2, { ...ctx.sample, practice: "1.5" }).length > 0);
assert.ok(ctx.check(0, { ...ctx.sample, year: "3000" }).length > 0);
assert.equal(ctx.saveState({ data: ctx.sample, step: 3 }), true);
assert.equal(ctx.loadState().step, 3);
assert.equal(ctx.loadState().data.discipline, ctx.sample.discipline);
stored = "{broken";
assert.equal(ctx.loadState().step, 0);
assert.ok(
  ctx
    .documentHTML({ ...ctx.sample, author: "<script>alert(1)</script>" })
    .includes("&lt;script&gt;"),
);
ctx.localStorage.setItem = () => {
  throw Error("quota");
};
assert.equal(ctx.saveState({}), false);
console.log(
  "11 checks passed: valid input, empty fields, hours sum, negative/fractional hours, year, storage roundtrip, corrupt storage, HTML escaping, unavailable storage.",
);
