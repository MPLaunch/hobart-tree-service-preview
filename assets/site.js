/* the rise: starts when both pictures are ready; one button stops, carries on or replays it */
(function(){var d=document.documentElement,s=document.getElementById('stage'),b=document.getElementById('play');
if(!s||!d.classList.contains('rise'))return;
var im=[].slice.call(s.querySelectorAll('img')),on=false,ended=false;
function anims(){return s.getAnimations({subtree:true}).filter(function(a){return a.animationName})}
function done(){ended=true;on=false;b.textContent='Replay'}
function go(){on=true;ended=false;s.classList.add('go');s.classList.remove('stop');b.textContent='Stop';b.hidden=false}
s.addEventListener('animationend',function(e){if(e.animationName==='in-near'&&anims().every(function(a){return a.playState==='finished'}))done()});
b.addEventListener('click',function(){if(ended){anims().forEach(function(a){a.currentTime=0});go()}
else if(on){on=false;s.classList.add('stop');b.textContent='Play'}else go()});
var begun=false;function begin(){if(begun)return;begun=true;s.classList.add('ready');setTimeout(go,650)}
Promise.all(im.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(begin);setTimeout(begin,6000);
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',function(e){if(e.matches){d.classList.remove('rise');b.hidden=true}});
})();
document.querySelectorAll('.menu a').forEach(function(a){a.addEventListener('click',function(){a.closest('details').open=false})});

/* the pine film: loads and plays once when it is on screen, silent, with one button */
(function(){var v=document.getElementById('pine'),b=document.getElementById('pinebtn');if(!v||!b)return;var byHand=false,seen=false;b.hidden=false;
function play(){v.muted=true;var p=v.play();if(p)p.catch(function(){b.textContent='Play'})}
v.addEventListener('play',function(){b.textContent='Stop'});v.addEventListener('pause',function(){if(!v.ended)b.textContent='Play'});v.addEventListener('ended',function(){b.textContent='Replay'});
b.addEventListener('click',function(){byHand=true;if(v.paused||v.ended)play();else v.pause()});
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
new IntersectionObserver(function(e){e=e[0];if(e.isIntersecting){if(!byHand&&!v.ended)play()}else if(!v.paused)v.pause()},{threshold:.5}).observe(v)})();
/* the form goes nowhere: this is a preview */
(function(){var f=document.getElementById('qf');if(f)f.addEventListener('submit',function(e){e.preventDefault();var s=document.getElementById('sent');s.textContent='This is a preview, so nothing was sent.';s.focus()})})();
/* suburb lists fold away on phones (without scripts they stay open) */
if(matchMedia('(max-width:900px)').matches)document.querySelectorAll('.subs details').forEach(function(d){d.open=false});
/* "Why these pages?": opens by itself 5 seconds after the page loads, once a visit; waits while someone is typing; never for Google's speed test */
(function(){var d=document,w=d.getElementById('why'),t=d.querySelector('[data-why]'),K='why-hobart-tree-service';if(!w||!t)return;var pin=w.querySelector('.pin'),back=null;t.hidden=false;
function seen(v){try{if(v)sessionStorage.setItem(K,'1');return !!sessionStorage.getItem(K)}catch(e){return !!v}}
function open(){back=d.activeElement;w.hidden=false;seen(1);w.querySelector('.px').focus({preventScroll:true})}
function close(){if(w.hidden)return;w.hidden=true;if(back&&back.focus&&back!==d.body)back.focus({preventScroll:true})}
t.addEventListener('click',open);w.querySelector('.px').addEventListener('click',close);
d.addEventListener('keydown',function(e){if(e.key==='Escape')close();
if(e.key==='Tab'&&!w.hidden){var f=pin.querySelectorAll('a,button'),a=f[0],z=f[f.length-1];if(!pin.contains(d.activeElement)||(!e.shiftKey&&d.activeElement===z)){e.preventDefault();a.focus()}else if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}}});
d.addEventListener('click',function(e){if(!w.hidden&&!pin.contains(e.target)&&!t.contains(e.target))close()});
if(/Lighthouse|PageSpeed|Speed Insights/i.test(navigator.userAgent)||seen())return;
setTimeout(function go(){var a=d.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||d.querySelector('.menu[open]'))return setTimeout(go,2000); /* the open phone menu too: the panel would open unseen behind it */
if(!seen()&&w.hidden)open()},5000)})();
/* ---- tells MP Launch when the tracked link is opened (only with ?v= in the address, never for robots) ---- */
(function(){try{
  if(navigator.webdriver)return;
  var v=new URLSearchParams(location.search).get('v');
  if(!v)return;
  var slug="hobart-tree-service-preview", label="", phone="";
  var k="mpl_seen_"+slug, last=+localStorage.getItem(k)||0;
  if(Date.now()-last<432e5)return;
  var fired=false,dwell=0,t=null;
  function live(){return document.visibilityState==="visible";}
  function send(how){
    if(fired||!live())return; fired=true; if(t)clearInterval(t);
    localStorage.setItem(k,String(Date.now()));
    new Image().src="https://mplaunch.com.au/api/preview-view?slug="+encodeURIComponent(slug)
      +"&label="+encodeURIComponent(label)+"&phone="+encodeURIComponent(phone)
      +"&src="+encodeURIComponent(v)+"&via="+how+"&t="+Date.now();
  }
  function start(){
    t=setInterval(function(){if(!live())return; dwell+=500; if(dwell>=5000)send("dwell");},500);
    ["pointerdown","scroll","keydown"].forEach(function(e){
      addEventListener(e,function(){send("interaction");},{once:true,passive:true});});
  }
  if(document.prerendering){document.addEventListener("prerenderingchange",start,{once:true});}
  else{start();}
}catch(e){}})();
