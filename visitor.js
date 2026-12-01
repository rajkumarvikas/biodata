(function(){
  var $=function(i){return document.getElementById(i)};
  var gate=$('visitor'),zone=$('zone'),yes=$('yes'),no=$('no'),tease=$('tease');
  var steps=['vStep1','vStep2','vStep3','vStep4'];
  var dodges=0;
  var lines=['Oops, too slow!','Not that one!','Try the other button','Nice try!','Only Yes works here','Please say Yes'];

  function show(id){steps.forEach(function(s){$(s).hidden=(s!==id)})}
  function open(){document.body.classList.add('gate-open');gate.classList.add('open');show('vStep1');dodges=0;yes.style.setProperty('--ys',1);tease.textContent='';var f=gate.querySelector('.v-opt');if(f)f.focus()}
  function close(){gate.classList.remove('open');document.body.classList.remove('gate-open');try{sessionStorage.setItem('visitorSeen','1')}catch(e){}}

  gate.addEventListener('click',function(e){
    var b=e.target.closest('[data-who]');
    if(!b)return;
    if(b.dataset.who==='girl'){show('vStep2');placeNo(true);yes.focus()}
    else show('vStep4');
  });
  $('vEnter').onclick=close;
  $('vView').onclick=close;
  $('vChat').addEventListener('click',function(){setTimeout(close,300)});
  $('visitorBtn').onclick=open;
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&gate.classList.contains('open')&&$("vStep2").hidden)close()});

  yes.onclick=function(){
    $('vChat').href='https://www.instagram.com/vikasenglishvlog/';
    show('vStep3');
  };

  function rect(el){return el.getBoundingClientRect()}
  function placeNo(initial){
    var z=rect(zone),n=rect(no),y=rect(yes);
    if(initial){no.style.left=(z.width/2-n.width/2)+'px';no.style.top=(z.height-n.height-14)+'px';return}
    var cur=rect(no),best=null;
    for(var i=0;i<25;i++){
      var x=Math.random()*(z.width-n.width),t=Math.random()*(z.height-n.height);
      var far=Math.hypot(x-(cur.left-z.left),t-(cur.top-z.top))>90;
      var clear=(x+n.width<y.left-z.left-12)||(x>y.right-z.left+12)||(t>y.bottom-z.top+12)||(t+n.height<y.top-z.top-12);
      best={x:x,t:t};
      if(far&&clear)break;
    }
    no.style.left=best.x+'px';no.style.top=best.t+'px';
  }
  function dodge(e){
    if(e&&e.cancelable)e.preventDefault();
    dodges++;
    placeNo(false);
    tease.textContent=lines[dodges%lines.length];
    yes.style.setProperty('--ys',Math.min(1+dodges*0.06,1.5));
  }
  ['pointerenter','pointerdown','touchstart','mousedown','focus','click'].forEach(function(ev){no.addEventListener(ev,dodge,{passive:false})});
  no.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')dodge(e)});
  window.addEventListener('resize',function(){if(!$('vStep2').hidden)placeNo(true)});

  var seen=false;try{seen=sessionStorage.getItem('visitorSeen')==='1'}catch(e){}
  if(!seen)open();
})();

/* Fallback: if the stats counters are still 0 (script.js did not fill them), fill them in. */
(function(){
  function months(a,b){return (b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth())}
  function fill(){
    var now=new Date(),els=document.querySelectorAll('.stats b[data-count]');
    els.forEach(function(el){
      if(el.textContent.trim()!=='0')return;
      var k=el.getAttribute('data-count'),v;
      if(k==='age'){var d=new Date(2000,4,10);v=now.getFullYear()-d.getFullYear();if(now<new Date(now.getFullYear(),4,10))v--}
      else if(k==='exp'){var m=months(new Date(2023,8,1),new Date(2026,5,1))+months(new Date(2026,7,1),now);v=Math.floor(m/12)+'+'}
      else v=k;
      el.textContent=v;
    });
  }
  setTimeout(fill,1500);
})();

/* ---------- Contact: Instagram only ---------- */
(function(){
  var igUrl='https://www.instagram.com/vikasenglishvlog/';
  var box=document.getElementById('contacts');
  var fab=document.getElementById('fab'),cm=document.getElementById('copyMail');
  if(fab)fab.hidden=true;
  if(cm)cm.hidden=true;
  if(!box)return;
  function apply(){
    var ig=null,dirty=false;
    box.querySelectorAll('a').forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(/instagram\.com/i.test(h)&&!ig&&a.href===igUrl){ig=a}
      else{a.remove();dirty=true}
    });
    if(!ig){
      var a=document.createElement('a');a.className='btn c-ig';a.href=igUrl;a.target='_blank';a.rel='noopener';a.textContent='Instagram';
      box.appendChild(a);
    }
  }
  apply();
  new MutationObserver(apply).observe(box,{childList:true});
  setTimeout(function(){if(fab)fab.hidden=true;if(cm)cm.hidden=true},1200);
})();

/* ---------- Photo gallery: reads every image in images/gallery/ ---------- */
(function(){
  var DIR='images/gallery/',EXT=/\.(jpe?g|png|webp|gif|avif)$/i;
  var $=function(i){return document.getElementById(i)};
  var sec=$('gallery-section'),link=document.querySelector('.links a[href="#gallery-section"]');
  if(!sec)return;
  function fresh(id){var o=$(id);if(!o)return null;var c=o.cloneNode(true);o.parentNode.replaceChild(c,o);return c}
  var lb=fresh('lb'),grid=fresh('grid');
  if(!lb||!grid)return;
  grid.innerHTML='';
  var lbi=$('lbi'),list=[],cur=0,editMode=/[?&]edit\b/.test(location.search);
  if(link)link.style.display='none';

  function natural(a,b){return a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'})}
  function enc(p){var i=p.lastIndexOf('/')+1;return p.slice(0,i)+encodeURIComponent(p.slice(i))}

  function render(srcs){
    list=srcs.slice().sort(natural);
    grid.innerHTML='';
    list.forEach(function(s,i){
      var im=document.createElement('img');
      im.src=s.indexOf('blob:')===0?s:enc(s);
      im.loading='lazy';im.alt='Photo '+(i+1);im.tabIndex=0;
      im.addEventListener('click',function(){openLb(i)});
      im.addEventListener('keydown',function(e){if(e.key==='Enter')openLb(i)});
      grid.appendChild(im);
    });
    if(list.length||editMode){sec.hidden=false;if(link)link.style.display=''}
  }
  function openLb(i){cur=(i+list.length)%list.length;lbi.src=grid.children[cur].src;lb.classList.add('open')}
  function closeLb(){lb.classList.remove('open')}
  $('prev').onclick=function(e){e.stopPropagation();openLb(cur-1)};
  $('next').onclick=function(e){e.stopPropagation();openLb(cur+1)};
  $('close').onclick=function(e){e.stopPropagation();closeLb()};
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open'))return;
    if(e.key==='Escape')closeLb();
    if(e.key==='ArrowLeft')openLb(cur-1);
    if(e.key==='ArrowRight')openLb(cur+1);
  });
  var sx=null;
  lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(sx===null)return;var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)openLb(cur+(d<0?1:-1));sx=null});

  function fromJSON(){return fetch(DIR+'gallery.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){if(!a.length)throw 0;return a.map(function(n){return DIR+n})})}
  function fromListing(){return fetch(DIR,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
    var doc=new DOMParser().parseFromString(t,'text/html'),out=[];
    doc.querySelectorAll('a[href]').forEach(function(a){var h=decodeURIComponent((a.getAttribute('href')||'').split('?')[0]);if(EXT.test(h))out.push(DIR+h.split('/').pop())});
    if(!out.length)throw 0;return out})}
  function fromNumbers(){
    var exts=['jpg','jpeg','png','webp'],found=[],miss=0,n=1;
    function test(src){return new Promise(function(res){var im=new Image();im.onload=function(){res(true)};im.onerror=function(){res(false)};im.src=src})}
    function step(){
      if(miss>=4||n>100)return Promise.resolve(found);
      var k=n++;
      return exts.reduce(function(p,e){return p.then(function(ok){if(ok)return true;var s=DIR+k+'.'+e;return test(s).then(function(r){if(r)found.push(s);return r})})},Promise.resolve(false))
        .then(function(ok){miss=ok?0:miss+1;return step()});
    }
    return step();
  }
  fromJSON().catch(fromListing).catch(fromNumbers).then(function(a){render(a||[])}).catch(function(){render([])});

  /* Owner tool: open the site with ?edit to preview a whole folder from your computer */
  if(editMode){
    var head=sec.querySelector('h3'),wrap=document.createElement('div');
    wrap.className='sec-head';head.parentNode.insertBefore(wrap,head);wrap.appendChild(head);
    var inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='image/*';inp.setAttribute('webkitdirectory','');inp.hidden=true;
    var btn=document.createElement('button');btn.className='ghost';btn.type='button';btn.textContent='Choose photo folder';
    btn.onclick=function(){inp.click()};
    inp.onchange=function(){
      var files=Array.prototype.filter.call(inp.files,function(f){return /^image\//.test(f.type)});
      var map={};files.forEach(function(f){map[f.name]=URL.createObjectURL(f)});
      var names=Object.keys(map);
      list=names;
      render(names.map(function(n){return map[n]}));
    };
    wrap.appendChild(btn);wrap.appendChild(inp);
  }
})();
