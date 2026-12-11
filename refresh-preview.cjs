const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const folder=path.join(os.tmpdir(),'nx-guide-review');
fs.mkdirSync(folder,{recursive:true});
let html=fs.readFileSync('index.html','utf8');
html=html.replace('<link rel="stylesheet" href="enhancements.css">',()=>'<style>'+fs.readFileSync('enhancements.css','utf8')+'</style>');
for(const file of ['option-data.js','keychron-shortcuts.js','enhancements.js']) html=html.replace(`<script src="${file}"></script>`,()=>'<script>'+fs.readFileSync(file,'utf8')+'</script>');
// Retain the original review URL so an existing browser preview can be refreshed.
fs.writeFileSync(path.join(folder,'NX-Guide-v1.1.0-rc1-preview.html'),html);
fs.copyFileSync('CHANGELOG.md',path.join(folder,'CHANGELOG.md'));
console.log('Updated local preview: '+folder);
