/* Progressive command explorer; no dependencies or network requests. */
function escapeText(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function keychronMappings(item) {
  const keys = KEYCHRON_REFERENCE.groups[item[5]] || [];
  return keys.map(key => KEYCHRON_REFERENCE.rows.find(row => row.layer + row.key === key));
}
function keychronSearchText(item) {
  return keychronMappings(item).map(row => `${row.name} ${row.layer} ${row.key} ${row.layer} \u00b7 ${row.key} ${row.shortcut}`).join(' ');
}
function keychronBadges(item) {
  const rows=keychronMappings(item);
  if(!rows.length) return '<span class="keychron-unlisted">Keychron: no mapping in reference table</span>';
  return rows.map(row=>`<details class="keychron-badge"><summary aria-label="${escapeText(row.name)}: Keychron layer ${row.layer}, key ${row.key}. Show NX shortcut.">${escapeText(row.name)}: <kbd>${row.layer}</kbd> &middot; <kbd>${row.key}</kbd></summary><div class="keychron-output">NX shortcut: <kbd>${escapeText(row.shortcut)}</kbd></div></details>`).join('');
}
function optionPanel(item) {
  const index = ITEMS.indexOf(item);
  const notes = OPTION_NOTES[item[5]];
  return `<details class="command-options" id="options-${index}"><summary>Explore ${notes.length} methods &amp; decisions</summary>
    <div class="option-content"><p class="version-note">Workflow concepts for NX 2000 / NX 2306. Dialog labels and availability vary with release, role and license. This is a practical method map, not an exhaustive dialog inventory.</p>
    <label for="method-${index}">Method or decision</label><select id="method-${index}" onchange="showMethod(${index}, this.value)">${notes.map((n,i)=>`<option value="${i}">${escapeText(n.split('|')[0])}</option>`).join('')}</select>
    <div id="method-body-${index}" class="method-body">${methodBody(item,0)}</div>
    <p><a href="#command-${index}">Link to this command</a></p></div></details>`;
}
function methodBody(item, selection) {
  const [label, description] = OPTION_NOTES[item[5]][selection].split('|');
  const pattern = item[5] === 'pattern_mirror';
  return `<h4>${escapeText(label)}</h4><p>${escapeText(description)}</p>${pattern ? patternDiagram(label) : ''}
    ${pattern && label === 'Linear' ? '<p class="example">Example: six bosses at 20 mm pitch span 100 mm between first and last centers: (6 - 1) × 20.</p>' : ''}
    ${pattern && label === 'Circular' ? '<p class="example">Example: six equally spaced instances around a full circle have a 60° increment. Check whether the dialog asks for total span or increment.</p>' : ''}`;
}
function showMethod(index, selection) { document.getElementById(`method-body-${index}`).innerHTML = methodBody(ITEMS[index], Number(selection)); }

// Orthographic isometric projection with explicit 3D coordinates.
function isoPoint(x,y,z) { return [150+(x-y)*0.82,110+(x+y)*0.36-z]; }
function poly3(points, fill, opacity=1) { return `<polygon points="${points.map(v=>isoPoint(...v).join(',')).join(' ')}" fill="${fill}" fill-opacity="${opacity}" stroke="var(--diag-primary)" stroke-width="1.2"/>`; }
function block3(x,y,z,w,d,h,color='var(--diag-primary)') {
  return poly3([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],color,.22)+poly3([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],color,.38)+poly3([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],color,.6);
}
function svg3(body,title) { return `<svg role="img" aria-label="${escapeText(title)}" viewBox="0 0 300 200" width="300" height="200" xmlns="http://www.w3.org/2000/svg"><title>${escapeText(title)}</title>${body}</svg>`; }
function patternDiagram(layout) {
  let points=[];
  if (layout==='Circular' || layout==='Polygon') points=Array.from({length:6},(_,i)=>[45+38*Math.cos(i*Math.PI/3),45+38*Math.sin(i*Math.PI/3)]);
  else if(layout==='Spiral') points=Array.from({length:9},(_,i)=>[45+(10+i*4)*Math.cos(i*.8),45+(10+i*4)*Math.sin(i*.8)]);
  else if(layout==='Along') points=Array.from({length:6},(_,i)=>[i*17,35+24*Math.sin(i*.65)]);
  else if(layout==='Mirror') points=[[15,40],[75,40]];
  else if(layout==='General') points=[[8,12],[32,64],[74,20],[86,72]];
  else points=Array.from({length:6},(_,i)=>[(i%3)*32,Math.floor(i/3)*42]);
  const body=block3(-10,-10,-8,115,105,8,'var(--diag-secondary)')+points.map(([x,y],i)=>block3(x,y,0,10,10,17,i===0?'var(--diag-accent)':'var(--diag-primary)')).join('');
  return `<figure class="iso-figure">${svg3(body,`${layout} pattern concept: orange seed, teal instances`)}<figcaption>${escapeText(layout)} concept · orange seed / teal instances</figcaption></figure>`;
}
function solidDiagram(type) {
  let body=block3(-45,-10,0,90,65,22,'var(--diag-secondary)');
  if(type==='extrude_revolve' || type==='rib_groove') body+=block3(-15,10,22,30,25,55);
  else if(type==='datums') body+=poly3([[0,-40,0],[0,65,0],[0,65,85],[0,-40,85]],'var(--diag-accent)',.18);
  else if(type==='booleans' || type==='trim_split') body+=block3(5,5,10,45,35,50);
  else return null;
  return svg3(body,'Isometric construction concept for '+type.replaceAll('_',' '));
}
function surfaceDiagram(type) {
  const supported=['studio_surface','through_curves','curve_mesh','nsided_surface','fill_surface','bounded_plane','fit_surface','xform_surface','global_shaping','refit_face','match_edge','trim_sheet','sew_patch','midsurface','styled_sweep','swept','law_extension','ribbon_builder','curve_on_surface','isoparametric','project_curve'];
  if(!supported.includes(type)) return null;
  const flat=type==='bounded_plane';
  const pt=(u,v)=>[-55+110*u,-35+70*v,flat?20:20+30*Math.sin(u*Math.PI)*Math.cos(v*Math.PI*.8)];
  let body='';
  for(let j=0;j<8;j++) for(let i=0;i<10;i++) body+=poly3([pt(i/10,j/8),pt((i+1)/10,j/8),pt((i+1)/10,(j+1)/8),pt(i/10,(j+1)/8)],'var(--diag-primary)',.12);
  const line=points=>`<polyline points="${points.map(v=>isoPoint(...v).join(',')).join(' ')}" fill="none" stroke="var(--diag-accent)" stroke-width="2.5"/>`;
  if(['through_curves','studio_surface','fit_surface'].includes(type)) for(const u of [0,.5,1]) body+=line(Array.from({length:21},(_,i)=>pt(u,i/20)));
  else if(type==='curve_mesh') { for(const u of [0,.5,1]) body+=line(Array.from({length:21},(_,i)=>pt(u,i/20))); for(const v of [0,.5,1]) body+=line(Array.from({length:21},(_,i)=>pt(i/20,v))); }
  else body+=line(Array.from({length:31},(_,i)=>pt(i/30,.5+.2*Math.sin(i/30*Math.PI*2))));
  return svg3(body,'3D sheet concept: highlighted defining curves on a surface');
}
function helixDiagram() {
  let points=Array.from({length:181},(_,i)=>{const t=i/180*Math.PI*6;return isoPoint(27*Math.cos(t),27*Math.sin(t),i/180*95);});
  return svg3(`<polyline points="${points.map(v=>v.join(',')).join(' ')}" fill="none" stroke="var(--diag-primary)" stroke-width="3"/>`,'Three-turn helical curve in isometric projection');
}

const baseDiagram = getDiagramSvg;
getDiagramSvg = function(type) {
  if(type==='pattern_mirror') return patternDiagram('Linear');
  if(type==='helix') return helixDiagram();
  return solidDiagram(type) || surfaceDiagram(type) || baseDiagram(type);
};
const baseRender = renderCards;
renderCards = function() {
  baseRender();
  const cards = document.querySelectorAll('.cmd-card');
  cards.forEach(card=>{
    // The command ID is displayed verbatim by the base renderer.
    const id=card.querySelector('.ug-tag').textContent;
    const name=card.querySelector('h3').textContent;
    const item=ITEMS.find(x=>x[3]===id && x[2]===name);
    if(!item) return;
    card.id=`command-${ITEMS.indexOf(item)}`;
    const meta=card.querySelector('.card-meta');
    meta.insertAdjacentHTML('beforeend',`<div class="keychron-badges" aria-label="Keychron reference shortcuts">${keychronBadges(item)}</div>`);
    card.insertAdjacentHTML('beforeend',optionPanel(item));
  });
  const status=document.getElementById('resultStatus');
  status.textContent=document.getElementById('totalBadge').textContent;
};
document.getElementById('searchInput').setAttribute('aria-label','Search command names, descriptions and methods');
document.getElementById('subcatFilter').setAttribute('aria-label','Filter by subcategory');
document.getElementById('themeToggle').setAttribute('aria-label','Toggle light or dark theme');
document.querySelector('.release-bar').insertAdjacentHTML('beforeend','<p class="keychron-help">Keychron: F4 &middot; X means select layer F4, then press X. Open a badge for the NX shortcut. <a href="https://github.com/Selvanin/keychron-nx-keymap/blob/main/index.html" target="_blank" rel="noopener noreferrer">Reference mappings</a>; NX bindings must match.</p>');
renderCards();
function openCommandHash() {
  const match=location.hash.match(/^#command-(\d+)$/);
  if(!match || !ITEMS[Number(match[1])]) return;
  document.getElementById('searchInput').value='';
  document.getElementById('subcatFilter').value='ALL';
  setGemFilter('ALL'); setGroup('ALL');
  const index=Number(match[1]);
  document.getElementById(`options-${index}`).open=true;
  document.getElementById(`command-${index}`).scrollIntoView();
}
addEventListener('hashchange',openCommandHash);
openCommandHash();
// Print all method notes, then restore the reader's collapsed state.
let printOpen=[];
let printShortcutsOpen=[];
addEventListener('beforeprint',()=>{
  printShortcutsOpen=Array.from(document.querySelectorAll('.keychron-badge')).map(d=>d.open);
  document.querySelectorAll('.keychron-badge').forEach(d=>d.open=true);
  printOpen=Array.from(document.querySelectorAll('.command-options')).map(d=>d.open);
  document.querySelectorAll('.command-options').forEach(d=>{
    d.open=true;
    const index=Number(d.id.replace('options-',''));
    const list=document.createElement('ul'); list.className='print-methods';
    list.innerHTML=OPTION_NOTES[ITEMS[index][5]].map(n=>{const [a,b]=n.split('|');return `<li><strong>${escapeText(a)}:</strong> ${escapeText(b)}</li>`;}).join('');
    d.appendChild(list);
  });
});
addEventListener('afterprint',()=>{
  document.querySelectorAll('.keychron-badge').forEach((d,i)=>d.open=printShortcutsOpen[i]);
  document.querySelectorAll('.command-options').forEach((d,i)=>{d.open=printOpen[i];d.querySelector('.print-methods')?.remove();});
});
