(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = el => {
    const target = Number(el.dataset.count); if (!Number.isFinite(target)) return; const suffix = el.dataset.suffix || (el.textContent.trim().endsWith('+') ? '+' : '');
    const run = () => { const start = performance.now(), duration = reduce ? 0 : 900;
      const tick = now => { const p = duration ? Math.min(1,(now-start)/duration) : 1; el.textContent = Math.round(target*(1-Math.pow(1-p,3))).toLocaleString('en-CA') + suffix; if(p<1)requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) { const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){run();io.disconnect();}},{threshold:.5});io.observe(el); } else run();
  };
  $$('[data-count]').forEach(count);

  // Career timeline: one milestone opens at a time.
  $$('.timeline-stop button').forEach(button => button.addEventListener('click', () => {
    const detail = button.nextElementSibling, open = button.getAttribute('aria-expanded') === 'true';
    $$('.timeline-stop button').forEach(b => { b.setAttribute('aria-expanded','false'); if(b.nextElementSibling)b.nextElementSibling.hidden=true; });
    button.setAttribute('aria-expanded', String(!open)); if(detail)detail.hidden=open;
  }));

  // Accessible image lightbox for the archive and media galleries.
  const galleryFigures = $('.gallery-grid figure');
  if (galleryFigures.length) {
    const dialog = document.createElement('dialog'); dialog.className = 'archive-lightbox';
    const close = document.createElement('button'); close.type = 'button'; close.className = 'archive-lightbox-close'; close.textContent = 'Close'; close.setAttribute('aria-label','Close image');
    const preview = document.createElement('img'); preview.alt = '';
    const caption = document.createElement('p');
    dialog.append(close,preview,caption); document.body.append(dialog);
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    galleryFigures.forEach(figure=>{
      const image=$('img',figure); if(!image)return;
      const button=document.createElement('button');button.type='button';button.className='archive-image-button';button.setAttribute('aria-label','Enlarge image: '+(image.alt||'Photograph'));
      image.replaceWith(button);button.append(image);
      button.addEventListener('click',()=>{preview.src=image.currentSrc||image.src;preview.alt=image.alt;caption.textContent=$('figcaption',figure)?.textContent||image.alt;dialog.showModal();close.focus();});
    });
    dialog.addEventListener('close',()=>{preview.removeAttribute('src');});
  }

  // Searchable archive and notebook.
  const search = $('[data-search]');
  if(search){const cards=$$('[data-search-card]');search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();cards.forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(q));});}
  $$('.filter-row button[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{const key=btn.dataset.filter;$$('.filter-row button[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));$$('[data-category]').forEach(card=>card.hidden=key!=='all'&&card.dataset.category!==key);}));

  // Toronto map. Only public landmarks or broad neighbourhood reference points are used.
  const mapNode=$('#toronto-map');
  if(mapNode){
    const loadMap=()=>new Promise((resolve,reject)=>{if(window.L)return resolve();const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(css);const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=resolve;s.onerror=reject;document.head.append(s);});
    loadMap().then(()=>{
      const map=L.map(mapNode,{scrollWheelZoom:false}).setView([43.715,-79.39],10);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
      const points=[
        {name:'Mel Lastman Square',coords:[43.7682,-79.414],kind:'community',date:'Community event reference',body:'The existing portfolio documents a constituency-office booth at TU Jazz Fest in Mel Lastman Square. This pin marks the public event venue.'},
        {name:'Taylor-Massey',coords:[43.694,-79.292],kind:'research',date:'Fresh and Fair policy work',body:'A broad neighbourhood reference for the food-access proposal described in the portfolio. This is not an exact campaign or resident location.'},
        {name:'Toronto City Hall',coords:[43.6534,-79.3841],kind:'community',date:'Toronto-wide activities',body:'A city-centre reference point for Toronto-wide civic, youth and conference activity. It does not imply every listed activity took place here.'}
      ];
      const markers=[];
      points.forEach(p=>{const marker=L.circleMarker(p.coords,{radius:9,weight:2,color:p.kind==='research'?'#a16a32':p.kind==='community'?'#2c7a64':'#c8102e',fillOpacity:.9}).bindPopup('<strong>'+p.name+'</strong><br><small>'+p.date+'</small><p>'+p.body+'</p>').addTo(map);marker.kind=p.kind;markers.push(marker);});
      $$('[data-map-filter]').forEach(btn=>btn.addEventListener('click',()=>{const f=btn.dataset.mapFilter;$$('[data-map-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));markers.forEach(m=>{if(f==='all'||m.kind===f) m.addTo(map); else map.removeLayer(m);});}));
      setTimeout(()=>map.invalidateSize(),150);
    }).catch(()=>{mapNode.innerHTML='<p class="empty-state">The interactive map could not load. Check your connection or use the location notes below.</p>';});
  }

  // Local CSV explorer: files stay in the browser and are never uploaded.
  const file=$('#csv-file'), canvas=$('#csv-chart'), status=$('[data-csv-status]');
  if(file&&canvas){
    const ctx=canvas.getContext('2d');let rows=[],headers=[];
    const parse=text=>{const out=[];let row=[],cell='',quote=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(c==='"'&&quote&&n==='"'){cell+='"';i++;}else if(c==='"')quote=!quote;else if(c===','&&!quote){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quote){if(c==='\r'&&n==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))out.push(row);row=[];cell='';}else cell+=c;}row.push(cell);if(row.some(x=>x.trim()))out.push(row);return out;};
    const draw=()=>{const w=canvas.clientWidth||700,h=340,dpr=window.devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);if(!rows.length){ctx.fillStyle='#64748b';ctx.font='15px sans-serif';ctx.fillText('Upload a CSV to explore a dataset',24,44);return;}
      const xi=Number($('#x-column').value),yi=Number($('#y-column').value),data=rows.slice(0,40).map(r=>({label:r[xi]||'',value:(String(r[yi]||'').trim()===''?NaN:Number(String(r[yi]).replace(/[$,% ]/g,'')))})).filter(x=>Number.isFinite(x.value));if(!data.length){ctx.fillStyle='#64748b';ctx.font='15px sans-serif';ctx.fillText('Choose a numeric column for the value axis.',24,44);return;}
      const max=Math.max(1,...data.map(x=>x.value)),left=52,bottom=286,top=22,plotW=w-left-20,barW=Math.max(3,plotW/data.length*.64);ctx.strokeStyle='#cbd5e1';ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(w-14,bottom);ctx.stroke();ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#c8102e';
      data.forEach((d,i)=>{const x=left+(i+.5)*plotW/data.length,bh=(d.value/max)*(bottom-top);ctx.fillRect(x-barW/2,bottom-bh,barW,bh);if(data.length<=16){ctx.save();ctx.translate(x,bottom+12);ctx.rotate(-.45);ctx.fillStyle='#435368';ctx.font='10px sans-serif';ctx.fillText(d.label.slice(0,18),0,0);ctx.restore();}});
      ctx.fillStyle='#435368';ctx.font='11px sans-serif';ctx.fillText('Max: '+max.toLocaleString(),left,14);
    };
    const populate=()=>{['x-column','y-column'].forEach((id,i)=>{const sel=$('#'+id);sel.innerHTML='';headers.forEach((h,n)=>{const o=document.createElement('option');o.value=n;o.textContent=h||('Column '+(n+1));sel.append(o);});if(i===1){const numeric=headers.findIndex((_,n)=>rows.some(r=>String(r[n]||'').trim()!==''&&Number.isFinite(Number(String(r[n]).replace(/[$,% ]/g,'')))));if(numeric>=0)sel.value=numeric;}});draw();};
    file.addEventListener('change',async()=>{const f=file.files&&file.files[0];if(!f)return;try{const parsed=parse(await f.text());headers=parsed.shift()||[];rows=parsed;populate();status.textContent=rows.length+' rows loaded locally. Nothing was uploaded.';const table=$('#csv-preview');table.innerHTML='';const head=document.createElement('tr');headers.forEach(h=>{const th=document.createElement('th');th.textContent=h;head.append(th);});const thead=document.createElement('thead');thead.append(head);const tbody=document.createElement('tbody');rows.slice(0,8).forEach(r=>{const tr=document.createElement('tr');headers.forEach((_,i)=>{const td=document.createElement('td');td.textContent=r[i]||'';tr.append(td);});tbody.append(tr);});table.append(thead,tbody);}catch{status.textContent='Could not read this CSV. Check that it is comma-separated text.';}});
    $('#x-column').addEventListener('change',draw);$('#y-column').addEventListener('change',draw);addEventListener('resize',draw);draw();
  }
  const progress=$('.reading-line span');if(progress){const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%';};addEventListener('scroll',update,{passive:true});update();}
})();