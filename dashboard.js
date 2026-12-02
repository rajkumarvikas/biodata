(function(){
  var root=document.getElementById('education');
  if(!root)return;
  var $=function(i){return document.getElementById(i)};
  var pct=function(a,b){return Math.round(a/b*1000)/10};

  var LEVELS=[
    {tab:'10th',title:'Matriculation (10th)',inst:'Janta High School, Parsauni Chowk, Sitamarhi',board:'Bihar Board',year:2016,
     obt:312,full:500,result:'1st Division',
     rows:[['Hindi',55,100],['Sanskrit',39,100],['Mathematics',89,100],['Science',67,100],['Social Science',62,100]],
     note:'English: 36 / 100, listed separately from the aggregate.'},
    {tab:'12th',title:'Intermediate (12th) \u2013 Science',inst:'S.L.K. College, Sitamarhi',board:'Bihar Board',year:2018,
     obt:254,full:500,result:'2nd Division',
     rows:[['Language (R B Non-Hindi + Alt. English)',54,100,'Two papers: 27 + 27'],
           ['English',54,100,'Theory 21 \u00b7 Objective 33'],
           ['Physics',53,100,'Theory 13 \u00b7 Objective 15 \u00b7 Practical 25'],
           ['Chemistry',52,100,'Theory 13 \u00b7 Objective 14 \u00b7 Practical 25'],
           ['Mathematics',41,100,'Theory 18 \u00b7 Objective 23']]},
    {tab:'BCA',title:'Bachelor of Computer Applications (BCA)',inst:'S R K G College, Sitamarhi',board:'',year:2024,
     obt:2368,full:3200,result:'First Class',
     rows:[['Semester 1',492,600],['Semester 2',431,600],['Semester 3',419,600],['Semester 4',389,600],['Semester 5',450,600],
           ['Semester 6',187,200,'Project 95/100 \u00b7 Seminar 47/50 \u00b7 Viva-Voce 45/50']],
     note:'Result published on 26 July 2024.'}
  ];
  var SEM=LEVELS[2].rows;

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  /* ring cards */
  $('eduKpis').innerHTML=LEVELS.map(function(l){
    var p=pct(l.obt,l.full);
    return '<div class="kpi"><div class="ring" style="--p:'+p+'"><b>'+p+'%</b></div>'+
      '<h4>'+esc(l.tab==='BCA'?'BCA':l.tab)+' \u00b7 '+l.year+'</h4>'+
      '<small>'+l.obt+' / '+l.full+'</small><span class="badge">'+esc(l.result)+'</span></div>';
  }).join('');

  /* tabs + detail */
  var tabs=$('eduTabs'),detail=$('eduDetail');
  tabs.innerHTML=LEVELS.map(function(l,i){return '<button type="button" role="tab" data-i="'+i+'">'+esc(l.tab)+'</button>'}).join('');

  function show(i){
    var l=LEVELS[i];
    [].forEach.call(tabs.children,function(b,k){b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i)});
    var chips='<span class="chip">Year <b>'+l.year+'</b></span>'+
      (l.board?'<span class="chip">Board <b>'+esc(l.board)+'</b></span>':'')+
      '<span class="chip">Aggregate <b>'+l.obt+' / '+l.full+'</b></span>'+
      '<span class="chip">Percentage <b>'+pct(l.obt,l.full)+'%</b></span>'+
      '<span class="chip">Result <b>'+esc(l.result)+'</b></span>';
    var rows=l.rows.map(function(r){
      return '<div class="brow"><div>'+esc(r[0])+(r[3]?'<em>'+esc(r[3])+'</em>':'')+'</div>'+
        '<div class="track"><div class="fill" data-w="'+pct(r[1],r[2])+'"></div></div>'+
        '<div class="val">'+r[1]+' / '+r[2]+' \u00b7 '+pct(r[1],r[2])+'%</div></div>';
    }).join('');
    detail.innerHTML='<h4 class="edu-h">'+esc(l.title)+'</h4><p class="edu-s">'+esc(l.inst)+'</p><div class="chips">'+chips+'</div>'+rows+
      (l.note?'<p class="note">'+esc(l.note)+'</p>':'');
    setTimeout(function(){[].forEach.call(detail.querySelectorAll('.fill'),function(f){f.style.width=f.getAttribute('data-w')+'%'})},30);
  }
  tabs.addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(b)show(+b.getAttribute('data-i'))});
  show(2);

  /* semester columns */
  $('semCols').innerHTML=SEM.map(function(r,i){
    return '<div class="col"><span>'+pct(r[1],r[2])+'%</span><i data-h="'+(pct(r[1],r[2])*1.5)+'"></i></div>';
  }).join('');
  $('semLbl').innerHTML=SEM.map(function(r,i){return '<div>Sem '+(i+1)+'</div>'}).join('');
  setTimeout(function(){[].forEach.call($('semCols').querySelectorAll('i'),function(el){el.style.height=el.getAttribute('data-h')+'px'})},60);
})();
