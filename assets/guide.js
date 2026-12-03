/* Guided story for sales plays.
   Mu, the TestMu guide, walks a rep through a play one beat at a time: it explains,
   shows one thing at a time on the stage, asks questions and reacts to the answers.
   Content comes from the play's existing data (window.BDR_DATA), so every play can use it.
   Needs assets/bdr.js loaded first (for logos, icons and sample cards). */
(function(){
'use strict';
var K=window.BDRStage&&window.BDRStage.kit;if(!K)return;
var ic=K.ic,esc=K.esc,ph=K.ph,logo=K.logo,pg=K.pg,mark=K.mark,mock=K.mock,vis=K.vis;
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* ---------- Mu, the guide ---------- */
function mu(cls){
  return '<svg class="m-mu '+(cls||'')+'" viewBox="0 0 88 88" aria-hidden="true">'+
   '<defs><linearGradient id="muG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6F8CFF"/><stop offset=".55" stop-color="#3E6BF0"/><stop offset="1" stop-color="#22C3B5"/></linearGradient></defs>'+
   '<ellipse class="mu-sh" cx="44" cy="83" rx="20" ry="3"/>'+
   '<g class="mu-b">'+
    '<path class="mu-ant" d="M44 17V8"/><circle class="mu-tip" cx="44" cy="7" r="4"/>'+
    '<rect class="mu-arm l" x="4" y="42" width="11" height="17" rx="5.5"/><rect class="mu-arm r" x="73" y="42" width="11" height="17" rx="5.5"/>'+
    '<rect x="11" y="16" width="66" height="60" rx="22" fill="url(#muG)"/>'+
    '<rect x="19" y="26" width="50" height="34" rx="14" fill="#fff"/>'+
    '<g class="mu-eyes"><ellipse cx="34" cy="40" rx="4" ry="5.2"/><ellipse cx="54" cy="40" rx="4" ry="5.2"/></g>'+
    '<g class="mu-joy"><path d="M29 41q5-6 10 0M49 41q5-6 10 0"/></g>'+
    '<circle class="mu-ck" cx="27" cy="49" r="3.4"/><circle class="mu-ck" cx="61" cy="49" r="3.4"/>'+
    '<path class="mu-m smile" d="M38 49q6 6 12 0"/><ellipse class="mu-m o" cx="44" cy="51" rx="3.4" ry="3.8"/><path class="mu-m flat" d="M39 51q5-3 10 0"/>'+
   '</g></svg>';
}

/* ---------- small builders ---------- */
function pan(h,p){return h.replace(' data-k=',' data-pan="'+p+'" data-k=')}
function more(h){return '<div class="m-more"><div>'+h+'</div></div>'}
function tog(){return '<span class="m-chev" aria-hidden="true">'+ic('arrow')+'</span>'}
function k(key,html,cls,tag){return '<'+(tag||'div')+' class="m-k '+(cls||'')+'" data-k="'+key+'">'+html+'</'+(tag||'div')+'>'}
function lower(s){return s?s.charAt(0).toLowerCase()+s.slice(1):''}
function list(a){a=a.slice();if(a.length<2)return a.join('');var l=a.pop();return a.join(', ')+' and '+l}
function strip(s){return String(s).replace(/^"|"$/g,'').replace(/\.$/,'')}
function months(a){if(!a||!a.length)return '';var s=Math.min.apply(null,a),e=Math.max.apply(null,a);return s===e?MON[s-1]:MON[s-1]+' to '+MON[e-1]}
function copyBtn(id,label){return '<button type="button" class="m-copy" data-mcopy="'+id+'">'+ic('copy')+'<span>'+esc(label||'Copy')+'</span></button>'}
var TXT={},uid=0;function keep(t){var id='mt'+(++uid);TXT[id]=t;return id}

/* Values the rep types once and every message reuses (shared with the old engine). */
var VALS={};try{VALS=JSON.parse(localStorage.getItem('bdr-fields')||'{}')||{}}catch(e){VALS={}}
function save(){try{localStorage.setItem('bdr-fields',JSON.stringify(VALS))}catch(e){}}
var FIELDS={};
function fill(t){return String(t).replace(/\{([^}]+)\}/g,function(m,x){return VALS[x]?VALS[x]:m})}

/* ---------- chapter builders: each returns {stage, beats} ---------- */
var B={};

B.world=function(st,D,ctx){
  var cover=pan(k('cover','<div class="m-cvh"><span class="m-sh">'+ic('target')+'Your mission</span><p class="m-cvm">'+esc(D.mission)+'</p></div><ol class="m-cvl">'+D.steps.map(function(x,i){return '<li style="--i:'+i+'"><span class="m-cvn">'+ic(x.icon||'dot')+'</span><span><small>Chapter '+(i+1)+'</small><b>'+esc(x.label)+'</b><em>'+esc(x.title)+'</em></span></li>'}).join('')+'</ol>','m-card m-cover'),'z');
  var s=cover+'<div class="m-row3">'+st.intro.map(function(x,i){return pan(k('i'+i,'<span class="b-pg" style="--pc:'+x.c+'">'+ic(x.i)+'</span><div><span class="m-sh">'+esc(x.h)+'</span><p>'+esc(x.t)+'</p></div>','m-card m-intro'),'a')}).join('')+'</div>';
  if(st.incidents){var IN=st.incidents;
    var line='<svg class="m-fline" viewBox="0 0 120 34" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><path class="up" pathLength="100" d="M2 30 L24 26 L44 20 L62 12 L76 4"/><path class="dn" pathLength="100" d="M76 4 L86 30 L118 30"/></svg>';
    s+='<div class="m-frow">'+IN.items.map(function(x,i){return pan(k('f'+i,'<div class="m-fj" style="--fd:'+(i*0.7)+'s"><div class="m-fbar"><i></i><i></i><i></i><span class="m-fcode">'+esc(x.code)+'</span></div>'+
      '<div class="m-fmeta">'+ic(x.icon)+'<span>'+esc(x.when)+'</span></div><b class="m-fwho" data-t="'+esc(x.who)+'">'+esc(x.who)+'</b><span class="m-fev">'+esc(x.event)+'</span>'+line+
      '<p>'+esc(x.what)+'</p><p class="m-fwhy"><b>Why:</b> '+esc(x.why)+'</p></div>','m-card m-fail'),'x')}).join('')+'</div>';
    s+=pan(k('fnote',esc(IN.note),'m-fnote'),'x');
  }
  if(st.tools){var T=st.tools,j=0;
    var item=function(x,f){return '<li class="m-ti" style="--j:'+(j++)+'">'+(x.lg?logo(x.lg):'<span class="b-lg b-txt m-tx">'+esc(x.txt)+'</span>')+'<span><b>'+esc(x.t)+'</b>'+(f?(x.ok?'<em class="m-chip ok">Runs as is</em>':'<em class="m-chip no">Not as is</em>'):'')+'<small>'+esc(x.d)+'</small></span></li>'};
    var col=function(c,key,f){return '<div class="m-tc '+key+'" data-sub="'+key+'"><span class="m-sh">'+esc(c.h)+'</span><p class="m-tsub">'+esc(c.sub)+'</p><ul>'+c.items.map(function(x){return item(x,f)}).join('')+'</ul></div>'};
    s+=pan(k('tools','<span class="m-sh">'+esc(T.h)+'</span><div class="m-tcols">'+col(T.free,'free',1)+col(T.paid,'paid',0)+'</div>','m-card m-tools'),'t');
    if(T.hint)s+=pan(k('thint',ic('alert')+'<p>'+esc(T.hint)+'</p>','m-card m-tipc m-thint'),'t');
  }
  s+=pan(k('cmp','<div class="m-switch" role="group" aria-label="Compare"><button type="button" data-ws="today" aria-pressed="true">'+esc(st.todayL||'Today')+'</button><button type="button" data-ws="with" aria-pressed="false">'+esc(st.withL)+'</button><i aria-hidden="true"></i></div>'+
    '<div class="m-cols">'+st.cols.map(function(c){return '<div class="m-col"><span class="m-sh">'+esc(c.h)+'</span><div class="m-vw"><div class="t">'+vis(c.today)+'</div><div class="w">'+vis(c['with'])+'</div></div><p><span class="t">'+esc(c.today.t)+'</span><span class="w">'+esc(c['with'].t)+'</span></p></div>'}).join('')+'</div>'+
    '<p class="m-capl"><span class="t">'+esc(st.capToday)+'</span><span class="w">'+esc(st.capWith)+'</span></p>','m-card m-cmp'),'b');
  var row='';
  if(st.who)row+=pan(k('who',st.who.map(function(g){return '<div class="m-bg"><span class="m-sh">'+esc(g.h)+'</span><div>'+g.items.map(function(x){return '<span class="m-bi">'+mark(x)+'<small>'+esc(x.t)+'</small></span>'}).join('')+'</div></div>'}).join(''),'m-card m-buy'),'c');
  if(st.dont)row+=pan(k('never','<span class="m-sh">'+ic('x')+'Never say</span><ul>'+st.dont.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>','m-card m-never'),'c');
  s+='<div class="m-row2">'+row+'</div>';
  var b=[
    {pan:'z',show:['cover'],say:'Hi, I am <b>Mu</b>. I will walk you through this play in '+ctx.n+' short chapters, and ask you a few questions on the way. Here is your mission, and the story we will follow. Press <b>Next</b> when you are ready.',mood:'wave'},
  ];
  if(st.incidents){
    st.incidents.items.forEach(function(x,i){b.push({pan:'x',show:['f'+i],hl:'f'+i,mood:'oops',say:'<b>'+esc(x.lead)+'</b> '+esc(x.say)})});
    b.push({pan:'x',show:['fnote'],mood:'think',say:esc(st.incidents.close)});
  }
  st.intro.forEach(function(x,i){b.push({pan:'a',show:['i'+i],hl:'i'+i,say:'<b>'+esc(x.h)+'.</b> '+esc(x.t),mood:i===1?'oops':i===2?'happy':''})});
  if(st.tools){
    b.push({pan:'t',show:['tools'],hl:'tools',say:'Before the pitch, know what they use today. Load testing tools come in two kinds: <b>free and open source</b>, and <b>paid platforms</b>.'});
    b.push({pan:'t',hl:'tools',sub:'free',say:'<b>JMeter, Gatling and k6</b> are free and open source. We run those scripts <b>as they are</b>. Locust is free too, but we do not run it as is.'});
    b.push({pan:'t',hl:'tools',sub:'paid',mood:'oops',say:'<b>BlazeMeter, NeoLoad and LoadRunner</b> are paid. Teams pay a licence, often by the number of virtual users. Never promise LoadRunner scripts run as they are.'});
    b.push({pan:'t',show:['thint'],hl:'thint',mood:'think',say:'Free tools still cost money: someone builds and babysits the load servers. That is the gap we fill.'});
  }
  b.push({pan:'b',show:['cmp'],hl:'cmp',say:'Here is their world today. '+esc(st.capToday)});
  b.push({task:'switch',hl:'cmp',say:'Your turn. Flip the switch to <b>'+esc(st.withL)+'</b> and watch what changes.',ok:'That is the whole pitch: <b>'+esc(st.capWith)+'</b>',mood:'think'});
  if(st.who){var g=st.who[0];b.push({pan:'c',show:['who'],hl:'who',say:'<b>'+esc(g.h)+':</b> '+esc(list(g.items.map(function(x){return x.t})))+'.'+st.who.slice(1).map(function(o){return ' <b>'+esc(o.h)+':</b> '+esc(list(o.items.map(function(x){return x.t})))+'.'}).join('')})}
  if(st.dont)b.push({pan:'c',show:['never'],hl:'never',mood:'oops',say:'And two things you never say: '+st.dont.map(function(x){return '<b>'+esc(lower(x))+'</b>'}).join(', and ')+'.'});
  return {stage:s,beats:b};
};

B.people=function(st,D){
  var path=st.layout==='path';
  var s='<div class="m-org'+(path?' path':'')+'">'+st.nodes.map(function(n,i){
    return (path&&i&&!n.side?'<span class="m-arr" aria-hidden="true">'+ic('arrow')+'</span>':'')+k('n'+i,(n.start?'<span class="m-flag">'+esc(n.start)+'</span>':'')+
      '<div class="m-nh"><span class="m-av" style="--tc:'+n.c+'">'+ic(n.i)+'</span><span><b>'+esc(n.label)+'</b><small>'+esc(n.sub)+'</small></span>'+tog()+'</div>'+more(
      '<ul class="m-titles">'+n.titles.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'+
      '<p class="m-worry"><span>Worries about</span>'+esc(n.worry)+'</p><p class="m-say2"><span>You say</span>'+esc(n.say)+'</p>'+
      (n.search?copyBtn(keep(n.search),'Copy LinkedIn search'):'')),'m-card m-tg m-node'+(n.side?' side':'')+(n.start?' start':''),'div').replace('class="m-k','style="--tc:'+n.c+'" class="m-k')}).join('')+'</div>';
  if(st.skip)s+=k('skip','<span class="m-sh">'+ic('x')+'Skip for this play</span>'+st.skip.map(function(x){return '<span class="m-chip off">'+esc(x)+'</span>'}).join(''),'m-strip');
  var order=st.nodes.map(function(n,i){return i});var si=-1;st.nodes.forEach(function(n,i){if(n.start&&!path)si=i});
  if(si>0){order.splice(order.indexOf(si),1);order.unshift(si)}
  var b=[{say:esc(st.cap)+' Let us meet them.',mood:'wave'}];
  order.forEach(function(i){var n=st.nodes[i];
    b.push({show:['n'+i],hl:'n'+i,mood:n.start?'happy':'',say:(n.start?'<b>'+esc(n.start)+'.</b> ':'')+'<b>'+esc(n.label)+'</b>: '+esc(list(n.titles.slice(0,2)))+'. They worry about '+esc(lower(n.worry))+'. You say: <b>'+esc(n.say)+'.</b>'+(n.ask?' Ask them: <b>'+esc(n.ask)+'</b>':'')})});
  if(st.skip)b.push({show:['skip'],hl:'skip',mood:'oops',say:'Do not spend time on '+esc(list(st.skip))+'. Performance rarely sits with them.'});
  return {stage:s,beats:b};
};

function sigChip(x,grp,i){
  var bars='';for(var j=1;j<=3;j++)bars+='<i class="'+(j<=({strong:3,medium:2,park:0})[grp]?'on':'')+'"></i>';
  return '<button type="button" class="m-sig '+grp+'" data-sig="'+grp+':'+i+'" aria-pressed="false">'+mark(x)+'<span class="m-sl"><b>'+esc(x.t)+'</b><small class="m-bars" aria-hidden="true">'+bars+'</small></span></button>';
}
B.signals=function(st,D,ctx){
  var s='',b=[{say:esc(st.cap),mood:'think',pan:'a'}];
  if(st.ladder){
    s+=pan(k('lad','<span class="m-sh">Work the list in this order</span><ol>'+st.ladder.map(function(r,i){return '<li><span class="m-n">'+(i+1)+'</span><span class="m-lgs">'+r.lg.map(logo).join('')+'</span><span><b>'+esc(r.t)+'</b><small>'+esc(r.note)+'</small></span></li>'}).join('')+'</ol>','m-card m-lad'),'a');
    b.push({show:['lad'],hl:'lad',say:'Work your list from warm to cold: '+st.ladder.map(function(r){return '<b>'+esc(lower(r.t))+'</b>'}).join(', then ')+'.'});
  }
  if(st.amSteps){
    s+=pan(k('am','<span class="m-sh">'+ic('users')+'Before anyone hears from you</span><ol class="m-steps">'+st.amSteps.map(function(x,i){return '<li><span class="m-n">'+(i+1)+'</span>'+esc(x)+'</li>'}).join('')+'</ol>','m-card m-am'),'a');
    b.push({show:['am'],hl:'am',mood:'oops',say:'Stop. Talk to the account manager first. An expansion that surprises the AM costs more goodwill than it earns.'});
  }
  if(st.checks){
    s+=pan(k('chk','<span class="m-sh">'+esc(st.checksH||'Check the account')+'</span><div class="m-fit">'+st.checks.map(function(x){return '<div class="m-fi">'+mark(x)+'<span><b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></span></div>'}).join('')+'</div>','m-card m-chk'),'a');
    b.push({show:['chk'],hl:'chk',say:'Then check the account in Salesforce and the GTM dashboard: '+esc(list(st.checks.map(function(x){return lower(x.t)})))+'.'});
  }
  s+=pan(k('fit','<span class="m-sh">'+esc(st.fitH||'Is it a fit?')+'</span><div class="m-fit">'+st.fit.map(function(x){return '<div class="m-fi">'+mark(x)+'<span><b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></span></div>'}).join('')+'</div>','m-card m-fitc'),'a');
  b.push({show:['fit'],hl:'fit',say:'Is it a fit? The account needs all '+st.fit.length+': '+esc(list(st.fit.map(function(x){return lower(x.t)})))+'.'});
  var groups='';
  [['strong','Strong','Act now'],['medium','Medium','Two equal one strong'],['park','Park it','Note it and move on']].forEach(function(g){
    if(!st[g[0]]||!st[g[0]].length)return;
    groups+='<div class="m-sg '+g[0]+'"><span class="m-sh">'+esc(g[1])+' <small>'+esc(g[2])+'</small></span><div>'+st[g[0]].map(function(x,i){return sigChip(x,g[0],i)}).join('')+'</div></div>';
  });
  s+=pan(k('sig','<div class="m-sgs">'+groups+'</div><div class="m-meter" data-v="none"><span class="m-mb"><i></i></span><b>Tick what you see</b></div>','m-card m-sigc'),'b c');
  s+=pan(k('look','<div class="m-lookin"><p class="m-ph">'+ic('search')+'Tap a signal to see what it looks like and where to find it.</p></div>','m-card m-look'),'c');
  b.push({pan:'b',show:['sig'],hl:'sig',say:'Fit says <i>whether</i>. Signals say <i>when</i>. A strong signal means call now. <b>Two medium signals equal one strong.</b> A park signal means note it and move on.'});
  b.push({task:'tick',hl:'sig',mood:'think',say:'Try it. Tick the signals you see for an account and watch the meter.',ok:'Nice. The signal you ticked is now written into your messages in chapter '+(ctx.outIdx+1)+'.'});
  b.push({pan:'c',show:['look'],hl:'look',say:'Tap any signal to see what it looks like in the wild, where to find it, and a search you can copy. The samples are illustrations, not real accounts.'});
  return {stage:'<div class="m-sgrid">'+s+'</div>',beats:b,init:sigInit};
};
function sigInit(root,st,ctx){
  var sel={},meter=root.querySelector('.m-meter'),look=root.querySelector('.m-lookin');
  function upd(){
    var n={strong:0,medium:0,park:0};Object.keys(sel).forEach(function(x){if(sel[x])n[x.split(':')[0]]++});
    var v=n.park?'park':n.strong||n.medium>=2?'go':n.medium===1?'wait':'none';
    var t={none:'Tick what you see',park:'Park it. Note it and move on.',go:'Reach out now',wait:'Wait for one more medium signal, or a strong one'}[v];
    meter.dataset.v=v;meter.querySelector('b').textContent=t;return v;
  }
  root.addEventListener('click',function(e){
    var c=e.target.closest('[data-sig]');if(!c)return;
    var on=c.getAttribute('aria-pressed')!=='true';c.setAttribute('aria-pressed',String(on));sel[c.dataset.sig]=on;
    var p=c.dataset.sig.split(':'),x=st[p[0]][+p[1]];
    if(on&&x.say){VALS.signal=x.say;save();ctx.fillAll()}
    var v=upd();
    look.innerHTML='<div class="m-lh">'+mark(x)+'<span><b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></span></div>'+
      (x.where?'<div class="m-where"><span class="m-sh">Where to look</span>'+x.where.map(function(w){return '<span class="m-wi">'+mark(w)+'<small>'+esc(w.t)+'</small></span>'}).join('')+'</div>':'')+
      (x.find?'<div class="m-find"><code>'+esc(fill(x.find))+'</code>'+copyBtn(keep(x.find),'Copy search')+'</div>':'')+
      (x.look?'<div class="m-mock">'+mock(x.look)+'</div>':'');
    ctx.fillAll();
    if(on&&v!=='none')ctx.task('tick');
  });
}

B.timing=function(st){
  var head='<div class="m-cal-h"><span></span>'+MON.map(function(m){return '<i>'+m.charAt(0)+'</i>'}).join('')+'</div>';
  var rows=st.rows.map(function(r,i){
    var bar='';
    if(r.out){bar+='<span class="m-bar out" style="--s:'+Math.min.apply(null,r.out)+';--e:'+(Math.max.apply(null,r.out)+1)+'">Reach out</span>'}
    if(r.peak){bar+='<span class="m-bar pk" style="--s:'+Math.min.apply(null,r.peak)+';--e:'+(Math.max.apply(null,r.peak)+1)+'">Peak</span>'}
    if(!r.out&&r.note)bar='<span class="m-cnote">'+esc(r.note)+'</span>';
    return k('r'+i,'<span class="m-who">'+pg(r.pg,r.c)+'<span><b>'+esc(r.who)+'</b><small>'+esc(r.peakT)+'</small></span></span><span class="m-track">'+bar+'</span>','m-crow');
  }).join('');
  var s=k('cal','<div class="m-cal">'+head+rows+'</div><div class="m-leg"><span><i class="out"></i>Reach out</span><span><i class="pk"></i>Their peak</span></div>','m-card m-calc');
  var b=[{show:['cal'],say:esc(st.cap)+' Peak dates are public, so you can plan months ahead.',mood:'think'}];
  st.rows.forEach(function(r,i){if(r.out)b.push({show:['r'+i],hl:'r'+i,say:'<b>'+esc(r.who)+'</b> peaks around '+esc(lower(r.peakT))+'. Reach out from <b>'+months(r.out)+'</b>.'})});
  var last=st.rows[st.rows.length-1];if(last&&!last.out)b.push({hl:'r'+(st.rows.length-1),say:'<b>'+esc(last.who)+'</b>: '+esc(lower(last.peakT))+'. '+esc(last.note)});
  b.push({mood:'oops',say:'<span class="m-lab">Watch out</span>'+esc(st.tip)});
  return {stage:s,beats:b};
};

function chan(t){t=t.toLowerCase();if(t.indexOf('voicemail')>-1)return pg('voice','#0EA5E9');if(t.indexOf('call')>-1)return pg('phone','#16A34A');if(t.indexOf('linkedin')>-1)return logo('linkedin');if(t.indexOf('email')>-1)return pg('mail','#3E6BF0');return pg('chat','#7C3AED')}
B.outreach=function(st,D,ctx){
  var out=ctx.out||[],keys=[];
  out.forEach(function(o){(o.b.match(/\{([^}]+)\}/g)||[]).forEach(function(m){m=m.slice(1,-1);if(keys.indexOf(m)<0)keys.push(m)})});
  var form=keys.map(function(x){var f=FIELDS[x]||{label:x},opts=x==='signal'?ctx.sigOpts:f.opts,id='mf'+(++uid);
    return '<label class="m-fld"><span>'+esc(f.label)+'</span><input data-field="'+esc(x)+'" placeholder="'+esc(f.hint||'Pick or type')+'"'+(opts&&opts.length?' list="'+id+'"':'')+' autocomplete="off">'+(opts&&opts.length?'<datalist id="'+id+'">'+opts.map(function(o){return '<option value="'+esc(o)+'">'}).join('')+'</datalist>':'')+'</label>'}).join('');
  var s=pan(k('form','<div class="m-th"><span class="m-sh">'+ic('user')+'Your details <small class="m-cnt"></small></span>'+tog()+'</div>'+more('<div class="m-flds">'+form+'</div>'),'m-card m-tg m-form'),'a');
  var seq='<ol class="m-seq">'+out.map(function(o,i){var d=/Day\s*\d+/i.exec(o.m);return '<li><button type="button" data-msg="'+i+'" aria-pressed="'+(i===0)+'">'+chan(o.t)+'<span class="m-sl"><b>'+esc(o.t)+'</b><small>'+esc(d?d[0]:o.m)+'</small></span></button></li>'}).join('')+'</ol>';
  s+=pan(k('seq','<span class="m-sh">'+ic('mail')+'Your sequence</span>'+seq,'m-card m-seqc'),'b');
  s+=pan(k('msg','<div class="m-msgs">'+out.map(function(o,i){return '<div class="m-msg" data-mi="'+i+'"'+(i?' hidden':'')+'><div class="m-mh"><b>'+esc(o.t)+'</b><small>'+esc(o.m)+'</small>'+copyBtn(keep(o.b),'Copy')+'</div><pre>'+ph(o.b)+'</pre></div>'}).join('')+'</div>','m-card m-msgc'),'b');
  var b=[
    {pan:'a',show:['form'],hl:'form',task:'fill',mood:'think',say:'Fill in your details once. Pick from the list or type your own. Every message in the sequence updates as you type.',ok:'There it is. Your words are now in every message.'},
    {pan:'b',show:['seq'],hl:'seq',say:out.length+' touches in your sequence, from the first call to the last email. Each one is short on purpose.'},
    {show:['msg'],hl:'msg',task:'pick',say:'Tap a touch to read it. Highlighted words are the ones you still need to fill in. Then copy it.',ok:'Good. Keep the signal specific and true: the job post, the event, the tool.'}
  ];
  return {stage:'<div class="m-ogrid">'+s+'</div>',beats:b,init:function(root){
    root.addEventListener('input',function(e){var i=e.target.closest('[data-field]');if(!i)return;VALS[i.dataset.field]=i.value.trim();if(!VALS[i.dataset.field])delete VALS[i.dataset.field];save();ctx.fillAll();ctx.task('fill')});
    root.addEventListener('click',function(e){var m=e.target.closest('[data-msg]');if(!m)return;root.querySelectorAll('[data-msg]').forEach(function(x){x.setAttribute('aria-pressed',String(x===m))});root.querySelectorAll('[data-mi]').forEach(function(x){x.hidden=x.dataset.mi!==m.dataset.msg});ctx.task('pick')});
  }};
};

B.pushback=function(st,D,ctx){
  var who=ctx.contact,n=st.items.length;
  var s=k('chat','<div class="m-chat-h"><span class="m-pav">'+ic('user')+'</span><span><b>'+esc(who)+'</b><small>On the call</small></span><span class="m-trk2">'+st.items.map(function(x,i){return '<i data-ti="'+i+'" title="'+esc(strip(x.say))+'"></i>'}).join('')+'</span><span class="m-cnt2"></span></div>'+
    st.items.map(function(x,i){return '<div class="m-ci" data-ci="'+i+'"><p class="m-bub them">'+esc(strip(x.say))+'</p><p class="m-means">'+ic('search')+'<span>What it means:</span> '+esc(x.means)+'</p><p class="m-bub you">'+esc(x.you)+'</p></div>'}).join(''),'m-card m-chat');
  var b=[{show:['chat'],chat:-1,say:esc(st.cap)+' The rule: acknowledge it, then ask one question about how they work. I will play your contact. You pick the reply.',mood:'wave'}];
  st.items.forEach(function(x,i){
    var o=[x.you,st.items[(i+1)%n].you,st.items[(i+3)%n].you],a=i%3,opts=o.slice(1);opts.splice(a,0,x.you);
    b.push({chat:i,hl:'chat',ask:{q:'They say: <b>'+esc(x.say)+'</b> What do you reply?',opts:opts,a:a,why:'It means: '+lower(x.means)+'. The best reply is in the chat: one question, no argument.',topic:'Brush-offs',plain:1},after:function(root){var c=root.querySelector('[data-ci="'+i+'"]');if(c)c.classList.add('ans');var t=root.querySelector('[data-ti="'+i+'"]');if(t)t.classList.add('done')}});
  });
  return {stage:'<div class="m-pgrid">'+s+'</div>',beats:b};
};

B.qualify=function(st){
  var s=pan(k('qs','<span class="m-sh">'+ic('chat')+'Your call notes</span>'+st.qs.map(function(q,i){
    return '<div class="m-q" data-qi="'+i+'"><span class="m-tag t-'+esc(q.tests.toLowerCase())+'">'+esc(q.tests)+'</span><div><b>'+esc(q.q)+'</b>'+(q.p?'<small>'+esc(q.p)+'</small>':'')+'<p class="m-gw"><span class="g">'+ic('check')+esc(q.good)+'</span><span class="w">'+ic('alert')+esc(q.watch)+'</span></p></div></div>'}).join(''),'m-card m-qsc'),'a');
  s+=pan(k('str',ic('star')+'<p><span>Strongest case</span>'+esc(st.strongest)+'</p>','m-card m-str'),'b');
  s+=pan(k('book','<span class="m-sh">'+ic('target')+'Book the '+esc(lower(st.goal))+' when</span><ul>'+st.bookWhen.map(function(x){return '<li>'+ic('check')+esc(x)+'</li>'}).join('')+'</ul><p class="m-tagl">'+esc(st.tag)+'</p>','m-card m-book'),'b');
  s+=pan(k('hand','<div class="m-th"><span class="m-sh">'+ic('flag')+'Handoff to the AE</span>'+tog()+'</div>'+more('<pre>'+esc(st.handoff)+'</pre>'+copyBtn(keep(st.handoff),'Copy template')),'m-card m-tg m-hand'),'b');
  var b=[{pan:'a',show:['qs'],say:'Five questions show fit, pain, urgency and a path to budget. Write down every number they give you.',mood:'think'}];
  st.qs.forEach(function(q,i){b.push({qi:i,hl:'qs',say:'<b>'+esc(q.tests)+'.</b> Ask: <b>'+esc(q.q)+'</b> A good answer: '+esc(lower(q.good))+'. Watch for: '+esc(lower(q.watch))})});
  b.push({pan:'b',show:['str'],hl:'str',mood:'happy',say:'The strongest case you can find: <b>'+esc(lower(st.strongest))+'</b>'});
  b.push({show:['book'],hl:'book',say:'Book the '+esc(lower(st.goal))+' when '+esc(list(st.bookWhen.map(lower)))+'.'});
  b.push({show:['hand'],hl:'hand',say:'Then send your AE the handoff. Copy the template and fill every line, in their words.'});
  return {stage:'<div class="m-qgrid">'+s+'</div>',beats:b,init:function(root){root.__qi=function(i){root.querySelectorAll('[data-qi]').forEach(function(x){var n=+x.dataset.qi;x.classList.toggle('on',n===i);x.classList.toggle('past',i!=null&&n<i)})}}};
};

B.exam=function(st,D,ctx){
  var topics=[];st.qs.forEach(function(q){if(topics.indexOf(q.topic)<0)topics.push(q.topic)});
  var s=k('board','<span class="m-sh">'+ic('star')+'Final check <small class="m-sc"></small></span><div class="m-board">'+topics.map(function(t){var n=st.qs.filter(function(q){return q.topic===t}).length,d='';for(var i=0;i<n;i++)d+='<i></i>';return '<div class="m-tp" data-tp="'+esc(t)+'"><b>'+esc(t)+'</b><span>'+d+'</span></div>'}).join('')+'</div>','m-card m-boardc');
  s+=k('res','<div class="m-res"></div>','m-card m-resc');
  var b=[{show:['board'],say:esc(st.cap),mood:'wave'}];
  st.qs.forEach(function(q,i){b.push({hl:'board',ask:{q:esc(q.q),opts:q.opts,a:q.a,why:q.why,topic:q.topic,exam:1,qn:i+1,qt:st.qs.length}})});
  b.push({show:['res'],hl:'res',result:1,say:''});
  return {stage:'<div class="m-egrid">'+s+'</div>',beats:b,exam:st};
};

/* ---------- the story ---------- */
function render(el,data,aud,out){
  if(!el||!data)return;
  var D=data[aud]||data.new;if(data.fields)for(var f in data.fields)FIELDS[f]=data.fields[f];
  var ctx={n:D.steps.length,out:out,sigOpts:[],contact:'Your contact',outIdx:0};
  D.steps.forEach(function(s,i){
    if(s.type==='signals')['strong','medium'].forEach(function(g){(s[g]||[]).forEach(function(x){if(x.say)ctx.sigOpts.push(x.say)})});
    if(s.type==='outreach')ctx.outIdx=i;
    if(s.type==='people'){var st=null;s.nodes.forEach(function(n){if(n.start&&!st)st=n});ctx.contact=s.layout==='path'?'Your champion':(st?st.titles[0]:'Your contact')}
  });
  var CH=D.steps.map(function(s,i){
    var c=B[s.type]?B[s.type](s,D,ctx):{stage:'',beats:[]};
    c.step=s;c.i=i;
    /* every chapter opens with its title, then ends on the coach's tip and its quick check */
    if(s.coach&&s.type!=='exam')c.beats.push({say:'<span class="m-lab">Coach\'s tip</span>'+esc(s.coach),mood:'think',tip:1});
    if(s.quiz&&s.type!=='exam')c.beats.push({ask:{q:esc(s.quiz.q),opts:s.quiz.opts,a:s.quiz.a,why:s.quiz.why,topic:s.label,check:1}});
    return c;
  });
  el.__g={D:D,CH:CH,ctx:ctx,aud:aud,ch:el.__g&&el.__g.aud===aud?el.__g.ch:0,bt:el.__g&&el.__g.aud===aud?el.__g.bt:0,ans:el.__g&&el.__g.aud===aud?el.__g.ans:{},task:{}};
  var g=el.__g;
  var h='<div class="m-hd"><div class="m-hdt"></div><nav class="m-prog" aria-label="Chapters" style="--n:'+CH.length+'">'+CH.map(function(c,i){return '<button type="button" data-ch="'+i+'" title="'+esc(c.step.label)+'" aria-label="Chapter '+(i+1)+': '+esc(c.step.label)+'"><span class="m-seg"><i></i></span></button>'}).join('')+'</nav></div>'+
    '<div class="m-nar" aria-live="polite"><div class="m-muw">'+mu()+'<span class="m-burst" aria-hidden="true"></span></div>'+
    '<div class="m-bubble"><div class="m-say"></div><div class="m-opts" role="group"></div>'+
    '<div class="m-ctl"><span class="m-dots" aria-hidden="true"></span><button type="button" class="m-back" aria-label="Back">'+ic('left')+'</button><button type="button" class="m-next"><span>Next</span>'+ic('arrow')+'</button></div></div></div>'+
    '<div class="m-body"><div class="m-glow" aria-hidden="true"></div><section class="m-stage"></section></div>';
  el.innerHTML=h;el.classList.add('m-app');el.hidden=false;
  ctx.fillAll=function(){fillAll(el)};
  ctx.task=function(t){var c=g.CH[g.ch],b=c.beats[g.bt];if(b&&b.task===t&&!g.task[g.ch+':'+g.bt]){g.task[g.ch+':'+g.bt]=1;speak(el,b.ok,'happy');burst(el);var nx=el.querySelector('.m-next');nx.classList.add('pulse');if(g.bt<c.beats.length-1)nx.querySelector('span').textContent='Next'}};
  try{var nb=el.querySelector('.m-bubble');new ResizeObserver(function(){clearTimeout(nb.__t);nb.__t=setTimeout(function(){fit(el)},40)}).observe(nb)}catch(e){}
  if(!el.dataset.mwired){el.dataset.mwired='1';wire(el)}
  openChapter(el,g.ch,g.bt);
}

function openChapter(el,i,bt){
  var g=el.__g,c=g.CH[i],prev=g.ch,st=el.querySelector('.m-stage'),tok=(g.tok=(g.tok||0)+1);
  var had=!!st.firstChild,dir=i>=prev?1:-1;g.ch=i;g.bt=Math.min(bt||0,c.beats.length-1);g.busy=1;
  el.querySelectorAll('[data-ch]').forEach(function(b){var n=+b.dataset.ch;b.setAttribute('aria-current',n===i?'step':'false');b.classList.toggle('past',n<i)});
  function paint(){
    if(tok!==g.tok)return;
    g.busy=0;
    var hd=el.querySelector('.m-hdt');hd.innerHTML='<span class="m-no">'+(i<9?'0':'')+(i+1)+'</span><div><span class="m-chl">'+esc(c.step.label)+'</span><h3>'+esc(c.step.title)+'</h3></div>';hd.classList.remove('in');void hd.offsetWidth;hd.classList.add('in');
    st.innerHTML='<div class="m-fitbox"><div class="m-fit"><div class="m-scene" data-type="'+c.step.type+'">'+c.stage+'</div></div></div>';
    var fi=st.querySelector('.m-fit');try{new ResizeObserver(function(){clearTimeout(fi.__t);fi.__t=setTimeout(function(){fit(el)},40)}).observe(fi)}catch(e){}
    st.style.setProperty('--dir',dir);st.classList.remove('out');st.classList.remove('in');void st.offsetWidth;st.classList.add('in');
    var sc=st.querySelector('.m-scene');
    if(c.init)c.init(sc,c.step,g.ctx);
    sc.querySelectorAll('[data-ws]').forEach(function(b){b.addEventListener('click',function(){var w=b.dataset.ws;var cmp=b.closest('.m-cmp');cmp.dataset.ws=w;cmp.querySelectorAll('[data-ws]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});if(w==='with')g.ctx.task('switch')})});
    fillAll(el);
    if(had&&!RM){var w=el.querySelector('.m-muw');w.classList.remove('hop');void w.offsetWidth;w.classList.add('hop')}
    beat(el,Math.min(bt||0,c.beats.length-1));
  }
  if(had&&!RM){st.style.setProperty('--dir',dir);st.classList.add('out');setTimeout(paint,300)}else paint();
}

function beat(el,j){
  var g=el.__g,c=g.CH[g.ch],b=c.beats[j];g.bt=j;
  var sc=el.querySelector('.m-scene'),shown={};
  for(var x=0;x<=j;x++){(c.beats[x].show||[]).forEach(function(s){shown[s]=1});if(c.beats[x].hl)shown[c.beats[x].hl]=1}
  sc.querySelectorAll('[data-k]').forEach(function(n){var on=!!shown[n.dataset.k];if(on&&!n.classList.contains('m-in')){n.classList.add('m-in');if(!RM){Array.prototype.forEach.call(n.children,function(ch,ci){ch.style.setProperty('--c',ci)});n.classList.remove('m-enter');void n.offsetWidth;n.classList.add('m-enter')}}else if(!on)n.classList.remove('m-in');n.classList.toggle('m-hl',n.dataset.k===b.hl)});
  var cp=null;for(var z=0;z<=j;z++)if(c.beats[z].pan)cp=c.beats[z].pan;
  sc.querySelectorAll('[data-pan]').forEach(function(n){n.classList.toggle('m-off',!!cp&&n.dataset.pan.split(' ').indexOf(cp)<0)});
  sc.classList.toggle('has-hl',!!b.hl);
  sc.querySelectorAll('[data-sub]').forEach(function(n){var p=n.closest('[data-k]'),act=!!b.sub&&!!p&&p.dataset.k===b.hl;n.classList.toggle('m-on',act&&n.dataset.sub===b.sub);n.classList.toggle('m-fade',act&&n.dataset.sub!==b.sub)});
  /* chat: the current brush-off */
  for(var y=0;y<=j;y++){if(c.beats[y].after&&g.ans[g.ch+':'+y]!=null)c.beats[y].after(sc)}
  if(b.chat!=null||c.step.type==='pushback'){var ci=b.chat==null?c.step.items.length-1:b.chat;sc.querySelectorAll('[data-ci]').forEach(function(n){n.classList.toggle('cur',+n.dataset.ci===ci)});sc.querySelectorAll('[data-ti]').forEach(function(n){n.classList.toggle('cur',+n.dataset.ti===ci)});var cn=sc.querySelector('.m-cnt2');if(cn)cn.textContent=ci>=0?(ci+1)+' of '+c.step.items.length:''}
  if(sc.__qi)sc.__qi(b.qi);
  var mm=sc.querySelector('.m-res');if(b.result&&mm)result(el,c,mm);
  if(c.exam)board(el,c);
  /* the dock */
  var dots='';for(var d=0;d<c.beats.length;d++)dots+='<i class="'+(d<j?'p':d===j?'on':'')+'"></i>';
  el.querySelector('.m-dots').innerHTML=dots;
  el.querySelector('.m-back').disabled=g.ch===0&&j===0;
  var nx=el.querySelector('.m-next');nx.classList.remove('pulse');
  var last=j===c.beats.length-1,lastCh=g.ch===g.CH.length-1;
  nx.querySelector('span').textContent=last?(lastCh?'Start again':'Next: '+g.CH[g.ch+1].step.label):b.task&&!g.task[g.ch+':'+j]?'Skip':'Next';
  var key=g.ch+':'+j,ans=g.ans[key],opts=el.querySelector('.m-opts');opts.innerHTML='';
  if(b.ask){
    var q=b.ask;nx.disabled=ans==null;
    opts.innerHTML=q.opts.map(function(o,i){return '<button type="button" data-op="'+i+'">'+'<span class="m-ol">'+'ABC'.charAt(i)+'</span><span>'+esc(o)+'</span></button>'}).join('');
    var lead=q.exam?'<span class="m-lab">Question '+q.qn+' of '+q.qt+' · '+esc(q.topic)+'</span>':q.check?'<span class="m-lab">Quick check</span>':'';
    if(ans!=null){mark2(el,q,ans);speak(el,lead+react(q,ans),ans===q.a?'happy':'oops',true);if(b.after)b.after(sc)}
    else speak(el,lead+q.q,'think');
  }else{
    nx.disabled=false;
    if(b.result){speak(el,resultLine(el),'happy');setTimeout(function(){burst(el)},400)}
    else speak(el,b.task&&g.task[key]?b.ok:b.say,b.mood||(b.tip?'think':''));
  }
  /* keep the highlighted piece in view on small screens */
  prog(el);
  requestAnimationFrame(function(){requestAnimationFrame(function(){rove(el,b)})});
}
/* chapter bars: past chapters full, the open one fills as the beats go by */
function prog(el){var g=el.__g,n=g.CH[g.ch].beats.length;el.querySelectorAll('.m-prog [data-ch]').forEach(function(b){var k=+b.dataset.ch;b.querySelector('.m-seg i').style.transform='scaleX('+(k<g.ch?1:k>g.ch?0:(g.bt+1)/n)+')'})}
/* The play sits in a frame that grows to fit, so check against the page around it. */
function keepInView(hl,el){var t=hl.getBoundingClientRect(),vb=t.bottom,vh=window.innerHeight;
  try{if(window.frameElement){vb+=window.frameElement.getBoundingClientRect().top;vh=window.parent.innerHeight}}catch(e){}
  if(vb>vh-20){var n=el.querySelector('.m-nar');if(n)n.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'})}}
/* Mu glides beside whatever it is talking about, and a soft light follows. */
function rove(el,b){
  var body=el.querySelector('.m-body'),glow=el.querySelector('.m-glow'),sc=el.querySelector('.m-scene');if(!body||!sc)return;
  var hl=b.hl?sc.querySelector('.m-hl'):null;el.classList.toggle('m-look',!!hl);
  var w=el.querySelector('.m-muw');if(!RM){w.classList.remove('nod');void w.offsetWidth;w.classList.add('nod')}
  if(hl&&window.innerWidth>720){var br=body.getBoundingClientRect(),r2=hl.getBoundingClientRect();var gs=Math.min(520,br.height,br.width),gx=Math.min(Math.max(0,r2.left-br.left+r2.width/2-gs/2),br.width-gs),gy=Math.min(Math.max(0,r2.top-br.top+r2.height/2-gs/2),br.height-gs);glow.style.width=glow.style.height=gs+'px';glow.style.opacity=1;glow.style.transform='translate3d('+Math.round(gx)+'px,'+Math.round(gy)+'px,0)'}else glow.style.opacity=0;
  fit(el);setTimeout(function(){fit(el)},650);
  if(hl&&window.innerWidth<=720)keepInView(hl,el);
}
/* Fit the chapter to the screen: shrink the stage smoothly instead of letting the page scroll. */
function fit(el){
  var box=el.querySelector('.m-fitbox'),fi=el.querySelector('.m-fit');if(!box||!fi)return;
  if(window.innerWidth<=720){fi.style.transform='';fi.style.width='';box.style.height='';el.__s=1;return}
  var top=box.getBoundingClientRect().top+window.scrollY,vh=window.innerHeight;
  try{if(window.frameElement){top+=window.frameElement.getBoundingClientRect().top+window.parent.scrollY;vh=window.parent.innerHeight}}catch(e){}
  var A=Math.max(240,vh-top-16-(el.__extra||0)),s=1,ws=0;
  fi.style.width='';var h=fi.offsetHeight;
  if(h>A){for(var n=0;n<3;n++){s=Math.max(.6,Math.min(1,A/h));fi.style.width=(100/s)+'%';ws=s;h=fi.offsetHeight;if(h*s<=A+1)break}}
  /* Never scale up past the width set above, or the right edge is cut off. */
  s=Math.max(.6,Math.min(1,A/h));if(ws&&s>ws)s=ws;if(s>=.995){s=1;fi.style.width=''}
  el.__s=s;fi.style.transform=s<1?'scale('+s.toFixed(4)+')':'';box.style.height=Math.ceil(h*s)+'px';
  /* Space below the story (page padding, the frame's container) is learned once: if the page still scrolls, shrink by that much. */
  clearTimeout(el.__ft);el.__ft=setTimeout(function(){
    var d=document,v=window.innerHeight;try{if(window.frameElement){d=window.parent.document;v=window.parent.innerHeight}}catch(e){}
    var dh=d.documentElement.scrollHeight,over=dh-v;if(over<=1||dh===el.__dh)return;el.__dh=dh;
    var off=window.scrollY;try{if(window.frameElement)off=window.frameElement.getBoundingClientRect().top+window.parent.scrollY}catch(e){}
    var gap=d.documentElement.scrollHeight-(box.getBoundingClientRect().bottom+off),nx=Math.max(0,Math.ceil(gap-16));
    nx=Math.min(nx,160);if(Math.abs(nx-(el.__extra||0))>1){el.__extra=nx;fit(el)}
  },180);
}
function burst(el){if(RM)return;var bx=el.querySelector('.m-burst');if(!bx)return;var cs=['#3E6BF0','#22C3B5','#F59E0B','#16A34A','#E11D48','#6F8CFF'],h='';
  for(var i=0;i<16;i++){var a=(i/16)*360+Math.random()*20,d=34+Math.random()*30;h+='<i style="--a:'+a+'deg;--d:'+d+'px;--c:'+cs[i%cs.length]+';--t:'+(Math.random()*120|0)+'ms"></i>'}
  bx.innerHTML=h;clearTimeout(bx.__t);bx.__t=setTimeout(function(){bx.innerHTML=''},1200)}
function react(q,a){var ok=a===q.a;return '<b class="'+(ok?'m-ok':'m-no2')+'">'+(ok?'Correct.':'Not quite.')+'</b> '+(ok||q.plain?'':'The answer is <b>'+esc(q.opts[q.a])+'</b>. ')+esc(q.why)}
function mark2(el,q,a){el.querySelectorAll('[data-op]').forEach(function(b){var i=+b.dataset.op;b.disabled=true;b.classList.add(i===q.a?'right':i===a?'wrong':'dim')})}

/* Mu speaks: words fade in one after another, and Mu moves while talking. */
var tmr;
function speak(el,html,mood,quick){
  var box=el.querySelector('.m-say'),m=el.querySelector('.m-mu');clearTimeout(tmr);
  box.innerHTML=html||'';
  var words=0;
  if(!RM&&!quick){
    (function walk(n){Array.prototype.slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}var s=document.createElement('span');s.className='m-w';s.style.setProperty('--d',Math.min(words++*38,2600)+'ms');s.textContent=w;f.appendChild(s)});c.replaceWith(f)}
      else if(c.nodeType===1)walk(c)})})(box);
  }
  box.classList.remove('done');
  m.setAttribute('data-mood','talk');
  var t=RM||quick?0:Math.min(words*38,2600)+250;
  tmr=setTimeout(function(){box.classList.add('done');m.setAttribute('data-mood',mood||'idle')},t);
  box.closest('.m-bubble').classList.remove('pop');void box.offsetWidth;box.closest('.m-bubble').classList.add('pop');
}

function fillAll(el){
  el.querySelectorAll('.ph[data-ph]').forEach(function(x){var kk=x.dataset.ph,v=VALS[kk];x.textContent=v||'{'+(FIELDS[kk]&&FIELDS[kk].short||kk)+'}';x.classList.toggle('filled',!!v)});
  el.querySelectorAll('input[data-field]').forEach(function(i){if(document.activeElement!==i)i.value=VALS[i.dataset.field]||''});
  el.querySelectorAll('.m-cnt').forEach(function(c){var ins=el.querySelectorAll('input[data-field]'),n=0;ins.forEach(function(i){if(VALS[i.dataset.field])n++});c.textContent=n+' of '+ins.length+' filled'});
}

/* ---------- score ---------- */
function tally(el){
  var g=el.__g,r={check:[0,0],exam:[0,0],topics:{}};
  g.CH.forEach(function(c,ci){c.beats.forEach(function(b,bi){if(!b.ask)return;var a=g.ans[ci+':'+bi];var grp=b.ask.exam?'exam':'check';r[grp][1]++;if(a===b.ask.a)r[grp][0]++;
    if(b.ask.exam){var t=r.topics[b.ask.topic]||(r.topics[b.ask.topic]=[0,0,[]]);t[1]++;if(a===b.ask.a)t[0]++;t[2].push(a==null?null:a===b.ask.a)}})});
  return r;
}
function board(el,c){
  var r=tally(el),sc=el.querySelector('.m-sc');if(sc)sc.textContent=r.exam[0]+' of '+r.exam[1]+' right';
  el.querySelectorAll('[data-tp]').forEach(function(t){var x=r.topics[t.dataset.tp];if(!x)return;t.querySelectorAll('i').forEach(function(d,i){d.className=x[2][i]==null?'':x[2][i]?'ok':'no'})});
}
function resultLine(el){var r=tally(el),p=r.exam[1]?r.exam[0]/r.exam[1]:0;
  return p===1?'<b>All '+r.exam[1]+' right.</b> You are ready. Go book your first meeting.':p>=.7?'<b>'+r.exam[0]+' of '+r.exam[1]+'.</b> Nearly there. Look at the focus areas, then go book your first meeting.':'<b>'+r.exam[0]+' of '+r.exam[1]+'.</b> Replay the chapters I marked before your first call. Tap one to jump back.'}
function result(el,c,box){
  var g=el.__g,r=tally(el),p=r.exam[1]?Math.round(100*r.exam[0]/r.exam[1]):0,focus=c.step.focus||{};
  var gaps=Object.keys(r.topics).filter(function(t){return r.topics[t][0]<r.topics[t][1]});
  var idx={};g.CH.forEach(function(x,i){idx[x.step.label]=i});
  box.innerHTML='<div class="m-ring" style="--p:'+p+'"><b>'+r.exam[0]+'<small>/'+r.exam[1]+'</small></b><span>Final check</span></div>'+
    '<div class="m-rs"><p class="m-qc">'+ic('star')+'Quick checks on the way: <b>'+r.check[0]+' of '+r.check[1]+'</b></p>'+
    (gaps.length?'<span class="m-sh">Focus before your first call</span>'+gaps.map(function(t){return '<button type="button" class="m-gap" data-ch="'+(idx[t]!=null?idx[t]:0)+'"><b>'+esc(t)+'</b><span>'+esc(focus[t]||'Replay this chapter.')+'</span>'+ic('arrow')+'</button>'}).join(''):'<p class="m-allok">'+ic('check')+'No gaps. '+esc(g.D.doneText||'Go book your first meeting.')+'</p>')+'</div>';
}

/* ---------- moving through the story ---------- */
function step(el,d){
  var g=el.__g,c=g.CH[g.ch];
  if(d>0){if(g.bt<c.beats.length-1)beat(el,g.bt+1);else if(g.ch<g.CH.length-1)openChapter(el,g.ch+1,0);else{g.ans={};g.task={};openChapter(el,0,0)}}
  else{if(g.bt>0)beat(el,g.bt-1);else if(g.ch>0){openChapter(el,g.ch-1,g.CH[g.ch-1].beats.length-1)}}
}
function wire(el){
  el.addEventListener('click',function(e){
    var tg=e.target.closest('.m-tg');if(tg&&!e.target.closest('.m-more,a,input,button:not(.m-tg)')){tg.classList.toggle('open');return}
    var t=e.target.closest('[data-ch],.m-next,.m-back,[data-op],[data-mcopy],.m-say');if(!t||!el.contains(t))return;
    var g=el.__g;
    if(t.classList.contains('m-say')){t.classList.add('done');return}
    if(t.hasAttribute('data-ch')){openChapter(el,+t.dataset.ch,0);if(t.classList.contains('m-gap'))el.querySelector('.m-prog').scrollIntoView({block:'start',behavior:RM?'auto':'smooth'});return}
    if(t.classList.contains('m-next')){if(!g.busy)step(el,1);return}
    if(t.classList.contains('m-back')){if(!g.busy)step(el,-1);return}
    if(t.hasAttribute('data-op')){var c=g.CH[g.ch],b=c.beats[g.bt],key=g.ch+':'+g.bt;if(g.ans[key]!=null)return;var a=+t.dataset.op;g.ans[key]=a;mark2(el,b.ask,a);
      var lead=b.ask.exam?'<span class="m-lab">Question '+b.ask.qn+' of '+b.ask.qt+' · '+esc(b.ask.topic)+'</span>':b.ask.check?'<span class="m-lab">Quick check</span>':'';
      speak(el,lead+react(b.ask,a),a===b.ask.a?'happy':'oops');if(a===b.ask.a)burst(el);if(b.after)b.after(el.querySelector('.m-scene'));if(c.exam)board(el,c);
      var nx=el.querySelector('.m-next');nx.disabled=false;nx.classList.add('pulse');return}
    if(t.hasAttribute('data-mcopy')){copy(t)}
  });
  var rz;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){fit(el)},150)});
  el.addEventListener('keydown',function(e){
    if(e.target.closest('input,textarea'))return;
    if(el.__g&&el.__g.busy)return;if(e.key==='ArrowRight'){var nx=el.querySelector('.m-next');if(!nx.disabled)step(el,1);e.preventDefault()}
    else if(e.key==='ArrowLeft'){if(!el.querySelector('.m-back').disabled)step(el,-1);e.preventDefault()}
  });
}
function copy(t){
  var txt=fill(TXT[t.dataset.mcopy]||''),lab=t.querySelector('span'),old=lab.textContent;
  var done=function(){t.classList.add('done');lab.textContent='Copied';setTimeout(function(){t.classList.remove('done');lab.textContent=old},1500)};
  var fb=function(){var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(x){}ta.remove()};
  try{navigator.clipboard.writeText(txt).then(done,fb)}catch(x){fb()}
}

window.Guide={render:render,reset:function(el){if(el&&el.__g){el.__g.ans={};el.__g.task={};openChapter(el,0,0)}}};
})();
