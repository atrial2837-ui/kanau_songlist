import{a as G,b as it}from"./chunk-H3AHRYSK.js";import{a as Ut}from"./chunk-LXYT6HRB.js";import{e as C}from"./chunk-G6X6HETF.js";import{D,F as Yt,H as T,I as at,K as Dt,Q as x,a as i,b as Bt,c as w}from"./chunk-DVXVOGSO.js";var $t="kanau-watch-history-v1",Ot=0;function Me(){try{return JSON.parse(localStorage.getItem($t)||"[]")}catch{return[]}}function ss(){try{localStorage.removeItem($t)}catch{}}function xt(t,e){if(!(!t?.url||e<10))try{let s=Me().filter(a=>a.url!==t.url);s.unshift({url:t.url,title:t.title||"",t:Math.max(0,Math.floor(e)),isMv:!!t.isMv,channel:t.channel??null,index:t.index??null,date:t.date??null,updatedAt:Date.now()}),localStorage.setItem($t,JSON.stringify(s.slice(0,10)))}catch{}}function jt(t,e){let s=Date.now();s-Ot<5e3||(Ot=s,xt(t,e))}var Ft=/\b\d+:\d{2}(?::\d{2})?\b/g;function rt(t){let s=String(t||"").normalize("NFKC").match(/(\d+):(\d{2}):(\d{2})|(\d+):(\d{2})/);return s?s[1]!==void 0?parseInt(s[1])*3600+parseInt(s[2])*60+parseInt(s[3]):parseInt(s[4])*60+parseInt(s[5]):null}function zt(t){let e=String(t||"").normalize("NFKC").trim();if(!e)return null;let s=e.match(Ft)||[];if(!s.length)return null;let a=Ee(e);if(!a)return null;let{title:n,artist:r}=Ce(a);return n?{start:s[0].trim(),title:n,artist:r,end:s.length>1?s[s.length-1].trim():"",raw:a}:null}function Ee(t){return String(t||"").replace(Ft," ").replace(/https?:\/\/\S+/gi," ").replace(/\\+\s*$/g,"").replace(/^\s*(?:\d+[\).．、:]|[#＃]\d+|[・\-*＊•▶▷♪♫🎵🎶]+)\s*/u,"").replace(/^[\s　\[\]【】()（）<>＜＞「」『』"'`]+|[\s　\[\]【】()（）<>＜＞「」『』"'`]+$/g,"").replace(/\s*(?:[-–—~〜→⇒>|｜]{2,}|[|｜])\s*$/g,"").replace(/[ \t　]+/g," ").trim()}function St(t){return String(t||"").replace(/^[\s　\[\]【】()（）<>＜＞「」『』"'`・\-*＊•▶▷♪♫🎵🎶]+/u,"").replace(/[\s　\[\]【】()（）<>＜＞「」『』"'`]+$/g,"").trim()}function Ce(t){let e=St(t);if(!e)return{title:"",artist:""};let s=[/^(.+?)\s*(?:\/|／)\s*(.+)$/,/^(.+?)\s+(?:by|BY|By)\s+(.+)$/,/^(.+?)\s*(?:-|－|–|—|~|〜|｜|\|)\s*(.+)$/,/^(.+?)\s+(?:covered\s+by|cover\s+by|歌[:：])\s+(.+)$/i];for(let a of s){let n=e.match(a);if(!n)continue;let r=St(n[1]),l=St(n[2]);if(r&&l)return{title:r,artist:l}}return{title:e,artist:""}}function U(t){return(t||"").toLowerCase().replace(/[\s　]/g,"").replace(/[！-～]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/[⧸／]/g,"/").replace(/[・｡。、，,．.！!？?「」『』【】（）()]/g,"")}function Wt(t,e,s){let a=U(t),n=U(e),r=-1,l=0;for(let d=0;d<s.length;d++){let u=U(s[d].title),v=U(s[d].artist),o=0;u===a?o+=80:a.length>1&&(u.includes(a)||a.includes(u))&&(o+=40),n&&v===n?o+=20:n&&n.length>1&&(v.includes(n)||n.includes(v))&&(o+=10),o>l&&(l=o,r=d)}if(l<40&&n)for(let d=0;d<s.length;d++){let u=U(s[d].title),v=U(s[d].artist),o=0;u===n?o+=70:n.length>1&&(u.includes(n)||n.includes(u))&&(o+=35),v&&v===a?o+=20:a.length>1&&(v.includes(a)||a.includes(v))&&(o+=10),o>l&&(l=o,r=d)}return l>=40?r:-1}async function Gt(t,e){let s=await fetch(`/api/timestamps/${encodeURIComponent(t)}/${e}`);return s.ok?(await s.json()).items||[]:null}async function _t(t,e,{songIndex:s,timeSeconds:a,submitterNote:n}){let r=await fetch(`/api/timestamps/${encodeURIComponent(t)}/${e}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({songIndex:s,timeSeconds:a,submitterNote:n})});return r.ok?{ok:!0}:{ok:!1,error:(await r.json().catch(()=>({}))).error||r.statusText}}function A(t){let e=Math.floor(t),s=Math.floor(e/3600),a=Math.floor(e%3600/60),n=e%60;return s>0?`${s}:${String(a).padStart(2,"0")}:${String(n).padStart(2,"0")}`:`${a}:${String(n).padStart(2,"0")}`}function Kt(t){return`kanau-ts-${t.channel||""}-${t.index||""}`}function K(t){try{return JSON.parse(localStorage.getItem(Kt(t))||"null")||{}}catch{return{}}}function pt(t,e){try{localStorage.setItem(Kt(t),JSON.stringify(e))}catch{}}function Qt(t,e,s,a,n){let r=e===a,l=s[e],d=n[e]||(t.t!=null?[{timeSeconds:t.t,note:null}]:[]),u=d[0]||null,v;u?v=`<button class="sv-cts-main" data-idx="${e}" data-action="cts-seek" data-cts-seconds="${u.timeSeconds}" title="\u3053\u306E\u66F2\u306E\u982D\uFF08${w(A(u.timeSeconds))}\uFF09\u3078\u79FB\u52D5">${w(A(u.timeSeconds))}</button>`:l!=null?v=`<button class="sv-ts-badge" data-idx="${e}" data-action="seek" title="\u81EA\u5206\u306E\u30E1\u30E2\uFF08${w(A(l))}\uFF09\u3078\u79FB\u52D5">${w(A(l))}</button>`:v='<span class="sv-cts-main is-empty" aria-hidden="true">\u2013</span>';let o=u&&l!=null?`<button class="sv-ts-badge is-memo" data-idx="${e}" data-action="seek" title="\u81EA\u5206\u306E\u30E1\u30E2\uFF08${w(A(l))}\uFF09\u3078\u79FB\u52D5">${w(A(l))}</button>`:"",h=l!=null?`<button class="sv-ts-del" data-idx="${e}" data-action="del-ts" aria-label="\u81EA\u5206\u306E\u30E1\u30E2\u3092\u524A\u9664">${x("close")}</button>`:"",c=d.slice(1).map(m=>`<button class="sv-cts-badge" data-idx="${e}" data-action="cts-seek" data-cts-seconds="${m.timeSeconds}" title="\u5225\u5019\u88DC: ${w(A(m.timeSeconds))}">${w(A(m.timeSeconds))}</button>`).join(""),b=c?`<div class="sv-cts-row">${c}</div>`:"";return`<div class="sv-song${r?" is-current":""}" data-idx="${e}">
    <span class="sv-song-num">${e+1}</span>
    <div class="sv-song-lead">${v}</div>
    <div class="sv-song-info">
      <span class="sv-song-title" title="${w(t.title)}">${w(t.title)}</span>
      <span class="sv-song-artist" title="${w(t.artist)}">${w(t.artist)}</span>
    </div>
    <div class="sv-song-actions">${o}${h}<button class="sv-ts-set" data-idx="${e}" data-action="set-ts" title="\u73FE\u5728\u306E\u518D\u751F\u6642\u523B\u3092\u81EA\u5206\u7528\u306B\u30E1\u30E2\u3059\u308B">${x("time")}</button><button class="sv-cts-propose" data-idx="${e}" data-action="cts-propose" type="button" title="\u3053\u306E\u66F2\u306E\u6B63\u3057\u3044\u958B\u59CB\u6642\u523B\u3092\u63D0\u6848\u3059\u308B" aria-label="\u958B\u59CB\u6642\u523B\u3092\u63D0\u6848">${x("plus")}</button></div>
    ${b}
  </div>`}function Jt({getCurrentTime:t,getCommunityTs:e}){function s(r,l,d){i("#sv-cts-modal")?.remove();let u=t()??0,v=A(Math.floor(u)),o=document.createElement("div");o.id="sv-cts-modal",o.className="sv-cts-modal-overlay",o.innerHTML=`
    <div class="sv-cts-modal-box" role="dialog" aria-modal="true" aria-label="\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u3092\u63D0\u6848">
      <div class="sv-cts-modal-head">
        <span class="sv-cts-modal-title">\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u3092\u63D0\u6848</span>
        <button class="sv-cts-modal-close" type="button" aria-label="\u9589\u3058\u308B">${x("close")}</button>
      </div>
      <p class="sv-cts-modal-song">${w(d)}</p>
      <label class="sv-cts-modal-label">
        \u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\uFF08MM:SS \u307E\u305F\u306F H:MM:SS\uFF09
        <input class="sv-cts-modal-input" id="sv-cts-ts-input" type="text" value="${w(v)}" placeholder="0:00" autocomplete="off">
      </label>
      <label class="sv-cts-modal-label">
        \u30B3\u30E1\u30F3\u30C8\uFF08\u4EFB\u610F\u30FB200\u6587\u5B57\u4EE5\u5185\uFF09
        <input class="sv-cts-modal-input" id="sv-cts-note-input" type="text" maxlength="200" placeholder="">
      </label>
      <p class="sv-cts-modal-hint">\u63D0\u6848\u306F\u7BA1\u7406\u8005\u306E\u5BE9\u67FB\u5F8C\u306B\u516C\u958B\u3055\u308C\u307E\u3059\u3002</p>
      <div class="sv-cts-modal-btns">
        <button class="sv-cts-modal-submit" id="sv-cts-submit" type="button">\u63D0\u6848\u3059\u308B</button>
        <button class="sv-cts-modal-cancel" type="button">\u30AD\u30E3\u30F3\u30BB\u30EB</button>
      </div>
      <p class="sv-cts-modal-status" id="sv-cts-status" hidden></p>
    </div>
  `,document.body.appendChild(o);let h=()=>o.remove();o.querySelector(".sv-cts-modal-close").addEventListener("click",h),o.querySelector(".sv-cts-modal-cancel").addEventListener("click",h),o.addEventListener("click",c=>{c.target===o&&h()}),o.querySelector("#sv-cts-submit").addEventListener("click",async()=>{let c=o.querySelector("#sv-cts-ts-input").value.trim(),b=o.querySelector("#sv-cts-note-input").value.trim()||null,m=rt(c),p=o.querySelector("#sv-cts-status");if(m===null){p.textContent="\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u306E\u5F62\u5F0F\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093\uFF08\u4F8B: 1:23 \u307E\u305F\u306F 1:23:45\uFF09",p.className="sv-cts-modal-status error",p.hidden=!1;return}let f=o.querySelector("#sv-cts-submit");f.disabled=!0,f.textContent="\u9001\u4FE1\u4E2D\u2026";try{let $=await _t(r.channel,r.index,{songIndex:l,timeSeconds:m,submitterNote:b});$.ok?(p.textContent="\u63D0\u6848\u3092\u9001\u4FE1\u3057\u307E\u3057\u305F\uFF01\u5BE9\u67FB\u5F8C\u306B\u516C\u958B\u3055\u308C\u307E\u3059\u3002",p.className="sv-cts-modal-status success",p.hidden=!1,f.hidden=!0,o.querySelector(".sv-cts-modal-cancel").textContent="\u9589\u3058\u308B"):(p.textContent=`\u9001\u4FE1\u306B\u5931\u6557\u3057\u307E\u3057\u305F: ${$.error}`,p.className="sv-cts-modal-status error",p.hidden=!1,f.disabled=!1,f.textContent="\u63D0\u6848\u3059\u308B")}catch($){p.textContent=`\u9001\u4FE1\u306B\u5931\u6557\u3057\u307E\u3057\u305F: ${$.message}`,p.className="sv-cts-modal-status error",p.hidden=!1,f.disabled=!1,f.textContent="\u63D0\u6848\u3059\u308B"}}),setTimeout(()=>o.querySelector("#sv-cts-ts-input")?.focus(),50),document.addEventListener("keydown",function c(b){b.key==="Escape"&&(h(),document.removeEventListener("keydown",c))})}function a(r){let l=i("#sv-cts-bulk-btn");if(!l||!r?.songs?.length)return;let u=Object.keys(e()).length>=r.songs.length;l.textContent=u?"\u4FEE\u6B63\u7533\u8ACB":"\u30BB\u30C8\u30EA\u767B\u9332",l.hidden=!1}function n(r){i("#sv-bulk-modal")?.remove();let l=e(),d=K(r),o=Object.keys(e()).length>=r.songs.length,h=r.songs.map((m,p)=>{let f=d[p]!=null?A(d[p]):"",$=l[p]?.[0]?.timeSeconds!=null?A(l[p][0].timeSeconds):"",k=f||$;return`
      <div class="sv-bulk-row" data-idx="${p}">
        <span class="sv-bulk-num">${p+1}</span>
        <span class="sv-bulk-title" title="${w(m.title)}">${w(m.title)}</span>
        <input class="sv-bulk-ts-input" type="text" value="${w(k)}"
          placeholder="0:00" autocomplete="off" data-bulk-ts-idx="${p}">
        <button class="sv-bulk-ts-now" type="button" title="\u73FE\u5728\u6642\u523B\u3092\u5165\u529B" data-bulk-now="${p}">${x("time")}</button>
      </div>`}).join(""),c=document.createElement("div");c.id="sv-bulk-modal",c.className="sv-cts-modal-overlay",c.innerHTML=`
    <div class="sv-cts-modal-box sv-bulk-modal-box" role="dialog" aria-modal="true"
      aria-label="${o?"\u4FEE\u6B63\u7533\u8ACB":"\u30BB\u30C8\u30EA\u767B\u9332"}">
      <div class="sv-cts-modal-head">
        <span class="sv-cts-modal-title">${o?"\u4FEE\u6B63\u7533\u8ACB":"\u30BB\u30C8\u30EA\u767B\u9332"}</span>
        <button class="sv-cts-modal-close" type="button" aria-label="\u9589\u3058\u308B">${x("close")}</button>
      </div>
      <details class="sv-paste-area">
        <summary class="sv-paste-summary">\u914D\u4FE1\u30B3\u30E1\u30F3\u30C8\u304B\u3089\u4E00\u62EC\u5165\u529B</summary>
        <textarea class="sv-paste-textarea" placeholder="\u914D\u4FE1\u306E\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u30B3\u30E1\u30F3\u30C8\u3092\u8CBC\u308A\u4ED8\u3051&#10;\u4F8B: 23:16\u3000\u5FAE\u304B\u306A\u30AB\u30AA\u30EA / Perfume\u300027:58"></textarea>
        <div class="sv-paste-btns">
          <button class="sv-paste-apply btn ghost" type="button">\u89E3\u6790\u3057\u3066\u5165\u529B</button>
          <span class="sv-paste-result" hidden></span>
        </div>
      </details>
      <p class="sv-bulk-hint">\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u3092\u5165\u529B\u3057\u3066\u4E00\u62EC\u7533\u8ACB\u3067\u304D\u307E\u3059\u3002\u7A7A\u6B04\u306E\u66F2\u306F\u30B9\u30AD\u30C3\u30D7\u3055\u308C\u307E\u3059\u3002</p>
      <div class="sv-bulk-rows">${h}</div>
      <label class="sv-cts-modal-label" style="margin-top:10px">
        \u5171\u901A\u30B3\u30E1\u30F3\u30C8\uFF08\u4EFB\u610F\u30FB200\u6587\u5B57\u4EE5\u5185\uFF09
        <input class="sv-cts-modal-input" id="sv-bulk-note" type="text" maxlength="200" placeholder="">
      </label>
      <p class="sv-cts-modal-hint">\u63D0\u6848\u306F\u7BA1\u7406\u8005\u306E\u5BE9\u67FB\u5F8C\u306B\u516C\u958B\u3055\u308C\u307E\u3059\u3002</p>
      <div class="sv-cts-modal-btns">
        <button class="sv-cts-modal-submit" id="sv-bulk-submit" type="button">\u4E00\u62EC\u7533\u8ACB\u3059\u308B</button>
        <button class="sv-cts-modal-cancel" type="button">\u30AD\u30E3\u30F3\u30BB\u30EB</button>
      </div>
      <p class="sv-cts-modal-status" id="sv-bulk-status" hidden></p>
    </div>
  `,document.body.appendChild(c);let b=()=>c.remove();c.querySelector(".sv-cts-modal-close").addEventListener("click",b),c.querySelector(".sv-cts-modal-cancel").addEventListener("click",b),c.addEventListener("click",m=>{m.target===c&&b()}),c.querySelector(".sv-paste-apply").addEventListener("click",()=>{let p=(c.querySelector(".sv-paste-textarea")?.value||"").split(`
`).map(k=>k.trim()).filter(Boolean),f=0;for(let k of p){let E=zt(k);if(!E)continue;let g=Wt(E.title,E.artist,r.songs);if(g>=0){let _=c.querySelector(`[data-bulk-ts-idx="${g}"]`);_&&(_.value=E.start,f++)}}let $=c.querySelector(".sv-paste-result");$&&($.textContent=f>0?`${p.length}\u884C\u3092\u89E3\u6790 \u2192 ${f}\u66F2\u306B\u5165\u529B\u3057\u307E\u3057\u305F`:"\u4E00\u81F4\u3059\u308B\u66F2\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F",$.hidden=!1)}),c.querySelector(".sv-bulk-rows").addEventListener("click",m=>{let p=m.target.closest("[data-bulk-now]");if(!p)return;let f=parseInt(p.dataset.bulkNow,10),$=t();if($!=null){let k=c.querySelector(`[data-bulk-ts-idx="${f}"]`);k&&(k.value=A(Math.floor($)))}}),c.querySelector("#sv-bulk-submit").addEventListener("click",async()=>{let m=c.querySelector("#sv-bulk-note").value.trim()||null,p=c.querySelector("#sv-bulk-status"),f=c.querySelector("#sv-bulk-submit"),$=[];if(c.querySelectorAll("[data-bulk-ts-idx]").forEach(g=>{let _=parseInt(g.dataset.bulkTsIdx,10),M=rt(g.value.trim());M!==null&&$.push({songIndex:_,timeSeconds:M})}),!$.length){p.textContent="\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u304C1\u3064\u3082\u5165\u529B\u3055\u308C\u3066\u3044\u307E\u305B\u3093",p.className="sv-cts-modal-status error",p.hidden=!1;return}f.disabled=!0,f.textContent=`\u7533\u8ACB\u4E2D\u2026 (0/${$.length})`,p.hidden=!0;let k=0,E=0;await Promise.all($.map(async g=>{try{(await _t(r.channel,r.index,{songIndex:g.songIndex,timeSeconds:g.timeSeconds,submitterNote:m})).ok?k++:E++}catch{E++}f.textContent=`\u7533\u8ACB\u4E2D\u2026 (${k+E}/${$.length})`})),E===0?(p.textContent=`${k}\u66F2\u5206\u306E\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u3092\u7533\u8ACB\u3057\u307E\u3057\u305F\uFF01\u5BE9\u67FB\u5F8C\u306B\u516C\u958B\u3055\u308C\u307E\u3059\u3002`,p.className="sv-cts-modal-status success",f.hidden=!0,c.querySelector(".sv-cts-modal-cancel").textContent="\u9589\u3058\u308B"):(p.textContent=`${k}\u4EF6\u6210\u529F / ${E}\u4EF6\u5931\u6557\u3002\u5931\u6557\u5206\u3092\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002`,p.className="sv-cts-modal-status error",f.disabled=!1,f.textContent="\u4E00\u62EC\u7533\u8ACB\u3059\u308B"),p.hidden=!1}),document.addEventListener("keydown",function m(p){p.key==="Escape"&&(b(),document.removeEventListener("keydown",m))})}return{showProposeModal:s,showBulkProposeModal:n,updateBulkBtn:a}}function kt(t,e=0){let s=String(t||""),a=T(s);if(!a)return s;let n=Math.max(0,Math.floor(Number(e)||0));return`https://www.youtube.com/watch?v=${a}${n>0?`&t=${n}s`:""}`}function Tt(t,e=0,s={}){if(!t)return"";let a=G(),n=new URLSearchParams,r=a.channel||C.channel;return r&&r!=="new"&&n.set("ch",r),n.set("v",t),s.includeTime!==!1&&e>5&&n.set("t",String(Math.floor(e))),`${location.origin}${location.pathname}?${n}`}function Xt({getCurrentTime:t}){function e(){if(i("#sv-share-modal"))return;let a=document.createElement("div");a.id="sv-share-modal",a.hidden=!0,a.innerHTML=`
    <div class="sv-share-backdrop"></div>
    <div class="sv-share-dialog" role="dialog" aria-modal="true" aria-label="\u52D5\u753B\u3092\u5171\u6709">
      <div class="sv-share-head">
        <span class="sv-share-head-icon">${x("heart")}</span>
        <span class="sv-share-head-title">\u3053\u306E\u6B4C\u67A0\u3092\u304A\u3059\u305D\u308F\u3051</span>
        <button class="sv-share-close" id="sv-share-close" type="button" aria-label="\u9589\u3058\u308B">${x("close")}</button>
      </div>
      <div class="sv-share-charm" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <div class="sv-share-video">
        <span class="sv-share-video-icon">${x("music")}</span>
        <span class="sv-share-video-title" id="sv-share-video-title"></span>
      </div>
      <label class="sv-share-ts" id="sv-share-ts-row">
        <input type="checkbox" id="sv-share-ts-check">
        <span class="sv-share-ts-toggle" aria-hidden="true"></span>
        <span class="sv-share-ts-text"><strong id="sv-share-ts-label">0:00</strong> \u304B\u3089\u8074\u3044\u3066\u3082\u3089\u3046</span>
      </label>
      <div class="sv-share-url-row">
        <input class="sv-share-url" id="sv-share-url" type="text" readonly aria-label="\u5171\u6709\u30EA\u30F3\u30AF">
        <button class="sv-share-copy" id="sv-share-copy" type="button">\u30EA\u30F3\u30AF\u3092\u30B3\u30D4\u30FC</button>
      </div>
      <div class="sv-share-sns">
        <a class="sv-share-sns-btn sv-share-x" id="sv-share-x" href="#" target="_blank" rel="noopener">X\u306B\u306E\u305B\u308B</a>
        <a class="sv-share-sns-btn sv-share-line" id="sv-share-line" href="#" target="_blank" rel="noopener">LINE\u3067\u9001\u308B</a>
        <button class="sv-share-sns-btn sv-share-native" id="sv-share-native" type="button" hidden>\u307B\u304B\u306B\u3082\u5171\u6709</button>
      </div>
      <div class="sv-share-foot">\u597D\u304D\u306A\u3068\u3053\u308D\u304B\u3089\u3001\u305D\u3063\u3068\u5C4A\u3051\u3089\u308C\u307E\u3059</div>
    </div>`,document.body.appendChild(a);let n=()=>{a.hidden=!0};a.querySelector(".sv-share-backdrop").addEventListener("click",n),i("#sv-share-close").addEventListener("click",n),document.addEventListener("keydown",d=>{d.key==="Escape"&&!a.hidden&&(d.preventDefault(),d.stopPropagation(),n())},{capture:!0});let r=()=>{let d=a._shareState;if(!d)return;let u=i("#sv-share-ts-check")?.checked&&d.t>0,v=Tt(d.id,d.t,{includeTime:u}),o=i("#sv-share-url");o&&(o.value=v);let h=d.title?`${d.title}`:"\u5922\u5DDD\u304B\u306A\u3046 \u6B4C\u5531\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9",c=i("#sv-share-x");c&&(c.href=`https://twitter.com/intent/tweet?text=${encodeURIComponent(h)}&url=${encodeURIComponent(v)}`);let b=i("#sv-share-line");return b&&(b.href=`https://line.me/R/share?text=${encodeURIComponent(`${h}
${v}`)}`),v};i("#sv-share-ts-check").addEventListener("change",r),a._rebuild=r,i("#sv-share-url").addEventListener("focus",d=>d.target.select()),i("#sv-share-copy").addEventListener("click",async()=>{let d=i("#sv-share-url")?.value;if(!d)return;let u=!1;try{await navigator.clipboard.writeText(d),u=!0}catch{try{i("#sv-share-url").select(),u=document.execCommand("copy")}catch{}}let v=i("#sv-share-copy");v&&(v.textContent=u?"\u30B3\u30D4\u30FC\u3067\u304D\u307E\u3057\u305F":"\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093",v.classList.add("copied"),setTimeout(()=>{v.textContent="\u30EA\u30F3\u30AF\u3092\u30B3\u30D4\u30FC",v.classList.remove("copied")},1600))});let l=i("#sv-share-native");navigator.share&&l&&(l.hidden=!1,l.addEventListener("click",async()=>{let d=a._shareState,u=i("#sv-share-url")?.value;if(u)try{await navigator.share({title:d?.title||"",url:u})}catch{}}))}function s(){let n=i("#stream-viewer")?._currentStream;if(!n?.url)return;let r=T(n.url);if(!r)return;e();let l=i("#sv-share-modal"),d=t(G().t);l._shareState={id:r,t:d,title:n.title||""};let u=i("#sv-share-video-title");u&&(u.textContent=n.title||"(\u30BF\u30A4\u30C8\u30EB\u306A\u3057)");let v=i("#sv-share-ts-row"),o=i("#sv-share-ts-check"),h=i("#sv-share-ts-label");v&&(v.hidden=d<=5),o&&(o.checked=d>5),h&&(h.textContent=A(d)),l._rebuild?.(),l.hidden=!1}return{open:s}}var Zt="kanauViewerQueueCollapsed",te="kanauListRepeat";function ee({openStreamViewer:t}){let e=null,s=!1,a=(c,b,m)=>{e={name:c,items:b,idx:Math.max(0,Math.min(m,b.length-1)),repeat:localStorage.getItem(te)==="1",collapsed:localStorage.getItem(Zt)==="1"}};function n(c,b=0){let m=e?.items?.[c];if(m){e.idx=c,s=!0;try{m.kind==="mv"?t({...m.video,isMv:!0},b):t(m.stream,b)}finally{s=!1}}}function r(c){c?.items?.length&&(a(c.name||"\u30DE\u30A4\u30EA\u30B9\u30C8",c.items,c.idx||0),n(e.idx))}function l(c,b=0,m=0){let p=(c||[]).filter(f=>f?.url).map((f,$)=>f._stream?{kind:"stream",key:f._stream.url||`stream:${$}`,stream:f._stream}:{kind:"mv",key:`mv:${T(f.url)||$}`,video:{...f,isMv:!0}});return p.length?(a("\u97F3\u697D\u30D7\u30EC\u30A4\u30E4\u30FC\u306E\u30AD\u30E5\u30FC",p,b),n(e.idx,m),!0):!1}function d(){return e?.items?.length?(e.idx<e.items.length-1?n(e.idx+1):e.repeat&&n(0),!0):!1}function u(){s||(e=null)}function v(){let c=e;if(!c?.items?.length)return"";let b=m=>m?.kind==="mv"?m.video?.title||"\u52D5\u753B":m?.stream?.title||"\u914D\u4FE1";return`
    <div class="sv-bp-section sv-queue-section${c.collapsed?" is-collapsed":""}">
      <div class="sv-bp-sh sv-queue-head">${x("playlist")} ${w(c.name)}
        <span class="sv-bp-sh-sub">\uFF08${c.idx+1} / ${c.items.length}\uFF09</span>
        <span class="sv-queue-current">${w(b(c.items[c.idx]))}</span>
        <button class="sv-queue-toggle" type="button"
          data-svq-action="toggle" aria-expanded="${!c.collapsed}"
          title="${c.collapsed?"\u30AD\u30E5\u30FC\u3092\u958B\u304F":"\u30AD\u30E5\u30FC\u3092\u9589\u3058\u308B"}">${c.collapsed?"\u958B\u304F":"\u9589\u3058\u308B"}</button>
        <button class="sv-queue-repeat${c.repeat?" is-on":""}" type="button"
          data-svq-action="repeat" aria-pressed="${c.repeat}"
          title="\u30EA\u30B9\u30C8\u30EA\u30D4\u30FC\u30C8\uFF08ON: \u6700\u5F8C\u307E\u3067\u518D\u751F\u3057\u305F\u3089\u5148\u982D\u3078\u623B\u308B\uFF09">${x("repeat")} \u30EA\u30D4\u30FC\u30C8</button>
      </div>
      <div class="sv-queue-list">
        ${c.items.map((m,p)=>{let f=m.kind==="mv"?x("video"):x("calendar"),$=m.kind==="mv"?"\u52D5\u753B":`${D(m.stream?.date)}\u3000\u7B2C${m.stream?.index}\u67A0`;return`<button class="sv-queue-row${p===c.idx?" is-current":""}" type="button"
            data-svq-action="jump" data-svq-idx="${p}">
            <span class="sv-queue-num">${p+1}</span>
            <span class="sv-queue-title">${w(b(m))}</span>
            <span class="sv-queue-meta">${f} ${w($)}</span>
          </button>`}).join("")}
      </div>
    </div>`}function o(c){if(e?.collapsed)return;let b=c?.querySelector?.(".sv-queue-list"),m=b?.querySelector(".sv-queue-row.is-current");b&&m&&(b.scrollTop=Math.max(0,m.offsetTop-b.clientHeight/2))}function h(c){let b=c.target.closest("[data-svq-action]");if(!b||!e)return!1;if(b.dataset.svqAction==="jump"){let m=parseInt(b.dataset.svqIdx,10);return!Number.isNaN(m)&&m!==e.idx&&n(m),!0}if(b.dataset.svqAction==="repeat"){e.repeat=!e.repeat;try{localStorage.setItem(te,e.repeat?"1":"0")}catch{}return b.classList.toggle("is-on",e.repeat),b.setAttribute("aria-pressed",String(e.repeat)),!0}if(b.dataset.svqAction==="toggle"){e.collapsed=!e.collapsed;try{localStorage.setItem(Zt,e.collapsed?"1":"0")}catch{}let m=b.closest(".sv-queue-section");return m&&(m.outerHTML=v()),o(i("#sv-below-player")),!0}return!1}return{playMyList:r,openMusicQueue:l,openAt:n,advance:d,releaseUnlessNavigating:u,sectionHtml:v,afterRender:o,handleClick:h,get current(){return e}}}function se(t,e,s){return t.map((a,n)=>e[n]?.[0]?.timeSeconds??a.t??s[n]??null)}function ne(t,e){let s=-1;return t.forEach((a,n)=>{a==null||a>e||(s<0||a>=t[s])&&(s=n)}),s}var tt="idle",Ie={idle:["embedded","mini"],embedded:["fullscreen","mini","music-bar","idle"],fullscreen:["embedded","idle"],mini:["embedded","idle"],"music-bar":["embedded","idle"]};function Hs(){return tt}function Rs(t){if(!["embedded","fullscreen"].includes(tt)||i("#sv-share-modal")?.hidden===!1||!y)return!1;if(t===" "){try{y.getPlayerState?.()===window.YT?.PlayerState?.PLAYING?y.pauseVideo():y.playVideo()}catch{}return!0}if(t==="ArrowLeft"||t==="ArrowRight"){try{let e=y.getCurrentTime?.()??0;y.seekTo(Math.max(0,e+(t==="ArrowRight"?10:-10)),!0)}catch{}return!0}return!1}function N(t){t!==tt&&(Ie[tt]?.includes(t)||console.warn(`[player] \u4E0D\u6B63\u306A\u30E2\u30FC\u30C9\u9077\u79FB: ${tt} \u2192 ${t}`),tt=t)}var Y=null;function js(t){Y=t}function Fs(t){wt=t}function zs(t){bt=t}function ce(){return window.matchMedia("(max-width: 700px)").matches}function vt(){mt&&(clearInterval(mt),mt=null)}function Pt(){vt(),mt=setInterval(()=>{if(L(),!!S)try{let t=S.getDuration?.()||0,e=S.getCurrentTime?.()||0;P&&jt(P,e);let s=t>0?Math.min(e/t*100,100):0,a=i("#yt-mini-progress-fill");a&&(a.style.width=`${s}%`);let r=S.getPlayerState?.()===window.YT?.PlayerState?.PLAYING,l=i("#yt-mini-play");l&&l.setAttribute("data-playing",r?"1":"0")}catch{}},400)}function nt(){if(vt(),S){try{S.destroy()}catch{}S=null}let t=i("#yt-player-container");t&&(t.innerHTML="")}function Pe(){if(S?.getCurrentTime)try{return S.getCurrentTime()}catch{}return Math.max(0,dt+(Date.now()-Vt)/1e3)}function Z(t=i("#stream-viewer")){return!!t&&(t.classList.contains("sv-minified")||t.classList.contains("sv-music-minified"))}function L(){let t=i("#stream-viewer");if(!Z(t))return;let e=i("#sv-player-wrap"),s=t.classList.contains("sv-music-minified")?document.querySelector("#music-bar .mbar-video-wrap"):document.querySelector("#yt-player-panel .yt-mini-video-wrap");if(!e||!s)return;let a=s.getBoundingClientRect();e.style.left=`${a.left}px`,e.style.top=`${a.top}px`,e.style.width=`${a.width}px`,e.style.height=`${a.height}px`}function Ae(){let t=i("#stream-viewer"),e=t?._currentStream;if(!t||!e||!y)return!1;ve();let s=i("#yt-player-panel");if(!s)return!1;P=e;try{dt=Math.floor(y.getCurrentTime?.()??0)}catch{dt=0}Vt=Date.now();let a=i("#yt-mini-title");a&&(a.textContent=e.title||"");let n=i("#yt-mini-hint");n&&(n.innerHTML=`${x("chevronUp")} \u30BF\u30C3\u30D7\u3057\u3066\u914D\u4FE1\u30D3\u30E5\u30FC\u30EF\u30FC\u3078\u623B\u308B`),s.classList.add("has-stream"),s.hidden=!1,S=y,y=null,t.classList.add("sv-minified"),document.body.classList.add("has-sv-mini"),document.body.style.overflow="",N("mini"),ut(),R(),L(),requestAnimationFrame(L),setTimeout(L,120),setTimeout(L,400),window.addEventListener("resize",L),Pt();try{let r=S.getPlayerState?.();i("#yt-mini-play")?.setAttribute("data-playing",r===window.YT?.PlayerState?.PLAYING?"1":"0")}catch{}return st(i("#yt-mini-vol-slider"),i("#yt-mini-vol-btn"),null,J()),!0}function de(){let t=i("#stream-viewer");if(!t?.classList.contains("sv-minified"))return!1;window.removeEventListener("resize",L),vt(),t.classList.remove("sv-minified"),document.body.classList.remove("has-sv-mini");let e=i("#sv-player-wrap");e&&(e.style.cssText=""),y=S,S=null;let s=i("#yt-player-panel");return s&&(s.hidden=!0),qt(),R(),setTimeout(()=>{i("#sv-close")?.focus({preventScroll:!0})},50),!0}function Ct(){let t=i("#stream-viewer");if(!t?.classList.contains("sv-music-minified"))return!1;window.removeEventListener("resize",L),vt(),t.classList.remove("sv-music-minified"),document.body.classList.remove("has-sv-music");let e=i("#sv-player-wrap");return e&&(e.style.cssText=""),y=S,S=null,qt(),R(),setTimeout(()=>{i("#sv-close")?.focus({preventScroll:!0})},50),!0}function ue(){let t=i("#stream-viewer");if(!t?.classList.contains("sv-music-minified"))return!1;window.removeEventListener("resize",L),vt(),X(),++H,t.classList.remove("sv-music-minified"),document.body.classList.remove("has-sv-music"),t.hidden=!0,t._currentStream=null;let e=i("#sv-player-wrap");return e&&(e.style.cssText="",e.innerHTML=""),nt(),P=null,N("idle"),R(),!0}function Ve(){let t=i("#stream-viewer"),e=t?._currentStream;if(!t||t.hidden||!e?.url)return;let s=At(G().t),a={...e,title:e.title||(e.isMv?"\u52D5\u753B":"\u6B4C\u67A0"),type:e.isMv?e.type||"original":"stream",sub:e.isMv?e.originalArtist||e.character||e.sub||"":`${D(e.date)} \u7B2C${e.index}\u67A0`,_stream:e};if(!y){++H,X(),z=!1,t.classList.remove("sv-fullscreen"),document.body.classList.remove("has-sv-fullscreen"),i("#sv-fullscreen-btn")?.setAttribute("aria-pressed","false"),t.hidden=!0,t._currentStream=null;let d=i("#sv-player-wrap");d&&(d.innerHTML=""),document.body.style.overflow="",P=null,N("idle"),Y.setSidebarHidden(!1),ut(),R(),oe().then(u=>u?.playVideo?.(a,s));return}try{dt=Math.floor(y.getCurrentTime?.()??s)}catch{dt=s}Vt=Date.now(),S=y,y=null,P=null,z=!1,t.classList.remove("sv-fullscreen","sv-minified"),N("music-bar"),t.classList.add("sv-music-minified"),document.body.classList.remove("has-sv-fullscreen","has-sv-mini"),document.body.classList.add("has-sv-music"),document.body.style.overflow="",t.hidden=!1;let n=i("#yt-player-panel");n&&(n.hidden=!0),ut(),R(),L(),requestAnimationFrame(L),setTimeout(L,120),setTimeout(L,400),window.addEventListener("resize",L),Pt();let r=S,l=d=>{if(!(S!==r||!t.classList.contains("sv-music-minified"))){if(!d?.adoptExternalPlayer){Ct();return}d.adoptExternalPlayer(a,r,{restore:Ct,close:ue}),L()}};Q&&i("#music-bar")?l(Q):oe().then(l),L(),requestAnimationFrame(L),setTimeout(L,120),setTimeout(L,400)}function gt(){let t=i("#stream-viewer");if(t?.classList.contains("sv-music-minified"))return ue();if(!t?.classList.contains("sv-minified"))return!1;window.removeEventListener("resize",L),X(),++H,t.classList.remove("sv-minified"),document.body.classList.remove("has-sv-mini"),t.hidden=!0,t._currentStream=null;let e=i("#sv-player-wrap");e&&(e.style.cssText="",e.innerHTML=""),nt();let s=i("#yt-player-panel");return s&&(s.hidden=!0),P=null,N("idle"),Y.setSidebarHidden(!1),R(),!0}var lt=null;function At(t=0){let e=[y,S];for(let s of e)try{let a=s?.getCurrentTime?.();if(Number.isFinite(a))return Math.max(0,Math.floor(a))}catch{}return Math.max(0,Math.floor(Number(t)||0))}function R(){let t=i("#stream-viewer"),s=t&&!t.hidden&&!Z(t)&&t._currentStream?.url?T(t._currentStream.url):"",a=s?At(G().t):0;it({v:s||"",t:a>5?a:0},{replace:!0}),s&&xt(t._currentStream,a),s&&!lt&&(lt=setInterval(R,5e3)),!s&&lt&&(clearInterval(lt),lt=null)}var ae=new URLSearchParams(location.search).get("pl");async function Ws(){if(!ae)return;let t=null;try{let a=ae.replace(/-/g,"+").replace(/_/g,"/"),n=Uint8Array.from(atob(a),r=>r.charCodeAt(0));t=JSON.parse(new TextDecoder().decode(n))}catch{return}if(!t||typeof t.n!="string"||!Array.isArray(t.s))return;let e=t.n.slice(0,60)||"\u5171\u6709\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8",s=t.s.filter(a=>typeof a=="string"&&a.length<100).slice(0,300);if(s.length){if(!confirm(`\u5171\u6709\u3055\u308C\u305F\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u300C${e}\u300D\uFF08${s.length}\u4EF6\uFF09\u3092\u53D6\u308A\u8FBC\u307F\u307E\u3059\u304B\uFF1F`)){it({},{replace:!0});return}try{let a=await import("./chunk-QAGA4T5B.js"),n=a.createPlaylist(e);for(let r of s)a.addStreamToPlaylist(n.id,r);it({tab:"playlists"},{replace:!0}),Y.activateTab("playlists",{updateUrl:!1})}catch{}}}async function Gs(){let t=G();if(!t.v)return!1;let e=t.v,s=t.t;try{await Y.ensureFullData()}catch{}let a=[];C.channelData?.combined&&a.push(C.channelData.combined),Object.values(C.channelData?.channels||{}).forEach(n=>{n&&a.push(n)});for(let n of a){let r=(n.streams||[]).find(l=>T(l.url)===e);if(r)return V(r,s),!0;if((n.streams||[]).some(l=>l.unavailable&&T(l.hiddenUrl)===e))return it({v:"",t:0},{replace:!0}),setTimeout(()=>alert("\u3053\u306E\u914D\u4FE1\u306F\u975E\u516C\u958B\u306B\u306A\u3063\u3066\u3044\u308B\u305F\u3081\u3001\u518D\u751F\u3067\u304D\u307E\u305B\u3093\u3002"),0),!1}try{let l=((await(await fetch("data/music.json")).json())?.videos||[]).find(d=>T(d.url)===e);if(l)return V({url:l.url,title:l.title,isMv:!0},s),!0}catch{}return V({url:`https://www.youtube.com/watch?v=${e}`,title:"",isMv:!0},s),!0}function qe(t,e=0,s=""){let a=T(t);if(!a)return;if(ce()){window.open(kt(t,e),"_blank","noopener");return}{let u=i("#stream-viewer");if(u&&!u.hidden&&!z)if(Z(u))gt();else{++H,u.hidden=!0,u._currentStream=null,y=null;let v=i("#sv-player-wrap");v&&(v.innerHTML=""),document.body.style.overflow="",P=null,bt={},N("idle"),ut(),R()}}fe(),ve();let n=i("#yt-player-container"),r=i("#yt-player-panel");if(!n||!r)return;nt();let l=i("#yt-mini-title");l&&(l.textContent=s||"\u30A4\u30F3\u30E9\u30A4\u30F3\u518D\u751F");let d=i("#yt-mini-hint");d&&(d.innerHTML=P?`${x("chevronUp")} \u30BF\u30C3\u30D7\u3057\u3066\u914D\u4FE1\u30D3\u30E5\u30FC\u30EF\u30FC\u3078\u623B\u308B`:""),r.classList.toggle("has-stream",!!P),r.hidden=!1,N("mini"),be(()=>{let u=document.createElement("div");n.appendChild(u);try{S=new window.YT.Player(u,{videoId:a,width:"100%",height:"100%",playerVars:{autoplay:1,playsinline:1,rel:0,controls:0,disablekb:1,modestbranding:1,...e>0?{start:Math.floor(e)}:{}},events:{onReady:v=>{let o=J();try{v.target.setVolume(o)}catch{}if(st(i("#yt-mini-vol-slider"),i("#yt-mini-vol-btn"),null,o),e>5)try{v.target.seekTo(e,!0)}catch{}Pt()},onStateChange:v=>{let o=v.data===window.YT.PlayerState.PLAYING,h=i("#yt-mini-play");h&&h.setAttribute("data-playing",o?"1":"0")}}})}catch{let o=e>0?`&start=${Math.floor(e)}`:"";n.innerHTML=`<iframe src="https://www.youtube.com/embed/${a}?autoplay=1&playsinline=1${o}" frameborder="0" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe>`}})}function ve(){if(i("#yt-player-panel"))return;let t=document.createElement("div");t.id="yt-player-panel",t.hidden=!0,t.innerHTML=`
    <div class="yt-mini-video-wrap">
      <div id="yt-player-container"></div>
    </div>
    <div class="yt-mini-progress-wrap">
      <div class="yt-mini-progress-bar" id="yt-mini-progress-bar" title="\u30AF\u30EA\u30C3\u30AF\u3067\u30B7\u30FC\u30AF">
        <div class="yt-mini-progress-fill" id="yt-mini-progress-fill"></div>
      </div>
    </div>
    <div class="yt-mini-bar">
      <button class="yt-mini-play-btn" id="yt-mini-play" type="button" data-playing="0" aria-label="\u518D\u751F/\u505C\u6B62">${x("play")}<span class="play-pause-icon">${x("pause")}</span></button>
      <button class="yt-mini-info yt-mini-restore" id="yt-mini-restore" type="button" aria-label="\u914D\u4FE1\u30D3\u30E5\u30FC\u30EF\u30FC\u3078\u623B\u308B">
        <span class="yt-mini-stream-title" id="yt-mini-title">\u30A4\u30F3\u30E9\u30A4\u30F3\u518D\u751F</span>
        <span class="yt-mini-hint" id="yt-mini-hint"></span>
      </button>
      <div class="yt-mini-vol-wrap">
        <button class="vol-btn" id="yt-mini-vol-btn" type="button" aria-label="\u97F3\u91CF">${x("volume")}</button>
        <input class="vol-slider" id="yt-mini-vol-slider" type="range" min="0" max="100" value="100" aria-label="\u97F3\u91CF">
      </div>
      <button id="yt-player-close" type="button" class="yt-mini-close-btn" aria-label="\u9589\u3058\u308B">${x("close")}</button>
    </div>
  `,document.body.appendChild(t),i("#yt-player-close").addEventListener("click",()=>{t.hidden=!0,!gt()&&(nt(),P=null,N("idle"))}),i("#yt-mini-play").addEventListener("click",()=>{if(S)try{S.getPlayerState?.()===window.YT?.PlayerState?.PLAYING?S.pauseVideo():S.playVideo()}catch{}}),i("#yt-mini-restore").addEventListener("click",()=>{de()||P&&V(P,Pe())}),i("#yt-mini-progress-bar").addEventListener("click",a=>{if(!S)return;let r=a.currentTarget.getBoundingClientRect(),l=Math.max(0,Math.min(1,(a.clientX-r.left)/r.width));try{let d=S.getDuration?.()||0;d>0&&S.seekTo(l*d,!0)}catch{}});let e=i("#yt-mini-vol-slider"),s=i("#yt-mini-vol-btn");if(e){let a=J();e.value=a,e.style.setProperty("--pct",`${a}%`),s&&(s.innerHTML=ct(a)),e.addEventListener("input",n=>{let r=parseInt(n.target.value);if(n.target.style.setProperty("--pct",`${r}%`),It(r),s&&(s.innerHTML=ct(r)),S)try{S.setVolume(r)}catch{}})}if(s){let a=80;s.addEventListener("click",()=>{if(!e)return;let n=parseInt(e.value),r=n>0?0:a||80;n>0&&(a=n),st(e,s,S,r)})}}var pe=!1,me=[];window.onYouTubeIframeAPIReady=()=>{pe=!0,me.splice(0).forEach(t=>t()),import("./chunk-5FP6HSJC.js").then(t=>t.notifyYtReady()).catch(()=>{})};function fe(){if(document.getElementById("yt-iframe-api-script"))return;let t=document.createElement("script");t.id="yt-iframe-api-script",t.src="https://www.youtube.com/iframe_api",document.head.appendChild(t)}function be(t){if(pe&&window.YT?.Player){t();return}me.push(t)}var J=()=>Math.max(0,Math.min(100,parseInt(localStorage.getItem("kanaVol")??"100")||100)),It=t=>localStorage.setItem("kanaVol",String(t)),ct=()=>x("volume");function st(t,e,s,a){if(t&&(t.value=a,t.style.setProperty("--pct",`${a}%`)),e&&(e.innerHTML=ct(a)),s)try{s.setVolume(a)}catch{}}var y=null,H=0,P=null,dt=0,Vt=0,z=!1,wt="timeline",bt={},B={},{showProposeModal:Ne,showBulkProposeModal:He,updateBulkBtn:ie}=Jt({getCurrentTime:()=>y?.getCurrentTime?.()??null,getCommunityTs:()=>B}),Re=Xt({getCurrentTime:t=>At(t)});function Be(){Re.open()}var Lt=new Map,j=!1,F=!1,S=null,mt=null,ft=null,he="kanauViewerSetlistCollapsed",O=!1;function qt(){wt=C.activeTab||"timeline",N("embedded"),Y.syncTabUi()}function ut(){let t=bt;bt={},Y.activateTab(wt||"timeline",t)}function Ye(){z=!0,N("fullscreen");let t=i("#stream-viewer");if(!t)return;t.classList.add("sv-fullscreen"),document.body.classList.add("has-sv-fullscreen"),document.body.style.overflow="hidden";let e=i("#sv-close");e&&e.setAttribute("data-tooltip","\u901A\u5E38\u8868\u793A\u306B\u623B\u308B\uFF08Esc\uFF09");let s=i("#sv-fullscreen-btn");s&&s.setAttribute("aria-pressed","true")}var W=-1;async function De(t){if(B={},!t?.channel||t?.index==null)return;let e=`${t.channel}:${t.index}`;if(Lt.has(e)){B=Lt.get(e)||{};let n=i("#stream-viewer");if(!n||n._currentStream!==t)return;let r=i("#sv-setlist");r&&et(r,t.songs,K(t),W),ie(t);return}try{let n=await Gt(t.channel,t.index);if(!n)return;for(let r of n)B[r.songIndex]||(B[r.songIndex]=[]),B[r.songIndex].push({timeSeconds:r.timeSeconds,note:r.note??null});Lt.set(e,B)}catch{}let s=i("#stream-viewer");if(!s||s._currentStream!==t)return;let a=i("#sv-setlist");a&&et(a,t.songs,K(t),W),ie(t)}var q=ee({openStreamViewer:(t,e)=>V(t,e)}),Ue=t=>q.playMyList(t),Ks=(t,e,s)=>q.openMusicQueue(t,e,s);function ht(t,e,s){if(e<0)return null;for(let a=e+s;a>=0&&a<t.length;a+=s)if(t[a].url)return t[a];return null}function ye(){let t=C.data?.streams||[],s=i("#stream-viewer")?._currentStream;if(!s)return;let a=t.findIndex(n=>n.channel===s.channel&&n.index===s.index);V(ht(t,a,1))}async function ge(t){let e=await Nt(),s=T(t?.url);if(!s||!e.length)return;let a=e.findIndex(r=>T(r.url)===s);if(a<0||a>=e.length-1)return;let n=e[a+1];V({...n,isMv:!0})}async function Oe(t){let e=await Nt(),s=T(t?.url);if(!s||!e.length)return;let a=e.findIndex(n=>T(n.url)===s);a<=0||V({...e[a-1],isMv:!0})}function we(t){if(!t||Z(t))return;let e=y||S;if(F&&e){try{e.seekTo(0,!0),e.playVideo()}catch{}return}if(q.advance()||!j)return;let s=t._currentStream;s?.isMv?ge(s):ye()}function X(){ft&&(clearInterval(ft),ft=null)}function je(t,e){X();let s=!1;ft=setInterval(()=>{if(t!==H||e.hidden||!y){X();return}try{let a=y.getPlayerState?.();a===window.YT?.PlayerState?.ENDED?(s||we(e),s=!0):a===window.YT?.PlayerState?.PLAYING&&(s=!1)}catch{}},700)}var Mt=null;function Fe(t,e,s){clearInterval(Mt),W=-1,Mt=setInterval(()=>{if(t!==H||e.hidden){clearInterval(Mt);return}if(!y)return;let a;try{a=y.getCurrentTime?.()}catch{}if(!Number.isFinite(a))return;let n=ne(se(s.songs,B,K(s)),a);n!==W&&(W=n,ze(n))},700)}function ze(t){let e=i("#sv-setlist");if(!e)return;e.querySelectorAll(".sv-song").forEach((a,n)=>a.classList.toggle("is-current",n===t))}function $e(t){O=!!t;try{localStorage.setItem(he,O?"1":"0")}catch{}let e=i("#stream-viewer .sv-panel"),s=i("#sv-setlist-toggle");e&&e.classList.toggle("is-setlist-collapsed",O),s&&(s.textContent=O?"\u958B\u304F":"\u7573\u3080",s.setAttribute("data-tooltip",O?"\u30BB\u30C3\u30C8\u30EA\u30B9\u30C8\u3092\u958B\u304F":"\u30BB\u30C3\u30C8\u30EA\u30B9\u30C8\u3092\u6298\u308A\u305F\u305F\u3080"),s.setAttribute("aria-expanded",String(!O)))}function We(){try{O=localStorage.getItem(he)==="1"}catch{}$e(O)}function Ge(){let t=C.data?.streams||[],s=i("#stream-viewer")?._currentStream;if(!s)return;let a=t.findIndex(n=>n.channel===s.channel&&n.index===s.index);V(ht(t,a,-1))}function xe(){let t=y||S;if(t)try{t.getPlayerState?.()===window.YT?.PlayerState?.PLAYING?t.pauseVideo?.():t.playVideo?.()}catch{}}function yt(t){Bt('.sv-bp-control-btn[data-bp-action="toggle-play"]').forEach(e=>{e.innerHTML=t?x("pause"):x("play"),e.setAttribute("data-tooltip",t?"\u4E00\u6642\u505C\u6B62":"\u518D\u751F"),e.setAttribute("aria-label",t?"\u4E00\u6642\u505C\u6B62":"\u518D\u751F"),e.setAttribute("aria-pressed",String(t))})}function Se(){return'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>'}function _e(t){return Ut().some(e=>(e.streams||[]).includes(t))}function ke(t,e,s){import("./chunk-QAGA4T5B.js").then(a=>{a.showAddToPlaylistModal(t,e,{onChange:n=>{s?.classList.toggle("is-saved",!!n),s?.setAttribute("aria-pressed",String(!!n)),s&&s.setAttribute("data-tooltip",n?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58")}})}).catch(()=>{})}function Ke(t){return t.length?t.map(e=>{let s=Dt(e.stream.url)||at(e.stream.url);return`<button class="sv-side-rel-card" type="button" data-bp-action="open-stream" data-bp-channel="${w(e.stream.channel)}" data-bp-index="${e.stream.index}">
      ${s?`<img class="sv-side-rel-thumb" src="${w(s)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<span class="sv-side-rel-thumb sv-side-rel-thumb--empty"></span>'}
      <span class="sv-side-rel-body">
        <span class="sv-side-rel-title">${w(e.stream.title||"\u914D\u4FE1")}</span>
        <span class="sv-side-rel-meta">${D(e.stream.date)} / ${e.overlap}\u66F2\u4E00\u81F4</span>
        <span class="sv-side-rel-songs">${e.sharedSongs.map(a=>w(a)).join("\u3001")}</span>
      </span>
    </button>`}).join(""):'<div class="sv-side-empty">\u540C\u3058\u66F2\u3092\u6B4C\u3063\u305F\u914D\u4FE1\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093</div>'}function Qe(t){let e=i("#sv-side-related");e&&(e.innerHTML=`
    <div class="sv-side-related-head">
      <span>\u95A2\u9023\u914D\u4FE1</span>
      <span>${t.length?`${t.length}\u4EF6`:""}</span>
    </div>
    <div class="sv-side-related-list">${Ke(t)}</div>
  `)}function Te(t){return/縦型|たて配信|タテ|#?shorts|ショート|vertical/i.test(t?.title||"")||/\/shorts\//.test(t?.url||"")}function re(t,e){if(!t)return`<div class="sv-bp-nav-card sv-bp-nav-empty">${w(e==="newer"?"\u6700\u65B0\u914D\u4FE1":"\u6700\u521D\u306E\u914D\u4FE1")}</div>`;let s=at(t.url),a=e==="newer"?"\u65B0\u3057\u3044\u914D\u4FE1 \u2192":"\u2190 \u53E4\u3044\u914D\u4FE1";return`<button class="sv-bp-nav-card ${Te(t)?"sv-bp-nav-card--portrait":"sv-bp-nav-card--landscape"}" type="button" data-bp-action="open-stream" data-bp-channel="${w(t.channel)}" data-bp-index="${t.index}">
    <div class="sv-bp-nav-dir">${w(a)}</div>
    ${s?`<img class="sv-bp-nav-thumb" src="${w(s)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="sv-bp-nav-thumb sv-bp-nav-thumb--empty"></div>'}
    <div class="sv-bp-nav-info">
      <div class="sv-bp-nav-title">${w(t.title||"\u914D\u4FE1")}</div>
      <div class="sv-bp-nav-meta">${D(t.date)}\u3000${t.songs.length}\u66F2</div>
    </div>
  </button>`}function Je(t){let e=i("#sv-below-player");if(!e)return;let s=C.data?.streams||[],a=s.findIndex(o=>o.channel===t.channel&&o.index===t.index),n=ht(s,a,1),r=ht(s,a,-1),l=new Set(t.songs.map(o=>o.title)),d=s.filter((o,h)=>h!==a).map(o=>{let h=o.songs.filter(c=>l.has(c.title));return{stream:o,overlap:h.length,sharedSongs:h.slice(0,3).map(c=>c.title)}}).filter(o=>o.overlap>0&&o.stream.url).sort((o,h)=>h.overlap-o.overlap).slice(0,8),u=Yt(t),v=_e(u);e.innerHTML=`
    <div class="sv-bp-wrap">
      ${q.sectionHtml()}

      <!-- \u64CD\u4F5C + \u524D\u5F8C\u30CA\u30D3 -->
      <div class="sv-bp-section sv-bp-section--nav">
        <div class="sv-bp-control-bar">
          <button class="sv-bp-control-btn" type="button" data-bp-action="prev-stream"
            ${r?"":"disabled"} data-tooltip="\u524D\u306E\u914D\u4FE1" aria-label="\u524D\u306E\u914D\u4FE1">${x("previous")}</button>
          <button class="sv-bp-control-btn sv-bp-control-btn--play" type="button" data-bp-action="toggle-play"
            data-tooltip="\u518D\u751F / \u4E00\u6642\u505C\u6B62" aria-label="\u518D\u751F / \u4E00\u6642\u505C\u6B62">${x("play")}</button>
          <button class="sv-bp-control-btn" type="button" data-bp-action="next-stream"
            ${n?"":"disabled"} data-tooltip="\u6B21\u306E\u914D\u4FE1" aria-label="\u6B21\u306E\u914D\u4FE1">${x("next")}</button>
          <label class="sv-bp-ap-label" for="sv-ap-check">
            <span class="sv-bp-ap-switch${j?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-ap-check" class="sv-bp-ap-check"${j?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u9023\u7D9A\u518D\u751F
          </label>
          <label class="sv-bp-ap-label" for="sv-repeat-check">
            <span class="sv-bp-ap-switch${F?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-repeat-check" class="sv-bp-ap-check"${F?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u30EA\u30D4\u30FC\u30C8
          </label>
          <button class="sv-bp-control-btn sv-bp-bookmark-btn${v?" is-saved":""}" type="button"
            data-bp-action="bookmark-stream" aria-pressed="${v}" data-tooltip="${v?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}"
            aria-label="${v?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}">${Se()}</button>
        </div>
        <div class="sv-bp-next-hint">
          ${n?`\u6B21\uFF1A${w(n.title||"\u6B21\u306E\u914D\u4FE1")}`:"\u6700\u5F8C\u306E\u914D\u4FE1\u3067\u3059"}
        </div>
        <div class="sv-bp-nav-cards">
          ${re(r,"newer")}
          ${re(n,"older")}
        </div>
        <div class="sv-bp-info-compact">
          <span>${D(t.date)}</span>
          <span>\u7B2C${t.index}\u67A0</span>
          <span>${t.songs.length}\u66F2</span>
        </div>
      </div>

    </div>
  `,Qe(d),e.onchange=o=>{let h=o.target.closest("#sv-ap-check"),c=o.target.closest("#sv-repeat-check");if(h){j=h.checked;let b=h.closest(".sv-bp-ap-switch");b&&b.classList.toggle("sv-bp-ap-switch--on",j)}if(c){F=c.checked;let b=c.closest(".sv-bp-ap-switch");b&&b.classList.toggle("sv-bp-ap-switch--on",F)}},e.onclick=o=>{if(q.handleClick(o))return;let h=o.target.closest("[data-bp-action]");if(!h)return;let c=h.dataset.bpAction;if(c==="open-stream"){let b=h.dataset.bpChannel,m=parseInt(h.dataset.bpIndex,10),p=(C.data?.streams||[]).find(f=>f.channel===b&&f.index===m);p&&V(p)}else c==="prev-stream"?Ge():c==="next-stream"?ye():c==="toggle-play"?xe():c==="bookmark-stream"&&ke(u,t.title||"\u914D\u4FE1",h)},q.afterRender(e);try{let o=(y||S)?.getPlayerState?.()===window.YT?.PlayerState?.PLAYING;yt(o)}catch{}}var ot=null;async function Nt(){if(ot)return ot;try{ot=(await(await fetch("data/music.json")).json())?.videos||[]}catch{ot=[]}return ot}function Xe(t){let e=String(t||"");return e=e.replace(/【[^】]*】/g," "),e=e.replace(/^\s*MV[⌇|｜♪♬:：\-\s]*/i," "),e=e.split(/[\/／|｜]/)[0],e=e.replace(/歌ってみた|covered?\s*(by.*)?$/gi," "),e.trim()}async function Ze(t){let e=i("#sv-below-player");if(!e)return;try{await Y.ensureFullData()}catch{}let s=await Nt();if(i("#stream-viewer")?._currentStream!==t)return;let a=C.channelData?.combined?.streams||C.data?.streams||[],n=U(Xe(t.title)),r=[];if(n.length>1)for(let g of a){let _=(g.songs||[]).find(M=>{let I=U(M.title);return I===n||I.length>1&&(I.includes(n)||n.includes(I))});_&&r.push({stream:g,songTitle:_.title})}let l=r.filter(g=>g.stream.url).slice(0,8),d={original:"\u30AA\u30EA\u30B8\u30CA\u30EB",office:"Re:AcT",character:"\u30AD\u30E3\u30E9\u30BD\u30F3",cover:"\u30AB\u30D0\u30FC"},u=s.find(g=>g.url===t.url),v=s.filter(g=>g.url!==t.url).sort((g,_)=>{let M=u&&g.type===u.type?1:0,I=u&&_.type===u.type?1:0;return M!==I?I-M:(_.publishedAt||"").localeCompare(g.publishedAt||"")}).slice(0,12),o=s.findIndex(g=>T(g.url)===T(t.url)),h=o>=0&&o<s.length-1?s[o+1]:null,c=o>0?s[o-1]:null,b=u||s.find(g=>T(g.url)===T(t.url)),m=b?"mv:"+b.id:"",p=m?_e(m):!1,f=q.current,$=!!f?.items?.length,k=$&&f.idx>0||!!c,E=$&&f.idx<f.items.length-1||!!h;e.innerHTML=`
    <div class="sv-bp-wrap">
      ${q.sectionHtml()}
      <!-- \u64CD\u4F5C\uFF08\u6B4C\u67A0\u30D3\u30E5\u30FC\u30EF\u30FC\u3068\u540C\u3058: \u524D\u3078 / \u518D\u751F\u505C\u6B62 / \u6B21\u3078 / \u9023\u7D9A\u518D\u751F / \u30EA\u30D4\u30FC\u30C8 / \u681E\uFF09-->
      <div class="sv-bp-section sv-bp-section--nav">
        <div class="sv-bp-control-bar">
          <button class="sv-bp-control-btn" type="button" data-mv-action="mv-prev"
            ${k?"":"disabled"} data-tooltip="\u524D\u306E\u52D5\u753B" aria-label="\u524D\u306E\u52D5\u753B">${x("previous")}</button>
          <button class="sv-bp-control-btn sv-bp-control-btn--play" type="button" data-mv-action="toggle-play"
            data-tooltip="\u518D\u751F / \u4E00\u6642\u505C\u6B62" aria-label="\u518D\u751F / \u4E00\u6642\u505C\u6B62">${x("play")}</button>
          <button class="sv-bp-control-btn" type="button" data-mv-action="mv-next"
            ${E?"":"disabled"} data-tooltip="\u6B21\u306E\u52D5\u753B" aria-label="\u6B21\u306E\u52D5\u753B">${x("next")}</button>
          <label class="sv-bp-ap-label" for="sv-ap-check">
            <span class="sv-bp-ap-switch${j?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-ap-check" class="sv-bp-ap-check"${j?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u9023\u7D9A\u518D\u751F
          </label>
          <label class="sv-bp-ap-label" for="sv-repeat-check">
            <span class="sv-bp-ap-switch${F?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-repeat-check" class="sv-bp-ap-check"${F?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u30EA\u30D4\u30FC\u30C8
          </label>
          <button class="sv-bp-control-btn sv-bp-bookmark-btn${p?" is-saved":""}" type="button"
            data-mv-action="bookmark-mv" data-mv-key="${w(m)}" aria-pressed="${p}"
            data-tooltip="${p?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}"
            aria-label="${p?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}">${Se()}</button>
        </div>
        <div class="sv-bp-next-hint">
          ${h?`\u6B21\uFF1A${w(h.title||"\u6B21\u306E\u52D5\u753B")}`:'<span class="sv-bp-ap-hint--end">\uFF08\u6700\u5F8C\u306E\u52D5\u753B\uFF09</span>'}
        </div>
      </div>
      ${l.length?`
      <div class="sv-bp-section">
        <div class="sv-bp-sh">${x("mic")} \u3053\u306E\u66F2\u304C\u6B4C\u308F\u308C\u305F\u6B4C\u67A0 <span class="sv-bp-sh-sub">\uFF08\u5168${r.length}\u56DE\uFF09</span></div>
        <div class="sv-bp-related-list">
          ${l.map(g=>{let _=at(g.stream.url);return`<button class="sv-bp-rel-card" type="button" data-mv-action="open-stream" data-mv-channel="${w(g.stream.channel)}" data-mv-index="${g.stream.index}">
              ${_?`<img class="sv-bp-rel-thumb" src="${w(_)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="sv-bp-rel-thumb sv-bp-rel-thumb--empty"></div>'}
              <div class="sv-bp-rel-info">
                <div class="sv-bp-rel-title">${w(g.stream.title||"\u914D\u4FE1")}</div>
                <div class="sv-bp-rel-meta">${D(g.stream.date)}\u3000\u7B2C${g.stream.index}\u67A0</div>
                <div class="sv-bp-rel-songs">${x("music")} ${w(g.songTitle)}</div>
              </div>
            </button>`}).join("")}
        </div>
      </div>
      `:""}

      ${v.length?`
      <div class="sv-bp-section">
        <div class="sv-bp-sh">${x("video")} \u307B\u304B\u306E\u52D5\u753B <button class="sv-mv-all-btn" type="button" data-mv-action="all-videos">\u3059\u3079\u3066\u898B\u308B \u2192</button></div>
        <div class="sv-mv-grid">
          ${v.map(g=>{let _=at(g.url);return`<button class="sv-mv-card" type="button" data-mv-action="open-mv" data-mv-url="${w(g.url)}" data-mv-title="${w(g.title)}">
              ${_?`<img class="sv-mv-card-thumb" src="${w(_)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="sv-mv-card-thumb"></div>'}
              <div class="sv-mv-card-body">
                <div class="sv-mv-card-title">${w(g.title)}</div>
                <div class="sv-mv-card-type">${d[g.type]||"\u30AA\u30EA\u30B8\u30CA\u30EB"}</div>
              </div>
            </button>`}).join("")}
        </div>
      </div>
      `:""}
    </div>
  `,e.onchange=g=>{let _=g.target.closest("#sv-ap-check"),M=g.target.closest("#sv-repeat-check");if(_){j=_.checked;let I=_.closest(".sv-bp-ap-switch");I&&I.classList.toggle("sv-bp-ap-switch--on",j)}if(M){F=M.checked;let I=M.closest(".sv-bp-ap-switch");I&&I.classList.toggle("sv-bp-ap-switch--on",F)}},e.onclick=g=>{if(q.handleClick(g))return;let _=g.target.closest("[data-mv-action]");if(!_)return;let M=_.dataset.mvAction;if(M==="open-stream"){let I=_.dataset.mvChannel,Le=parseInt(_.dataset.mvIndex,10),Ht=(C.channelData?.combined?.streams||C.data?.streams||[]).find(Rt=>Rt.channel===I&&Rt.index===Le);Ht&&V(Ht)}else M==="open-mv"?V({url:_.dataset.mvUrl,title:_.dataset.mvTitle,isMv:!0}):M==="all-videos"?Y.activateTab("playlists"):M==="toggle-play"?xe():M==="mv-prev"?$&&f.idx>0?q.openAt(f.idx-1):Oe(t):M==="mv-next"?$&&f.idx<f.items.length-1?q.openAt(f.idx+1):ge(t):M==="bookmark-mv"&&ke(_.dataset.mvKey,t.title||"\u52D5\u753B",_)},q.afterRender(e);try{let g=(y||S)?.getPlayerState?.()===window.YT?.PlayerState?.PLAYING;yt(g)}catch{}}function et(t,e,s,a){t.innerHTML=e.map((n,r)=>Qt(n,r,s,a,B)).join("")}function ts(){if(i("#stream-viewer"))return;let t=i("#panel-player");if(!t)return;let e=document.createElement("div");e.id="stream-viewer",e.hidden=!0,e.setAttribute("aria-label","\u914D\u4FE1\u30D7\u30EC\u30A4\u30E4\u30FC"),e.innerHTML=`
    <div class="sv-container">
      <div class="sv-header">
        <button class="sv-close-btn" id="sv-close" type="button" data-tooltip="\u30DF\u30CB\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u518D\u751F\u3092\u7D9A\u3051\u306A\u304C\u3089\u623B\u308A\u307E\u3059\uFF08Esc\uFF09">
          ${x("arrowLeft")} <span class="sv-close-label">\u623B\u308B</span><span class="sv-esc-hint">Esc</span>
        </button>
        <div class="sv-title-area">
          <nav class="sv-breadcrumb" aria-label="\u73FE\u5728\u5730">
            <button class="sv-bc-btn" type="button" data-bc-tab="dashboard">\u30DB\u30FC\u30E0</button>
            <span class="sv-bc-sep" aria-hidden="true">/</span>
            <button class="sv-bc-btn" type="button" data-bc-tab="timeline">\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3</button>
            <span class="sv-bc-sep" aria-hidden="true">/</span>
            <span class="sv-bc-current" id="sv-bc-title"></span>
          </nav>
          <div class="sv-stream-meta" id="sv-stream-meta"></div>
        </div>
        <button class="sv-fullscreen-btn" id="sv-fullscreen-btn" type="button"
          data-tooltip="\u5927\u753B\u9762\u3067\u518D\u751F" aria-label="\u5927\u753B\u9762\u3067\u518D\u751F" aria-pressed="false">${x("external")}</button>
        <div class="sv-volume-wrap">
          <button class="vol-btn" id="sv-vol-btn" type="button" aria-label="\u97F3\u91CF">${x("volume")}</button>
          <input class="vol-slider" id="sv-vol-slider" type="range" min="0" max="100" value="100" aria-label="\u97F3\u91CF">
        </div>
        <button class="sv-music-btn" id="sv-music-btn" type="button" data-tooltip="\u73FE\u5728\u4F4D\u7F6E\u304B\u3089\u97F3\u697D\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u8074\u304F">
          <span class="sv-music-icon">${x("music")}</span><span class="sv-music-label">\u97F3\u697D\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u8074\u304F</span>
        </button>
        <button class="sv-share-btn" id="sv-share-btn" type="button" data-tooltip="\u3053\u306E\u52D5\u753B\u306E\u5171\u6709\u30EA\u30F3\u30AF\u3092\u30B3\u30D4\u30FC">
          <span class="sv-share-icon">${x("link")}</span><span class="sv-share-label">\u5171\u6709</span>
        </button>
        <a class="sv-yt-link" id="sv-yt-link" href="#" target="_blank" rel="noopener" data-tooltip="YouTube\u3067\u958B\u304F">
          <span class="sv-yt-icon">${x("external")}</span><span class="sv-yt-label">YouTube\u3067\u958B\u304F</span>
        </a>
      </div>
      <div class="sv-body">
        <div class="sv-player-section">
          <div class="sv-player-wrap" id="sv-player-wrap">
            <div class="sv-player-loading">\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026</div>
          </div>
          <div class="sv-below-player" id="sv-below-player"></div>
        </div>
        <div class="sv-panel">
          <div class="sv-panel-head">
            <span>\u30BB\u30C3\u30C8\u30EA\u30B9\u30C8</span>
            <div class="sv-panel-head-right">
              <button class="sv-setlist-toggle" id="sv-setlist-toggle" type="button" aria-expanded="true">\u7573\u3080</button>
              <button class="sv-import-toggle" id="sv-import-toggle" type="button">\u4E00\u62EC\u5165\u529B</button>
              <button class="sv-cts-bulk-btn" id="sv-cts-bulk-btn" type="button" hidden>\u30BB\u30C8\u30EA\u767B\u9332</button>
              <span class="sv-song-count" id="sv-song-count"></span>
            </div>
          </div>
          <div class="sv-import-area" id="sv-import-area" hidden>
            <p class="sv-import-desc">\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u30921\u884C\u306B1\u3064\u5165\u529B\uFF08\u4E0A\u304B\u3089\u9806\u306B\u66F2\u3078\u5272\u308A\u5F53\u3066\uFF09</p>
            <textarea class="sv-import-input" id="sv-import-input" rows="6"
              placeholder="\u4F8B:&#10;15:59&#10;21:12&#10;25:57&#10;1:08:13"></textarea>
            <div class="sv-import-btns">
              <button class="sv-import-apply" id="sv-import-apply" type="button">\u9069\u7528</button>
              <button class="sv-import-cancel" id="sv-import-cancel" type="button">\u30AD\u30E3\u30F3\u30BB\u30EB</button>
            </div>
          </div>
      <div class="sv-panel-hint">${x("time")} \u3067\u73FE\u5728\u6642\u523B\u3092\u30E1\u30E2 \uFF0F \u30D0\u30C3\u30B8\u3092\u30BF\u30C3\u30D7\u3067\u79FB\u52D5</div>
          <div class="sv-setlist" id="sv-setlist"></div>
          <div class="sv-side-related" id="sv-side-related"></div>
        </div>
      </div>
    </div>
  `,t.appendChild(e),i("#sv-close").addEventListener("click",()=>le()),i("#sv-share-btn").addEventListener("click",Be),i("#sv-music-btn").addEventListener("click",Ve),i("#sv-fullscreen-btn").addEventListener("click",Ye),i("#sv-setlist-toggle")?.addEventListener("click",()=>$e(!O)),i("#sv-side-related")?.addEventListener("click",n=>{let r=n.target.closest('[data-bp-action="open-stream"]');if(!r)return;let l=r.dataset.bpChannel,d=parseInt(r.dataset.bpIndex,10),u=(C.data?.streams||[]).find(v=>v.channel===l&&v.index===d);u&&V(u)});let s=i("#sv-vol-slider"),a=i("#sv-vol-btn");if(s){let n=J();s.value=n,s.style.setProperty("--pct",`${n}%`),a&&(a.innerHTML=ct(n)),s.addEventListener("input",r=>{let l=parseInt(r.target.value);if(r.target.style.setProperty("--pct",`${l}%`),It(l),a&&(a.innerHTML=ct(l)),y)try{y.setVolume(l)}catch{}})}if(a){let n=80;a.addEventListener("click",()=>{if(!s)return;let r=parseInt(s.value),l=r>0?0:n||80;r>0&&(n=r),st(s,a,y,l),It(l)})}e.querySelectorAll("[data-bc-tab]").forEach(n=>{n.addEventListener("click",()=>{n.dataset.dashboardSection||(wt=n.dataset.bcTab,le())})}),i("#sv-import-toggle").addEventListener("click",()=>{let n=i("#sv-import-area");n&&(n.hidden=!n.hidden,n.hidden||i("#sv-import-input")?.focus())}),i("#sv-import-cancel").addEventListener("click",()=>{let n=i("#sv-import-area");n&&(n.hidden=!0);let r=i("#sv-import-input");r&&(r.value="")}),i("#sv-import-apply").addEventListener("click",()=>{let n=e._currentStream;if(!n)return;let r=i("#sv-import-input");if(!r)return;let d=r.value.split(`
`).map(o=>rt(o)).filter(o=>o!==null);if(!d.length)return;let u=K(n);d.forEach((o,h)=>{h<n.songs.length&&(u[h]=o)}),pt(n,u),et(i("#sv-setlist"),n.songs,u,W);let v=i("#sv-import-area");v&&(v.hidden=!0),r.value=""}),i("#sv-cts-bulk-btn").addEventListener("click",()=>{let n=e._currentStream;n&&He(n)}),i("#sv-setlist").addEventListener("click",n=>{let r=n.target.closest("[data-action]");if(!r)return;let l=parseInt(r.dataset.idx,10),d=e._currentStream;if(!d)return;let u=K(d);if(r.dataset.action==="seek"){if(u[l]!=null&&y?.seekTo){y.seekTo(u[l],!0);try{y.playVideo()}catch{}}}else if(r.dataset.action==="set-ts"){let v=y?.getCurrentTime?.();v!=null&&(u[l]=Math.floor(v),pt(d,u),et(i("#sv-setlist"),d.songs,u,W))}else if(r.dataset.action==="del-ts")delete u[l],pt(d,u),et(i("#sv-setlist"),d.songs,u,W);else if(r.dataset.action==="cts-seek"){let v=Number(r.dataset.ctsSeconds);if(!isNaN(v)&&y?.seekTo){y.seekTo(v,!0);try{y.playVideo()}catch{}}}else if(r.dataset.action==="cts-propose"){let v=d.songs[l];Ne(d,l,v?.title||`\u66F2 ${l+1}`)}})}function V(t,e=0){if(!t?.url)return;let s=T(t.url);if(!s){qe(t.url);return}if(ce()){window.open(kt(t.url,e),"_blank","noopener");return}ts(),fe(),X(),q.releaseUnlessNavigating();let a=i("#stream-viewer");if(Z(a)){if(a._currentStream?.url===t.url){if(!de()&&!Q?.restoreExternalPlayer?.()&&Ct(),e>0)try{y?.seekTo(Math.floor(e),!0),y?.playVideo()}catch{}return}gt()}let n=Q?.takeOverVideo?.(t.url)||null;n||(Q?.releaseVideo||Q?.pause)?.();let r=i("#yt-player-panel");if(r&&!r.hidden){try{S?.pauseVideo()}catch{}r.hidden=!0,nt()}if(P=null,z){z=!1;let f=i("#stream-viewer");f&&f.classList.remove("sv-fullscreen"),document.body.classList.remove("has-sv-fullscreen"),document.body.style.overflow=""}z=!1,qt();let l=i("#stream-viewer");l.classList.remove("sv-fullscreen"),l.classList.toggle("sv-mv-mode",!!t.isMv);let d=Te(t);l.classList.toggle("sv-portrait",d),l._currentStream=t,We();let u=++H,v=l.querySelectorAll("[data-bc-tab]");v[1]&&(t.isMv?(v[1].dataset.bcTab="playlists",v[1].textContent="\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8"):(v[1].dataset.bcTab="timeline",v[1].textContent="\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3"));let o=i("#sv-bc-title");o&&(o.textContent=t.title||"\u914D\u4FE1");let h=i("#sv-stream-meta");h&&(h.innerHTML=t.isMv?"":`${D(t.date)}\u3000\u7B2C${t.index}\u67A0\u3000${x("mic")} ${t.songs.length}\u66F2`);let c=i("#sv-yt-link");c&&(c.href=t.url);let b=i("#sv-song-count");if(b&&(b.textContent=t.isMv?"":`${t.songs.length}\u66F2`),B={},t.isMv){let f=i("#sv-setlist");f&&(f.innerHTML="");let $=i("#sv-below-player");$&&($.innerHTML="");let k=i("#sv-side-related");k&&(k.innerHTML=""),Ze(t)}else{Fe(u,l,t);let f=K(t);et(i("#sv-setlist"),t.songs,f,W),De(t),Je(t)}l.hidden=!1,document.body.style.overflow="",R(),window.scrollTo({top:0,behavior:"auto"}),setTimeout(()=>{i("#sv-close")?.focus({preventScroll:!0})},50);try{y?.destroy()}catch{}y=null;let m=i("#sv-player-wrap");m.innerHTML='<div class="sv-player-loading">\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026</div>';let p=Math.floor(e||n?.currentTime||0);if(n?.player){m.innerHTML="",n.iframe?(n.iframe.style.width="100%",n.iframe.style.height="100%",m.appendChild(n.iframe)):m.innerHTML='<div class="sv-player-loading">\u518D\u751F\u3092\u5F15\u304D\u7D99\u304E\u307E\u3057\u305F</div>',y=n.player;try{y.setVolume?.(J()),p>1&&y.seekTo?.(p,!0),y.playVideo?.()}catch{}st(i("#sv-vol-slider"),i("#sv-vol-btn"),null,J()),yt(!0),je(u,l);return}be(()=>{if(u!==H||l.hidden)return;m.innerHTML="";let f=document.createElement("div");m.appendChild(f);try{y=new window.YT.Player(f,{videoId:s,width:"100%",height:"100%",playerVars:{autoplay:1,playsinline:1,origin:location.origin,rel:0,modestbranding:1,...p>0?{start:p}:{}},events:{onReady:$=>{let k=J();try{$.target.setVolume(k)}catch{}st(i("#sv-vol-slider"),i("#sv-vol-btn"),null,k);try{$.target.setPlaybackQuality("hd1080")}catch{}try{$.target.setPlaybackQualityRange("hd720","hd1080")}catch{}if(p>5)try{$.target.seekTo(p,!0)}catch{}},onStateChange:$=>{if(u===H){if(yt($.data===window.YT.PlayerState.PLAYING),$.data===window.YT.PlayerState.PLAYING)try{$.target.setPlaybackQuality("hd1080")}catch{}$.data===window.YT.PlayerState.ENDED&&we(l)}},onError:()=>{if(u===H){try{y?.destroy()}catch{}y=null,m.innerHTML=`<iframe src="https://www.youtube.com/embed/${w(s)}?autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}${p>0?`&start=${p}`:""}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`}}}})}catch{m.innerHTML=`<iframe src="https://www.youtube.com/embed/${w(s)}?autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}${p>0?`&start=${p}`:""}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`}})}function le(){let t=i("#stream-viewer");if(!t||t.hidden||Z(t))return;if(z){z=!1,t.classList.remove("sv-fullscreen"),document.body.classList.remove("has-sv-fullscreen"),document.body.style.overflow="";let s=i("#sv-close");s&&s.setAttribute("data-tooltip","\u30DF\u30CB\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u518D\u751F\u3092\u7D9A\u3051\u306A\u304C\u3089\u623B\u308A\u307E\u3059\uFF08Esc\uFF09");let a=i("#sv-fullscreen-btn");a&&a.setAttribute("aria-pressed","false"),N("embedded");return}if(Ae())return;++H,t.hidden=!0,t._currentStream=null,X(),y=null;let e=i("#sv-player-wrap");e&&(e.innerHTML=""),document.body.style.overflow="",N("idle"),Y.setSidebarHidden(!1),ut(),R()}function Qs(){let t=i("#stream-viewer");if(Z(t))return gt(),!0;let e=i("#yt-player-panel");return e&&!e.hidden?(e.hidden=!0,nt(),P=null,N("idle"),!0):!1}var Q=null,Et=null;function Js(t){Q=t}function oe(){return Et||(Et=import("./chunk-5FP6HSJC.js").then(t=>(t.initMusicPlayer(),Q)).catch(()=>null)),Et}window.__kanauDebug={openStreamViewer:V,playMyListInViewer:Ue};export{Me as a,ss as b,Hs as c,Rs as d,js as e,Fs as f,zs as g,Ws as h,Gs as i,ve as j,fe as k,Ue as l,Ks as m,ts as n,V as o,le as p,Qs as q,Js as r};
