(function(){
  document.documentElement.classList.add('js');
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  // reveal on scroll
  if(/[?&]static/.test(location.search)){ document.documentElement.classList.add('shot'); $$('img[loading=lazy]').forEach(function(i){i.loading='eager'}); $$('.reveal').forEach(function(el){el.classList.add('in')}) }
  else if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    $$('.reveal').forEach(function(el){io.observe(el)});
  } else { $$('.reveal').forEach(function(el){el.classList.add('in')}) }

  // nav burger
  var navIn=$('.nav-inner'), burger=$('.burger');
  if(burger){burger.addEventListener('click',function(){var o=navIn.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
    $$('.nav-links a').forEach(function(a){a.addEventListener('click',function(){navIn.classList.remove('open');burger.setAttribute('aria-expanded',false)})})}

  // active link
  var links=$$('.nav-links a');
  var secs=links.map(function(a){return $(a.getAttribute('href'))}).filter(Boolean);
  function onScroll(){
    var y=window.scrollY+window.innerHeight*.35, cur=null;
    secs.forEach(function(s){if(s.offsetTop<=y)cur=s.id});
    links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+cur)});
    var mb=$('.mbar'); if(mb) mb.classList.toggle('show',window.scrollY>window.innerHeight*.7);
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // gallery filter + sbalení po 1. dávce
  var tiles=$$('.tile'), grid=$('.grid'), gwrap=$('.grid-wrap'), more=$('.more'), expanded=false;
  function vis(){return tiles.filter(function(t){return !t.classList.contains('hide')})}
  function layout(){
    var v=vis(), cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length, full=6;
    if(expanded||v.length<=full+cols){gwrap.classList.remove('collapsed');more.hidden=true;gwrap.style.removeProperty('--peek');return}
    var t=v[full-1], gap=parseFloat(getComputedStyle(grid).rowGap)||12;
    gwrap.style.setProperty('--peek',(t.offsetTop+t.offsetHeight+gap+t.offsetHeight*.42)+'px');
    $('.more-n').textContent=v.filter(function(x){return !x.hasAttribute('data-video')}).length;
    gwrap.classList.add('collapsed');more.hidden=false;
    v.slice(full,full+cols).forEach(function(x){var i=$('img',x);if(i)i.loading='eager'});
  }
  $('.more-btn').addEventListener('click',function(){expanded=true;layout()});
  window.addEventListener('resize',layout);
  window.addEventListener('load',function(){
    layout();
    var go=function(){vis().slice(0,12).forEach(function(x){var i=$('img',x);if(i)i.loading='eager'})};
    (window.requestIdleCallback||function(f){setTimeout(f,300)})(go);
  });
  layout();
  $$('.tab').forEach(function(t){t.addEventListener('click',function(){
    $$('.tab').forEach(function(x){x.setAttribute('aria-pressed',x===t)});
    var f=t.dataset.f, isV=(f==='video');
    gwrap.hidden=isV; $('.video-panel').hidden=!isV;
    if(isV){panelVideo();return}
    tiles.forEach(function(el){el.classList.toggle('hide',f!=='all'&&el.dataset.c.split(' ').indexOf(f)<0)});
    expanded=false; layout();
  })});

  // video prohlídka: na výšku (telefon) / na šířku (počítač) podle poměru okna
  function pick(){
    var portrait=window.matchMedia('(max-aspect-ratio: 1/1)').matches;
    return portrait?{src:'media/prohlidka-mobil.mp4',poster:'media/poster-mobil.webp'}:{src:'media/prohlidka-siroka.mp4',poster:'media/poster-siroka.webp'};
  }
  // vlastní ovládání videa: lišta pod videem, nic nepřekrývá obraz (nativní ovládání i překryv zkreslují barvy)
  var IC={play:'M8 5v14l11-7z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',vol:'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z',fs:'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z'};
  function ic(d,c){return '<svg class="'+(c||'')+'" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="'+d+'" fill="currentColor"/></svg>'}
  function fmt(t){t=Math.max(0,t|0);return (t/60|0)+':'+('0'+t%60).slice(-2)}
  // telefon (dotykový displej): video se po spuštění samo roztáhne na celou obrazovku
  function phone(){return window.matchMedia('(hover: none) and (pointer: coarse) and (max-width: 1000px)').matches}
  function player(onExit){
    var w=document.createElement('div'); w.className='vwrap paused';
    var v=document.createElement('video'); v.playsInline=true; v.setAttribute('playsinline',''); w.appendChild(v);
    var bar=document.createElement('div'); bar.className='vc';
    bar.innerHTML='<button type="button" class="pp" aria-label="Přehrát / pozastavit">'+ic(IC.play,'i-play')+ic(IC.pause,'i-pause')+'</button>'+
      '<input class="seek" type="range" min="0" max="1000" value="0" aria-label="Posun ve videu"><span class="tm">0:00 / 0:00</span>'+
      '<button type="button" class="mu" aria-label="Zvuk zapnout / vypnout">'+ic(IC.vol)+'</button>'+
      '<button type="button" class="fs" aria-label="Celá obrazovka">'+ic(IC.fs)+'</button>';
    w.appendChild(bar);
    var auto=false;
    function enterFs(){
      try{
        if(w.requestFullscreen){auto=true;var r=w.requestFullscreen();if(r&&r.catch)r.catch(function(){auto=false})}
        else if(w.webkitRequestFullscreen){auto=true;w.webkitRequestFullscreen()}
        else if(v.webkitEnterFullscreen){ // iPhone Safari: jen nativní celá obrazovka přehrávače
          auto=true;
          if(v.readyState>=1)v.webkitEnterFullscreen();
          else v.addEventListener('loadedmetadata',function(){try{v.webkitEnterFullscreen()}catch(e){auto=false}},{once:true});
        }
      }catch(e){auto=false}
    }
    function left(){if(auto){auto=false;if(onExit)onExit()}}
    document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)left()});
    document.addEventListener('webkitfullscreenchange',function(){if(!document.webkitFullscreenElement)left()});
    v.addEventListener('webkitendfullscreen',left);
    var seek=$('.seek',bar), tm=$('.tm',bar);
    function toggle(){if(v.paused){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}else v.pause()}
    v.addEventListener('click',toggle);
    $('.pp',bar).addEventListener('click',toggle);
    v.addEventListener('play',function(){w.classList.remove('paused');if(phone()&&!auto)enterFs()});
    v.addEventListener('pause',function(){w.classList.add('paused')});
    v.addEventListener('ended',function(){w.classList.add('paused')});
    function upd(){tm.textContent=fmt(v.currentTime)+' / '+fmt(v.duration||0);if(v.duration)seek.value=Math.round(v.currentTime/v.duration*1000)}
    v.addEventListener('timeupdate',upd);v.addEventListener('loadedmetadata',upd);
    seek.addEventListener('input',function(){if(v.duration)v.currentTime=seek.value/1000*v.duration});
    $('.mu',bar).addEventListener('click',function(){v.muted=!v.muted;w.classList.toggle('muted',v.muted)});
    $('.fs',bar).addEventListener('click',function(){
      if(document.fullscreenElement)document.exitFullscreen();
      else if(w.requestFullscreen)w.requestFullscreen();
      else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
    });
    return {w:w,v:v};
  }

  // záložka Video v galerii: přehrávač s posterem, stáhne se až po spuštění (preload=none)
  var vp=$('.video-panel'), pp=null;
  function panelVideo(){
    var c=pick();
    if(!pp){pp=player();pp.v.preload='none';vp.appendChild(pp.w)}
    if(pp.v.getAttribute('data-src')!==c.src){pp.v.setAttribute('data-src',c.src);pp.v.poster=c.poster;pp.v.src=c.src}
  }
  // celoobrazovkový přehrávač (tlačítko v úvodu + dlaždice v galerii), spustí se hned
  var vm=$('.vp'), mp=null;
  function openVideo(){
    var c=pick();
    if(!mp){mp=player(closeVideo);mp.v.preload='auto';vm.appendChild(mp.w)}
    mp.v.poster=c.poster;mp.v.src=c.src;
    vm.classList.add('open');document.body.style.overflow='hidden';
    var pr=mp.v.play(); if(pr&&pr.catch)pr.catch(function(){});
    $('.x',vm).focus();
  }
  function closeVideo(){
    if(!vm.classList.contains('open'))return;
    if(document.fullscreenElement)document.exitFullscreen();
    vm.classList.remove('open');document.body.style.overflow='';
    if(mp){mp.v.pause();mp.v.removeAttribute('src');mp.v.load()}
  }
  $$('[data-video]').forEach(function(el){
    el.addEventListener('click',function(e){e.preventDefault();openVideo()});
    el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openVideo()}});
  });
  $('.x',vm).addEventListener('click',closeVideo);
  vm.addEventListener('click',function(e){if(e.target===vm)closeVideo()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeVideo()});

  // lightbox
  var lb=$('.lb'), lbImg=$('img',lb), lbCap=$('figcaption',lb), lbCount=$('.count',lb), cur=0, set=[];
  function visible(){return vis().filter(function(x){return !x.hasAttribute('data-video')})}
  function show(i){
    cur=(i+set.length)%set.length; var t=set[cur];
    lbImg.src=t.dataset.full; lbImg.alt=t.dataset.cap; lbCap.textContent=t.dataset.cap;
    lbCount.textContent=(cur+1)+' / '+set.length;
    var nx=set[(cur+1)%set.length]; if(nx){(new Image()).src=nx.dataset.full}
  }
  function open(t){set=visible();cur=set.indexOf(t);lb.classList.add('open');document.body.style.overflow='hidden';show(cur);$('.x',lb).focus()}
  function close(){lb.classList.remove('open');document.body.style.overflow='';lbImg.removeAttribute('src')}
  tiles.forEach(function(t){if(!t.hasAttribute('data-video'))t.addEventListener('click',function(){open(t)})});
  $('.x',lb).addEventListener('click',close);
  $('.p',lb).addEventListener('click',function(){show(cur-1)});
  $('.n',lb).addEventListener('click',function(){show(cur+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open'))return;
    if(e.key==='Escape')close(); else if(e.key==='ArrowLeft')show(cur-1); else if(e.key==='ArrowRight')show(cur+1);
  });
  var sx=null; lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));sx=null});

  // hero video: použije se automaticky, jakmile je v media/hero.mp4
  var hm=$('.hero-media');
  if(hm && window.fetch && location.protocol.indexOf('http')===0){
    fetch('media/hero.mp4',{method:'HEAD'}).then(function(r){
      if(!r.ok)return;
      var v=document.createElement('video');
      v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
      v.poster=$('img',hm).currentSrc||'';
      var s=document.createElement('source');s.src='media/hero.mp4';s.type='video/mp4';v.appendChild(s);
      v.addEventListener('canplay',function(){hm.appendChild(v);v.play()},{once:true});
    }).catch(function(){});
  }
})();
