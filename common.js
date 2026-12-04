(function(){
'use strict';
var B=document.body,PART=B.getAttribute('data-part'),NEXT=B.getAttribute('data-next'),FINAL=B.getAttribute('data-final')==='1';
var START=Date.now(),BUSY=false;
function $(i){return document.getElementById(i)}
function rnd(n){var a=new Uint8Array(n);(window.crypto||window.msCrypto).getRandomValues(a);return Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}
// 端末ごとの番号（名前ではありません）。パート1〜3の回答を、あとでつなげるためだけに使います。
var PID;try{PID=localStorage.getItem('ug_pid');if(!PID){PID=rnd(6);localStorage.setItem('ug_pid',PID)}}catch(e){PID=rnd(6)}
var SUBID=rnd(8);
// 何回目か（端末に覚えておき、全ページで共通。名前ではありません）
var ROUND=null;try{var rv=localStorage.getItem('ug_round');if(rv!==null&&rv!=='')ROUND=Number(rv)}catch(e){}
(function(){
  var box=$('roundbox');if(!box)return;
  var n=Number((window.NBR_PUBLIC||{}).ROUNDS)||5;if(n<1)n=1;if(n>10)n=10;
  if(ROUND!==null&&!(ROUND>=0&&ROUND<n))ROUND=null;
  var h='<div class="q" id="roundq"><p class="t">今回は、何回目の記録ですか。</p><div class="chips">';
  for(var i=0;i<n;i++)h+='<label class="chip'+(ROUND===i?' on':'')+'"><input type="radio" name="round" value="'+i+'"'+(ROUND===i?' checked':'')+'><span>'+(i+1)+'回目</span></label>';
  h+='</div><p class="hint" style="margin:8px 0 0">同じ内容を何度か試すときに、回ごとに分けて集めるための選択です。はじめての人は「1回目」です。</p></div>';
  box.innerHTML=h;
  box.addEventListener('change',function(e){var t=e.target;if(t.name==='round'){ROUND=Number(t.value);try{localStorage.setItem('ug_round',String(ROUND))}catch(x){}var er=document.getElementById('err');if(er&&/何回目/.test(er.textContent))er.textContent=''}});
})();
// 動画（設定されているときだけ表示）
(function(){var v=(window.NBR_PUBLIC||{}).VIDEOS||{};document.querySelectorAll('[data-video]').forEach(function(el){var id=v[el.getAttribute('data-video')];if(!id||!/^[A-Za-z0-9_-]{6,20}$/.test(id)){el.parentNode.removeChild(el);return}
 el.innerHTML='<div class="vbox"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?rel=0" title="動画" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="vlink"><a href="https://youtu.be/'+id+'" target="_blank" rel="noopener">動画が表示されない時は、YouTubeで開く</a></p>'})})();
document.addEventListener('change',function(e){var t=e.target;if(t.type==='radio'){document.querySelectorAll('input[name="'+t.name+'"]').forEach(function(r){r.parentNode.classList.toggle('on',r.checked)})}});
document.addEventListener('click',function(e){var n=e.target.getAttribute&&e.target.getAttribute('data-n');if(n){document.querySelectorAll('input[name="'+n+'"]').forEach(function(r){r.checked=false;r.parentNode.classList.remove('on')})}});
function collect(){
  var a={},t={};
  document.querySelectorAll('[data-pick]').forEach(function(g){var k=g.getAttribute('data-pick');var c=g.querySelector('input:checked');a[k]=c?Number(c.value):null});
  document.querySelectorAll('textarea[data-k]').forEach(function(x){t[x.getAttribute('data-k')]=x.value});
  return {a:a,t:t};
}
function any(p){var k;for(k in p.a)if(p.a[k]!==null)return true;for(k in p.t)if(p.t[k].trim())return true;return false}
function goNext(){if(NEXT)location.href=NEXT}
if(!$('go'))return;
var HP=document.createElement('input');HP.type='text';HP.tabIndex=-1;HP.autocomplete='off';HP.setAttribute('aria-hidden','true');HP.className='hp';HP.name='website';document.querySelector('.wrap').appendChild(HP);
var go=$('go');
go.addEventListener('click',function(){
  if(BUSY)return;$('err').textContent='';
  var c=collect();
  if(!any(c)){if(FINAL){$('err').textContent='どれか一つでも、答えてから送信してください。';return}goNext();return}
  if(ROUND===null&&$('roundbox')){$('err').textContent='先に、上の「何回目の記録ですか」を選んでください。';var rq=$('roundq');if(rq&&rq.scrollIntoView)rq.scrollIntoView({behavior:'smooth',block:'center'});return}
  var cfg=window.NBR_PUBLIC||{};
  if(!cfg.GAS_URL){$('err').textContent='送信先の設定（config.js の GAS_URL）が、まだ入っていません。';return}
  BUSY=true;go.disabled=true;var lab=go.textContent;go.textContent='送信中…';
  fetch(cfg.GAS_URL,{method:'POST',body:JSON.stringify({action:'submit',part:PART,id:SUBID,pid:PID,round:ROUND,hp:HP.value,elapsed:Date.now()-START,a:c.a,t:c.t,ver:1})})
   .then(function(r){return r.json()})
   .then(function(j){
     if(!j.ok)throw new Error(j.error||'送信できませんでした');
     SUBID=rnd(8);
     if(FINAL){document.querySelector('.wrap').innerHTML='<div style="text-align:center;padding:40px 0"><h1 style="font-size:1.5rem">ありがとうございました</h1><p>いただいた言葉は、次の勉強会づくりの手がかりにします。</p><p class="lead">このページは、閉じて大丈夫です。</p></div>';window.scrollTo(0,0)}
     else goNext();
   })
   .catch(function(e){$('err').textContent='送信できませんでした。通信を確認して、もう一度押してください。'+(NEXT?'（うまくいかない時は、下の「答えずに、次へ進む」でも大丈夫です）':'')+'  ['+(e.message||e)+']';go.disabled=false;go.textContent=lab;BUSY=false});
});
})();
