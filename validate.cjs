const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const items=JSON.parse(html.match(/const ITEMS = (\[.*\]);/)[1]);
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('option-data.js','utf8')+'\nglobalThis.notes=OPTION_NOTES;',ctx);
assert.equal(items.length,94);
for(const item of items) {
 assert.ok(ctx.notes[item[5]],`Missing methods: ${item[2]}`);
 assert.ok(ctx.notes[item[5]].length>=3);
 for(const note of ctx.notes[item[5]]) assert.equal(note.split('|').length,2);
}
assert.equal(new Set(items.map(x=>x[3])).size,94,'Command IDs must be unique');
for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(script[1]);
for(const f of ['option-data.js','keychron-shortcuts.js','enhancements.js']) new vm.Script(fs.readFileSync(f,'utf8'));
for(const f of ['option-data.js','keychron-shortcuts.js','enhancements.js','enhancements.css']) assert.ok(html.includes(f));
vm.runInContext(fs.readFileSync('keychron-shortcuts.js','utf8')+'\nglobalThis.keychron=KEYCHRON_REFERENCE;',ctx);
assert.equal(ctx.keychron.rows.length,152);
const rowKeys=ctx.keychron.rows.map(r=>r.layer+r.key);
assert.equal(new Set(rowKeys).size,152);
for(const [group,keys] of Object.entries(ctx.keychron.groups)) {
 assert.ok(items.some(item=>item[5]===group),`Unknown shortcut group: ${group}`);
 keys.forEach(key=>assert.ok(rowKeys.includes(key),`Missing reference key: ${key}`));
}
assert.ok(ctx.keychron.groups.extrude_revolve.includes('F4X'));
assert.ok(ctx.keychron.groups.extrude_revolve.includes('F4R'));
console.log(`PASS: ${items.length} commands; ${items.reduce((n,x)=>n+ctx.notes[x[5]].length,0)} method notes; unique IDs; JavaScript syntax; local dependencies.`);
