'use strict';
// Demonstration only. Replace with verified public server export.
const dropData = [
 {name:'Worm',zone:'Moradon',drops:[{name:'Wooden Sword',type:'weapon'},{name:'Potion',type:'potion'}]},
 {name:'Harpy',zone:'Eslant',drops:[{name:'Iron Bow',type:'weapon'},{name:'Mirage Dagger',type:'weapon'}]},
 {name:'Dark Mare',zone:'Colony Zone',drops:[{name:'Raptor',type:'weapon'},{name:'Shard',type:'weapon'}]},
 {name:'Snake Queen',zone:'Karus Eslant',drops:[{name:'Amulet of Curse',type:'accessory'},{name:'Iron Necklace',type:'accessory'}]},
 {name:'Harpy Queen',zone:'El Morad Eslant',drops:[{name:'Iron Necklace',type:'accessory'},{name:'Iron Bow',type:'weapon'}]}
];
function initDropList(){
 const root=document.querySelector('#drop-list');
 root.innerHTML='<p class="drop-notice">Podgląd testowy — lokacje i dropy nie są jeszcze danymi Rising4Chaos.</p><div class="drop-columns"><section class="drop-panel"><h2>Monsters <small id="drop-count"></small></h2><label class="drop-label" for="drop-search">Szukaj potworów, lokacji i przedmiotów</label><input id="drop-search" type="search" placeholder="np. Raptor, Eslant, Harpy" autocomplete="off"><div class="drop-head"><span>ZONE</span><span>MONSTER</span></div><div id="drop-monsters"></div></section><section class="drop-panel"><h2>Drops</h2><p id="drop-selected"></p><div id="drop-items"></div></section></div>';
 const search=root.querySelector('#drop-search'), list=root.querySelector('#drop-monsters'), items=root.querySelector('#drop-items');let selected=null;
 const normalize=s=>s.toLocaleLowerCase().trim();
 function show(m){selected=m;root.querySelector('#drop-selected').textContent=m?m.name+' — '+m.zone:'Brak wyników';items.replaceChildren();for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.index===String(dropData.indexOf(m))));if(!m)return;
 for(const d of m.drops){const tile=document.createElement('button');tile.type='button';tile.className='drop-item';tile.setAttribute('aria-label',d.name);const icon=document.createElement('span');icon.className='drop-symbol';icon.setAttribute('aria-hidden','true');icon.textContent=({weapon:'⚔',accessory:'◇',potion:'✚',armor:'♜'})[d.type]||'?';if(d.icon&&/^assets\/[a-zA-Z0-9_./-]+\.(png|webp)$/.test(d.icon)&&!d.icon.includes('..')){const img=document.createElement('img');img.src=d.icon;img.alt='';icon.replaceChildren(img);}const tip=document.createElement('span');tip.className='drop-tip';const name=document.createElement('strong');name.textContent=d.name;tip.append(name);const stats=document.createElement('span');stats.textContent=d.stats?Object.entries(d.stats).map(([k,v])=>k+': '+v).join('\n'):'Statystyki do uzupełnienia';tip.append(stats);tile.append(icon,tip);tile.addEventListener('click',()=>{const was=tile.classList.contains('touch-open');items.querySelectorAll('.touch-open').forEach(t=>t.classList.remove('touch-open'));if(!was)tile.classList.add('touch-open');});tile.addEventListener('keydown',e=>{if(e.key==='Escape'){tile.classList.remove('touch-open');tile.blur();}});items.append(tile);}}
 function filter(){const q=normalize(search.value);const found=dropData.filter(m=>[m.name,m.zone,...m.drops.map(d=>d.name)].some(v=>normalize(v).includes(q)));list.replaceChildren();root.querySelector('#drop-count').textContent=found.length+' / '+dropData.length;for(const m of found){const b=document.createElement('button');b.type='button';b.className='drop-row';b.dataset.index=dropData.indexOf(m);for(const v of [m.zone,m.name]){const span=document.createElement('span');span.textContent=v;b.append(span);}b.addEventListener('click',()=>show(m));list.append(b);}show(found.includes(selected)?selected:found[0]||null);}
 search.addEventListener('input',filter);filter();
}
