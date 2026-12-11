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
for(const f of ['option-data.js','enhancements.js']) new vm.Script(fs.readFileSync(f,'utf8'));
for(const f of ['option-data.js','enhancements.js','enhancements.css']) assert.ok(html.includes(f));
console.log(`PASS: ${items.length} commands; ${items.reduce((n,x)=>n+ctx.notes[x[5]].length,0)} method notes; unique IDs; JavaScript syntax; local dependencies.`);
