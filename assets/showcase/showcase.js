/* Read-only Showcase atlas. Coordinates come from _data/travel_places.yml. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const host = $('sc-map');
  const data = JSON.parse($('sc-places').textContent);
  const search = $('sc-search'), status = $('sc-status'), type = $('sc-type'), list = $('sc-list');
  const switches = document.querySelectorAll('#travel [data-region]');
  const bounds = L.latLngBounds([[0,0],[650,1000]]);
  const map = L.map(host, {
    crs:L.CRS.Simple, maxZoom:6, minZoom:-3, zoomSnap:0.05, zoomDelta:0.75,
    scrollWheelZoom:false, attributionControl:false, zoomAnimation:false, fadeAnimation:false,
    maxBounds:bounds.pad(.6), maxBoundsViscosity:1
  });
  const credits = L.control.attribution({prefix:false}).addTo(map);
  const markers = L.layerGroup().addTo(map);
  let region, layer, rows, visible, active, source;
  // Albers USA parameters of the original Fieldnotes atlas, including AK and HI insets.
  function albers(lat, lon) {
    let k=1209.4110004787299, tx=535.1539985875389, ty=314.05968431529305;
    let rot=96, center=[-.6,38.7], parallels=[29.5,45.5];
    if (lat>50 && lon < -125) {
      rot=154; center=[-2,58.5]; parallels=[55,65]; tx-=.307*k; ty+=.201*k; k*=.35;
    } else if (lat<25 && lon < -145) {
      rot=157; center=[-3,19.9]; parallels=[8,18]; tx-=.205*k; ty+=.212*k;
    }
    const rad=Math.PI/180, a=Math.sin(parallels[0]*rad);
    const n=(a+Math.sin(parallels[1]*rad))/2, c=1+a*(2*n-a);
    function raw(x,y) {
      const r=Math.sqrt(c-2*n*Math.sin(y*rad))/n;
      return [r*Math.sin(n*x*rad),-r*Math.cos(n*x*rad)];
    }
    const p=raw(lon+rot,lat), o=raw(...center);
    return [tx+k*(p[0]-o[0]),ty-k*(p[1]-o[1])];
  }
  function locate(lat,lon) {
    const [x,y]=region==='us'?albers(lat,lon):[500+(lon-104.5)*15.4,325+(35.8-lat)*17.4];
    return L.latLng(650-y,x);
  }
  function reset() {
    map.closePopup();
    map.invalidateSize({pan:false});
    map.setMinZoom(-3);
    map.fitBounds(bounds,{padding:[4,5],animate:false});
    map.setMinZoom(map.getZoom());
  }
  function highlight(p) {
    active=p;
    list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===p?.button)));
    markers.eachLayer(m=>m.getElement()?.classList.toggle('chosen',m.place===p));
  }
  function select(p,fromList) {
    map.closePopup();
    if (fromList) {
      if (matchMedia('(max-width:767px)').matches) host.scrollIntoView({block:'center',behavior:'instant'});
      map.setView(p.pos,Math.max(map.getMinZoom()+3, map.getZoom()),{animate:false});
    } else {
      list.scrollTop=p.button.offsetTop-list.clientHeight/2+p.button.offsetHeight/2;
    }
    const name=document.createElement('strong'), desc=document.createElement('small');
    name.textContent=p.name;
    desc.textContent=(p.state==='visited'?'Visited':'Wishlist')+' · '+(p.kind==='city'?'City':'Parks & nature');
    const info=document.createElement('div');
    info.append(name,desc);
    L.popup({offset:[0,-6],autoPanPadding:[20,25]}).setLatLng(p.pos).setContent(info).openOn(map);
    highlight(p);
  }
  function drawPins() {
    markers.clearLayers();
    if(!visible) return;
    const groups=[];
    visible.forEach(p=>{
      const pt=map.latLngToLayerPoint(p.pos);
      let group=groups.find(g=>g.center.distanceTo(pt)<(host.clientWidth<550?30:26));
      if (!group) { group={center:pt,points:[]};groups.push(group); }
      group.points.push(p);
    });
    groups.forEach(({points})=>{
      const p=points[0], count=points.length, multi=count>1;
      const mix=points.some(q=>q.state!==p.state);
      const cls=['sc-pin',multi?'multi':p.kind,mix?'mixed':p.state==='wishlist'?'wish':'',!multi && p===active?'chosen':''].join(' ');
      const title=multi?count+' nearby places':p.name;
      const center=p.pos;
      const marker=L.marker(center,{title,icon:L.divIcon({
        className:cls,html:'<span aria-hidden="true">'+(multi?count:'')+'</span>',iconSize:multi?[28,28]:[22,22]
      })}).addTo(markers);
      marker.place=multi?null:p;
      marker.getElement().setAttribute('aria-label',title);
      marker.on('click',()=>{
        if(!multi) return select(p,false);
        map.closePopup();
        if(map.getZoom()<map.getMaxZoom()){
          map.setView(center, Math.min(map.getMaxZoom(),map.getZoom()+1.65),{animate:false});
        } else {
          const menu=document.createElement('div');
          points.forEach(q=>{
            const b=document.createElement('button');b.textContent=q.name;
            b.onclick=()=>select(q,false);menu.appendChild(b);
          });
          L.popup().setLatLng(center).setContent(menu).openOn(map);
        }
      });
    });
  }
  function filter() {
    map.closePopup();
    const term=search.value.trim().toLowerCase();
    visible=rows.filter(p=>(status.value==='all'||p.state===status.value) &&
      (type.value==='all'||p.kind===type.value) && p.name.toLowerCase().includes(term));
    list.replaceChildren();
    for(const p of visible) {
      const li=document.createElement('li'), b=document.createElement('button'), dot=document.createElement('i');
      dot.className=p.state==='wishlist'?'wish':'';
      b.setAttribute('aria-label',p.name+', '+p.state);
      b.setAttribute('aria-pressed','false');
      b.append(dot,document.createTextNode(p.name));b.onclick=()=>select(p,true);
      li.appendChild(b);list.appendChild(li);p.button=b;
    }
    list.scrollTop=0;
    if(!visible.length) {
      const empty=document.createElement('li');empty.className='sc-empty';
      empty.textContent='No matching places.';list.appendChild(empty);
    }
    drawPins();
  }
  function change(key) {
    if(key===region) return;
    region=key;
    switches.forEach(s=>s.setAttribute('aria-pressed',String(s.dataset.region===key)));
    rows=data[key].map(([name,state,kind,lat,lon])=>({name,state,kind,pos:locate(lat,lon)}))
      .sort((a,b)=>a.name.localeCompare(b.name,'en'));
    if(layer) {map.removeLayer(layer);credits.removeAttribution(source);}
    source=key==='us'?'U.S. Census Bureau · <a href="https://github.com/topojson/us-atlas">us-atlas</a>':'<a href="https://www.naturalearthdata.com/">Natural Earth</a>';
    credits.addAttribution(source);
    layer=L.imageOverlay(host.dataset.url+key+'.svg',bounds,{alt:'',interactive:false}).addTo(map);
    search.value='';type.value=status.value='all';
    type.hidden=!rows.some(p=>p.kind==='park');
    const visited=rows.filter(p=>p.state==='visited').length;
    document.querySelector('.sc-stats').innerHTML='<span><b>'+visited+'</b> visited</span><span><b>'+(rows.length-visited)+'</b> wishlist</span>';
    host.setAttribute('aria-label', (key==='us'?'United States':'China')+' travel map');
    reset();filter();
  }
  switches.forEach(s=>s.addEventListener('click',()=>change(s.dataset.region)));
  search.addEventListener('input',()=>{filter();reset()});
  [type,status].forEach(el=>el.addEventListener('change',()=>{filter();reset()}));
  $('sc-reset').onclick=reset;
  map.on('zoomend',drawPins).on('popupclose',()=>highlight(null));
  change('us');
  if ('ResizeObserver' in window) new ResizeObserver(reset).observe(host);
  else window.addEventListener('resize',reset);
})();
