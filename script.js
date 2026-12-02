(function(){
  var $=function(i){return document.getElementById(i)};
  var reduce=false; /* animations play on every device, including phones with 'reduce motion' on */

  /* toast */
  var tt;
  function toast(msg){var t=$('toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2200)}

  /* scroll progress */
  var bar=$('progress');
  function prog(){if(!bar)return;var h=document.documentElement.scrollHeight-innerHeight;bar.style.width=(h>0?scrollY/h*100:0)+'%'}
  addEventListener('scroll',prog,{passive:true});prog();

  /* theme */
  var root=document.documentElement;
  try{var saved=localStorage.getItem('theme');if(saved)root.setAttribute('data-theme',saved)}catch(e){}
  if($('theme'))$('theme').onclick=function(){
    var cur=root.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    var next=cur==='dark'?'light':'dark';
    root.setAttribute('data-theme',next);
    try{localStorage.setItem('theme',next)}catch(e){}
  };

  /* share */
  if($('share'))$('share').onclick=function(){
    var data={title:document.title,url:location.href.split('?')[0]};
    if(navigator.share){navigator.share(data).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(data.url).then(function(){toast('Link copied')},function(){toast('Copy the address bar link')})}
    else toast('Copy the address bar link');
  };

  /* print */
  if($('print'))$('print').onclick=function(){window.print()};

  /* typed line */
  var typed=$('typed');
  if(typed){
    var words=['Data Engineer','Python automation','Coding, movies and cricket'],w=0,c=0,del=false;
    if(reduce){typed.textContent=words[0]}
    else(function tick(){
      var s=words[w];
      typed.textContent=s.slice(0,c);
      if(!del&&c===s.length){del=true;return setTimeout(tick,1400)}
      if(del&&c===0){del=false;w=(w+1)%words.length}
      c+=del?-1:1;
      setTimeout(tick,del?35:70);
    })();
  }

  /* job durations (inclusive months, like LinkedIn) */
  function ym(s){var p=s.split('-');return +p[0]*12+(+p[1]-1)}
  var now=new Date(),nowM=now.getFullYear()*12+now.getMonth(),totalMonths=0;
  function fmt(m){var y=Math.floor(m/12),r=m%12,o=[];if(y)o.push(y+(y>1?' yrs':' yr'));if(r)o.push(r+(r>1?' mos':' mo'));return o.join(' ')||'1 mo'}
  document.querySelectorAll('.job').forEach(function(j){
    var s=j.dataset.start,e=j.dataset.end;
    if(!s)return;
    var m=(e?ym(e):nowM)-ym(s)+1;if(m<1)m=1;
    totalMonths+=m;
    var d=j.querySelector('.dur');if(d)d.textContent=fmt(m);
  });

  /* accordion */
  var jobs=document.querySelectorAll('.job');
  jobs.forEach(function(j){
    var b=j.querySelector('.job-head');
    if(!b)return;
    b.addEventListener('click',function(){
      var o=j.classList.toggle('open');b.setAttribute('aria-expanded',o);sync();
    });
  });
  var all=$('toggleAll');
  function sync(){if(!all)return;var every=[].every.call(jobs,function(j){return j.classList.contains('open')});all.textContent=every?'Collapse all':'Expand all'}
  if(all)all.onclick=function(){
    var every=[].every.call(jobs,function(j){return j.classList.contains('open')});
    jobs.forEach(function(j){j.classList.toggle('open',!every);var b=j.querySelector('.job-head');if(b)b.setAttribute('aria-expanded',!every)});
    sync();
  };
  sync();

  /* skills */
  var info=$('skillInfo');
  document.querySelectorAll('.skills button').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.skills button.on').forEach(function(x){x.classList.remove('on')});
      b.classList.add('on');
      if(info)info.textContent=b.dataset.info||'';
    });
  });

  /* stat counters */
  var age=now.getFullYear()-2000-(now<new Date(now.getFullYear(),4,10)?1:0);
  var expYears=Math.floor(totalMonths/12);
  function count(el){
    var k=el.getAttribute('data-count'),target,suffix='';
    if(k==='age')target=age;else if(k==='exp'){target=expYears;suffix='+'}else target=+k;
    if(reduce||!target){el.textContent=target+suffix;return}
    var t0=null;
    function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1200,1);el.textContent=Math.round(target*p)+(p===1?suffix:'');if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  }
  var counters=document.querySelectorAll('[data-count]');
  if('IntersectionObserver' in window){
    var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.4});
    counters.forEach(function(c){co.observe(c)});
  }else counters.forEach(count);

  /* reveal on scroll */
  var rev=document.querySelectorAll('.hero,.stats,section');
  if('IntersectionObserver' in window&&!reduce){
    var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}})},{threshold:.08});
    rev.forEach(function(r){r.classList.add('reveal');ro.observe(r)});
  }

  /* pages (hash routing: #home, #details, #education, #experience, #family, #gallery) */
  var NAMES={home:'Home',details:'Details',education:'Education',experience:'Experience',family:'Family',gallery:'Gallery'};
  var BASE='Vikas Kumar \u2013 Marriage Biodata';
  var links=document.querySelectorAll('.links a');
  var pageEls=document.querySelectorAll('[data-page]');
  var pgPrev=$('pgPrev'),pgNext=$('pgNext'),curPage='home';
  function order(){
    var o=[];
    [].forEach.call(links,function(a){if(a.style.display!=='none')o.push(a.getAttribute('href').slice(1))});
    return o.length?o:Object.keys(NAMES);
  }
  function pager(){
    var o=order(),i=o.indexOf(curPage),p=o[i-1],n=o[i+1];
    if(pgPrev){pgPrev.style.visibility=p?'visible':'hidden';pgPrev.dataset.to=p||'';pgPrev.textContent=p?'\u2190 '+NAMES[p]:''}
    if(pgNext){pgNext.style.visibility=n?'visible':'hidden';pgNext.dataset.to=n||'';pgNext.textContent=n?NAMES[n]+' \u2192':''}
  }
  function go(h){
    var p=(h||'').replace(/^#/,'').replace('-section','');
    if(!NAMES[p])p='home';
    curPage=p;
    pageEls.forEach(function(el){el.classList.toggle('pg-off',el.getAttribute('data-page')!==p)});
    links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+p)});
    document.title=(p==='home'?'':NAMES[p]+' \u2013 ')+BASE;
    pager();
    window.scrollTo(0,0);
  }
  [pgPrev,pgNext].forEach(function(b){if(b)b.onclick=function(){if(b.dataset.to)location.hash='#'+b.dataset.to}});
  addEventListener('hashchange',function(){go(location.hash)});
  var lk=document.querySelector('.links');
  if(lk&&window.MutationObserver)new MutationObserver(pager).observe(lk,{attributes:true,subtree:true,attributeFilter:['style']});
  go(location.hash);

  /* photo tilt */
  var main=$('main');
  if(main&&!reduce&&matchMedia('(hover:hover)').matches){
    main.addEventListener('mousemove',function(e){
      var r=main.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      main.style.transform='rotateY('+(x*12)+'deg) rotateX('+(-y*12)+'deg)';
    });
    main.addEventListener('mouseleave',function(){main.style.transform=''});
  }
})();


/* Parents' photos: looks in images/ (and next to index.html) for father / mother,
   also Father, Dad, Mom ... in .jpg .jpeg .png .webp (any capitals). Shows a letter if none found. */
(function(){
  var NAMES={father:['father','Father','dad','Dad'],mother:['mother','Mother','mom','Mom']};
  var EXTS=['jpg','jpeg','png','webp','JPG','JPEG','PNG'];
  document.querySelectorAll('.pimg[data-photo]').forEach(function(box){
    var base=box.getAttribute('data-photo'),dir=base.slice(0,base.lastIndexOf('/')+1),key=base.slice(base.lastIndexOf('/')+1);
    var names=NAMES[key]||[key],dirs=[dir,''],done=false,pending=0;
    box.textContent=box.getAttribute('data-initial')||'';
    dirs.forEach(function(d){names.forEach(function(n){EXTS.forEach(function(e){
      pending++;
      var im=new Image();
      im.onload=function(){
        if(done)return;done=true;
        box.textContent='';im.alt=box.nextElementSibling?box.nextElementSibling.textContent:'';box.appendChild(im);
      };
      im.onerror=function(){pending--;if(!pending&&!done&&window.console)console.warn('No photo found for '+key+'. Put it in the images folder as '+key+'.jpg')};
      im.src=d+n+'.'+e;
    })})});
  });
})();
