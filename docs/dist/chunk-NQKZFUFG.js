import{a as G,b as rt}from"./chunk-H3AHRYSK.js";import{a as Ft}from"./chunk-LXYT6HRB.js";import{e as P}from"./chunk-G6X6HETF.js";import{D as F,F as jt,H as L,I as it,K as zt,Q as g,a as i,b as Ot,c as y}from"./chunk-RY774ZIY.js";var St="kanau-watch-history-v1",Gt=0;function Me(){try{return JSON.parse(localStorage.getItem(St)||"[]")}catch{return[]}}function es(){try{localStorage.removeItem(St)}catch{}}function _t(t,e){if(!(!t?.url||e<10))try{let s=Me().filter(n=>n.url!==t.url);s.unshift({url:t.url,title:t.title||"",t:Math.max(0,Math.floor(e)),isMv:!!t.isMv,channel:t.channel??null,index:t.index??null,date:t.date??null,updatedAt:Date.now()}),localStorage.setItem(St,JSON.stringify(s.slice(0,10)))}catch{}}function Qt(t,e){let s=Date.now();s-Gt<5e3||(Gt=s,_t(t,e))}var Kt=/\b\d+:\d{2}(?::\d{2})?\b/g;function lt(t){let s=String(t||"").normalize("NFKC").match(/(\d+):(\d{2}):(\d{2})|(\d+):(\d{2})/);return s?s[1]!==void 0?parseInt(s[1])*3600+parseInt(s[2])*60+parseInt(s[3]):parseInt(s[4])*60+parseInt(s[5]):null}function Wt(t){let e=String(t||"").normalize("NFKC").trim();if(!e)return null;let s=e.match(Kt)||[];if(!s.length)return null;let n=Ee(e);if(!n)return null;let{title:a,artist:r}=Ce(n);return a?{start:s[0].trim(),title:a,artist:r,end:s.length>1?s[s.length-1].trim():"",raw:n}:null}function Ee(t){return String(t||"").replace(Kt," ").replace(/https?:\/\/\S+/gi," ").replace(/\\+\s*$/g,"").replace(/^\s*(?:\d+[\).．、:]|[#＃]\d+|[・\-*＊•▶▷♪♫🎵🎶]+)\s*/u,"").replace(/^[\s　\[\]【】()（）<>＜＞「」『』"'`]+|[\s　\[\]【】()（）<>＜＞「」『』"'`]+$/g,"").replace(/\s*(?:[-–—~〜→⇒>|｜]{2,}|[|｜])\s*$/g,"").replace(/[ \t　]+/g," ").trim()}function kt(t){return String(t||"").replace(/^[\s　\[\]【】()（）<>＜＞「」『』"'`・\-*＊•▶▷♪♫🎵🎶]+/u,"").replace(/[\s　\[\]【】()（）<>＜＞「」『』"'`]+$/g,"").trim()}function Ce(t){let e=kt(t);if(!e)return{title:"",artist:""};let s=[/^(.+?)\s*(?:\/|／)\s*(.+)$/,/^(.+?)\s+(?:by|BY|By)\s+(.+)$/,/^(.+?)\s*(?:-|－|–|—|~|〜|｜|\|)\s*(.+)$/,/^(.+?)\s+(?:covered\s+by|cover\s+by|歌[:：])\s+(.+)$/i];for(let n of s){let a=e.match(n);if(!a)continue;let r=kt(a[1]),l=kt(a[2]);if(r&&l)return{title:r,artist:l}}return{title:e,artist:""}}function Y(t){return(t||"").toLowerCase().replace(/[\s　]/g,"").replace(/[！-～]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/[⧸／]/g,"/").replace(/[・｡。、，,．.！!？?「」『』【】（）()]/g,"")}function Jt(t,e,s){let n=Y(t),a=Y(e),r=-1,l=0;for(let c=0;c<s.length;c++){let d=Y(s[c].title),u=Y(s[c].artist),o=0;d===n?o+=80:n.length>1&&(d.includes(n)||n.includes(d))&&(o+=40),a&&u===a?o+=20:a&&a.length>1&&(u.includes(a)||a.includes(u))&&(o+=10),o>l&&(l=o,r=c)}if(l<40&&a)for(let c=0;c<s.length;c++){let d=Y(s[c].title),u=Y(s[c].artist),o=0;d===a?o+=70:a.length>1&&(d.includes(a)||a.includes(d))&&(o+=35),u&&u===n?o+=20:n.length>1&&(u.includes(n)||n.includes(u))&&(o+=10),o>l&&(l=o,r=c)}return l>=40?r:-1}async function Xt(t,e){let s=await fetch(`/api/timestamps/${encodeURIComponent(t)}/${e}`);return s.ok?(await s.json()).items||[]:null}async function Tt(t,e,{songIndex:s,timeSeconds:n,submitterNote:a}){let r=await fetch(`/api/timestamps/${encodeURIComponent(t)}/${e}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({songIndex:s,timeSeconds:n,submitterNote:a})});return r.ok?{ok:!0}:{ok:!1,error:(await r.json().catch(()=>({}))).error||r.statusText}}function q(t){let e=Math.floor(t),s=Math.floor(e/3600),n=Math.floor(e%3600/60),a=e%60;return s>0?`${s}:${String(n).padStart(2,"0")}:${String(a).padStart(2,"0")}`:`${n}:${String(a).padStart(2,"0")}`}function Zt(t){return`kanau-ts-${t.channel||""}-${t.index||""}`}function Q(t){try{return JSON.parse(localStorage.getItem(Zt(t))||"null")||{}}catch{return{}}}function ft(t,e){try{localStorage.setItem(Zt(t),JSON.stringify(e))}catch{}}function te(t,e,s,n,a){let r=e===n,l=s[e],c=a[e]||(t.t!=null?[{timeSeconds:t.t,note:null}]:[]),d=c[0]||null,u;d?u=`<button class="sv-cts-main" data-idx="${e}" data-action="cts-seek" data-cts-seconds="${d.timeSeconds}" title="\u3053\u306E\u66F2\u306E\u982D\uFF08${y(q(d.timeSeconds))}\uFF09\u3078\u79FB\u52D5">${y(q(d.timeSeconds))}</button>`:l!=null?u=`<button class="sv-ts-badge" data-idx="${e}" data-action="seek" title="\u81EA\u5206\u306E\u30E1\u30E2\uFF08${y(q(l))}\uFF09\u3078\u79FB\u52D5">${y(q(l))}</button>`:u='<span class="sv-cts-main is-empty" aria-hidden="true">\u2013</span>';let o=d&&l!=null?`<button class="sv-ts-badge is-memo" data-idx="${e}" data-action="seek" title="\u81EA\u5206\u306E\u30E1\u30E2\uFF08${y(q(l))}\uFF09\u3078\u79FB\u52D5">${y(q(l))}</button>`:"",f=l!=null?`<button class="sv-ts-del" data-idx="${e}" data-action="del-ts" aria-label="\u81EA\u5206\u306E\u30E1\u30E2\u3092\u524A\u9664">${g("close")}</button>`:"",p=c.slice(1).map(x=>`<button class="sv-cts-badge" data-idx="${e}" data-action="cts-seek" data-cts-seconds="${x.timeSeconds}" title="\u5225\u5019\u88DC: ${y(q(x.timeSeconds))}">${y(q(x.timeSeconds))}</button>`).join(""),_=p?`<div class="sv-cts-row">${p}</div>`:"";return`<div class="sv-song${r?" is-current":""}" data-idx="${e}">
    <span class="sv-song-num">${e+1}</span>
    <div class="sv-song-lead">${u}</div>
    <div class="sv-song-info">
      <span class="sv-song-title" title="${y(t.title)}">${y(t.title)}</span>
      <span class="sv-song-artist" title="${y(t.artist)}">${y(t.artist)}</span>
    </div>
    <div class="sv-song-actions">${o}${f}<button class="sv-ts-set" data-idx="${e}" data-action="set-ts" title="\u73FE\u5728\u306E\u518D\u751F\u6642\u523B\u3092\u81EA\u5206\u7528\u306B\u30E1\u30E2\u3059\u308B">${g("time")}</button><button class="sv-cts-propose" data-idx="${e}" data-action="cts-propose" type="button" title="\u3053\u306E\u66F2\u306E\u6B63\u3057\u3044\u958B\u59CB\u6642\u523B\u3092\u63D0\u6848\u3059\u308B" aria-label="\u958B\u59CB\u6642\u523B\u3092\u63D0\u6848">${g("plus")}</button></div>
    ${_}
  </div>`}function ee({getCurrentTime:t,getCommunityTs:e}){function s(r,l,c){i("#sv-cts-modal")?.remove();let d=t()??0,u=q(Math.floor(d)),o=document.createElement("div");o.id="sv-cts-modal",o.className="sv-cts-modal-overlay",o.innerHTML=`
    <div class="sv-cts-modal-box" role="dialog" aria-modal="true" aria-label="\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u3092\u63D0\u6848">
      <div class="sv-cts-modal-head">
        <span class="sv-cts-modal-title">\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u3092\u63D0\u6848</span>
        <button class="sv-cts-modal-close" type="button" aria-label="\u9589\u3058\u308B">${g("close")}</button>
      </div>
      <p class="sv-cts-modal-song">${y(c)}</p>
      <label class="sv-cts-modal-label">
        \u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\uFF08MM:SS \u307E\u305F\u306F H:MM:SS\uFF09
        <input class="sv-cts-modal-input" id="sv-cts-ts-input" type="text" value="${y(u)}" placeholder="0:00" autocomplete="off">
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
  `,document.body.appendChild(o);let f=()=>o.remove();o.querySelector(".sv-cts-modal-close").addEventListener("click",f),o.querySelector(".sv-cts-modal-cancel").addEventListener("click",f),o.addEventListener("click",p=>{p.target===o&&f()}),o.querySelector("#sv-cts-submit").addEventListener("click",async()=>{let p=o.querySelector("#sv-cts-ts-input").value.trim(),_=o.querySelector("#sv-cts-note-input").value.trim()||null,x=lt(p),v=o.querySelector("#sv-cts-status");if(x===null){v.textContent="\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u306E\u5F62\u5F0F\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093\uFF08\u4F8B: 1:23 \u307E\u305F\u306F 1:23:45\uFF09",v.className="sv-cts-modal-status error",v.hidden=!1;return}let m=o.querySelector("#sv-cts-submit");m.disabled=!0,m.textContent="\u9001\u4FE1\u4E2D\u2026";try{let w=await Tt(r.channel,r.index,{songIndex:l,timeSeconds:x,submitterNote:_});w.ok?(v.textContent="\u63D0\u6848\u3092\u9001\u4FE1\u3057\u307E\u3057\u305F\uFF01\u5BE9\u67FB\u5F8C\u306B\u516C\u958B\u3055\u308C\u307E\u3059\u3002",v.className="sv-cts-modal-status success",v.hidden=!1,m.hidden=!0,o.querySelector(".sv-cts-modal-cancel").textContent="\u9589\u3058\u308B"):(v.textContent=`\u9001\u4FE1\u306B\u5931\u6557\u3057\u307E\u3057\u305F: ${w.error}`,v.className="sv-cts-modal-status error",v.hidden=!1,m.disabled=!1,m.textContent="\u63D0\u6848\u3059\u308B")}catch(w){v.textContent=`\u9001\u4FE1\u306B\u5931\u6557\u3057\u307E\u3057\u305F: ${w.message}`,v.className="sv-cts-modal-status error",v.hidden=!1,m.disabled=!1,m.textContent="\u63D0\u6848\u3059\u308B"}}),setTimeout(()=>o.querySelector("#sv-cts-ts-input")?.focus(),50),document.addEventListener("keydown",function p(_){_.key==="Escape"&&(f(),document.removeEventListener("keydown",p))})}function n(r){let l=i("#sv-cts-bulk-btn");if(!l||!r?.songs?.length)return;let d=Object.keys(e()).length>=r.songs.length;l.textContent=d?"\u4FEE\u6B63\u7533\u8ACB":"\u30BB\u30C8\u30EA\u767B\u9332",l.hidden=!1}function a(r){i("#sv-bulk-modal")?.remove();let l=e(),c=Q(r),o=Object.keys(e()).length>=r.songs.length,f=r.songs.map((x,v)=>{let m=c[v]!=null?q(c[v]):"",w=l[v]?.[0]?.timeSeconds!=null?q(l[v][0].timeSeconds):"",k=m||w;return`
      <div class="sv-bulk-row" data-idx="${v}">
        <span class="sv-bulk-num">${v+1}</span>
        <span class="sv-bulk-title" title="${y(x.title)}">${y(x.title)}</span>
        <input class="sv-bulk-ts-input" type="text" value="${y(k)}"
          placeholder="0:00" autocomplete="off" data-bulk-ts-idx="${v}">
        <button class="sv-bulk-ts-now" type="button" title="\u73FE\u5728\u6642\u523B\u3092\u5165\u529B" data-bulk-now="${v}">${g("time")}</button>
      </div>`}).join(""),p=document.createElement("div");p.id="sv-bulk-modal",p.className="sv-cts-modal-overlay",p.innerHTML=`
    <div class="sv-cts-modal-box sv-bulk-modal-box" role="dialog" aria-modal="true"
      aria-label="${o?"\u4FEE\u6B63\u7533\u8ACB":"\u30BB\u30C8\u30EA\u767B\u9332"}">
      <div class="sv-cts-modal-head">
        <span class="sv-cts-modal-title">${o?"\u4FEE\u6B63\u7533\u8ACB":"\u30BB\u30C8\u30EA\u767B\u9332"}</span>
        <button class="sv-cts-modal-close" type="button" aria-label="\u9589\u3058\u308B">${g("close")}</button>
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
      <div class="sv-bulk-rows">${f}</div>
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
  `,document.body.appendChild(p);let _=()=>p.remove();p.querySelector(".sv-cts-modal-close").addEventListener("click",_),p.querySelector(".sv-cts-modal-cancel").addEventListener("click",_),p.addEventListener("click",x=>{x.target===p&&_()}),p.querySelector(".sv-paste-apply").addEventListener("click",()=>{let v=(p.querySelector(".sv-paste-textarea")?.value||"").split(`
`).map(k=>k.trim()).filter(Boolean),m=0;for(let k of v){let I=Wt(k);if(!I)continue;let b=Jt(I.title,I.artist,r.songs);if(b>=0){let S=p.querySelector(`[data-bulk-ts-idx="${b}"]`);S&&(S.value=I.start,m++)}}let w=p.querySelector(".sv-paste-result");w&&(w.textContent=m>0?`${v.length}\u884C\u3092\u89E3\u6790 \u2192 ${m}\u66F2\u306B\u5165\u529B\u3057\u307E\u3057\u305F`:"\u4E00\u81F4\u3059\u308B\u66F2\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F",w.hidden=!1)}),p.querySelector(".sv-bulk-rows").addEventListener("click",x=>{let v=x.target.closest("[data-bulk-now]");if(!v)return;let m=parseInt(v.dataset.bulkNow,10),w=t();if(w!=null){let k=p.querySelector(`[data-bulk-ts-idx="${m}"]`);k&&(k.value=q(Math.floor(w)))}}),p.querySelector("#sv-bulk-submit").addEventListener("click",async()=>{let x=p.querySelector("#sv-bulk-note").value.trim()||null,v=p.querySelector("#sv-bulk-status"),m=p.querySelector("#sv-bulk-submit"),w=[];if(p.querySelectorAll("[data-bulk-ts-idx]").forEach(b=>{let S=parseInt(b.dataset.bulkTsIdx,10),E=lt(b.value.trim());E!==null&&w.push({songIndex:S,timeSeconds:E})}),!w.length){v.textContent="\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u304C1\u3064\u3082\u5165\u529B\u3055\u308C\u3066\u3044\u307E\u305B\u3093",v.className="sv-cts-modal-status error",v.hidden=!1;return}m.disabled=!0,m.textContent=`\u7533\u8ACB\u4E2D\u2026 (0/${w.length})`,v.hidden=!0;let k=0,I=0;await Promise.all(w.map(async b=>{try{(await Tt(r.channel,r.index,{songIndex:b.songIndex,timeSeconds:b.timeSeconds,submitterNote:x})).ok?k++:I++}catch{I++}m.textContent=`\u7533\u8ACB\u4E2D\u2026 (${k+I}/${w.length})`})),I===0?(v.textContent=`${k}\u66F2\u5206\u306E\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u3092\u7533\u8ACB\u3057\u307E\u3057\u305F\uFF01\u5BE9\u67FB\u5F8C\u306B\u516C\u958B\u3055\u308C\u307E\u3059\u3002`,v.className="sv-cts-modal-status success",m.hidden=!0,p.querySelector(".sv-cts-modal-cancel").textContent="\u9589\u3058\u308B"):(v.textContent=`${k}\u4EF6\u6210\u529F / ${I}\u4EF6\u5931\u6557\u3002\u5931\u6557\u5206\u3092\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002`,v.className="sv-cts-modal-status error",m.disabled=!1,m.textContent="\u4E00\u62EC\u7533\u8ACB\u3059\u308B"),v.hidden=!1}),document.addEventListener("keydown",function x(v){v.key==="Escape"&&(_(),document.removeEventListener("keydown",x))})}return{showProposeModal:s,showBulkProposeModal:a,updateBulkBtn:n}}function Lt(t,e=0){let s=String(t||""),n=L(s);if(!n)return s;let a=Math.max(0,Math.floor(Number(e)||0));return`https://www.youtube.com/watch?v=${n}${a>0?`&t=${a}s`:""}`}function Mt(t,e=0,s={}){if(!t)return"";let n=G(),a=new URLSearchParams,r=n.channel||P.channel;return r&&r!=="new"&&a.set("ch",r),a.set("v",t),s.includeTime!==!1&&e>5&&a.set("t",String(Math.floor(e))),`${location.origin}${location.pathname}?${a}`}function se({getCurrentTime:t}){function e(){if(i("#sv-share-modal"))return;let n=document.createElement("div");n.id="sv-share-modal",n.hidden=!0,n.innerHTML=`
    <div class="sv-share-backdrop"></div>
    <div class="sv-share-dialog" role="dialog" aria-modal="true" aria-label="\u52D5\u753B\u3092\u5171\u6709">
      <div class="sv-share-head">
        <span class="sv-share-head-icon">${g("heart")}</span>
        <span class="sv-share-head-title">\u3053\u306E\u6B4C\u67A0\u3092\u304A\u3059\u305D\u308F\u3051</span>
        <button class="sv-share-close" id="sv-share-close" type="button" aria-label="\u9589\u3058\u308B">${g("close")}</button>
      </div>
      <div class="sv-share-charm" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <div class="sv-share-video">
        <span class="sv-share-video-icon">${g("music")}</span>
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
    </div>`,document.body.appendChild(n);let a=()=>{n.hidden=!0};n.querySelector(".sv-share-backdrop").addEventListener("click",a),i("#sv-share-close").addEventListener("click",a),document.addEventListener("keydown",c=>{c.key==="Escape"&&!n.hidden&&(c.preventDefault(),c.stopPropagation(),a())},{capture:!0});let r=()=>{let c=n._shareState;if(!c)return;let d=i("#sv-share-ts-check")?.checked&&c.t>0,u=Mt(c.id,c.t,{includeTime:d}),o=i("#sv-share-url");o&&(o.value=u);let f=c.title?`${c.title}`:"\u5922\u5DDD\u304B\u306A\u3046 \u6B4C\u5531\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9",p=i("#sv-share-x");p&&(p.href=`https://twitter.com/intent/tweet?text=${encodeURIComponent(f)}&url=${encodeURIComponent(u)}`);let _=i("#sv-share-line");return _&&(_.href=`https://line.me/R/share?text=${encodeURIComponent(`${f}
${u}`)}`),u};i("#sv-share-ts-check").addEventListener("change",r),n._rebuild=r,i("#sv-share-url").addEventListener("focus",c=>c.target.select()),i("#sv-share-copy").addEventListener("click",async()=>{let c=i("#sv-share-url")?.value;if(!c)return;let d=!1;try{await navigator.clipboard.writeText(c),d=!0}catch{try{i("#sv-share-url").select(),d=document.execCommand("copy")}catch{}}let u=i("#sv-share-copy");u&&(u.textContent=d?"\u30B3\u30D4\u30FC\u3067\u304D\u307E\u3057\u305F":"\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093",u.classList.add("copied"),setTimeout(()=>{u.textContent="\u30EA\u30F3\u30AF\u3092\u30B3\u30D4\u30FC",u.classList.remove("copied")},1600))});let l=i("#sv-share-native");navigator.share&&l&&(l.hidden=!1,l.addEventListener("click",async()=>{let c=n._shareState,d=i("#sv-share-url")?.value;if(d)try{await navigator.share({title:c?.title||"",url:d})}catch{}}))}function s(){let a=i("#stream-viewer")?._currentStream;if(!a?.url)return;let r=L(a.url);if(!r)return;e();let l=i("#sv-share-modal"),c=t(G().t);l._shareState={id:r,t:c,title:a.title||""};let d=i("#sv-share-video-title");d&&(d.textContent=a.title||"(\u30BF\u30A4\u30C8\u30EB\u306A\u3057)");let u=i("#sv-share-ts-row"),o=i("#sv-share-ts-check"),f=i("#sv-share-ts-label");u&&(u.hidden=c<=5),o&&(o.checked=c>5),f&&(f.textContent=q(c)),l._rebuild?.(),l.hidden=!1}return{open:s}}var tt="idle",Ie={idle:["embedded","mini"],embedded:["fullscreen","mini","music-bar","idle"],fullscreen:["embedded","idle"],mini:["embedded","idle"],"music-bar":["embedded","idle"]};function Cs(){return tt}function Is(t){if(!["embedded","fullscreen"].includes(tt)||i("#sv-share-modal")?.hidden===!1||!h)return!1;if(t===" "){try{h.getPlayerState?.()===window.YT?.PlayerState?.PLAYING?h.pauseVideo():h.playVideo()}catch{}return!0}if(t==="ArrowLeft"||t==="ArrowRight"){try{let e=h.getCurrentTime?.()??0;h.seekTo(Math.max(0,e+(t==="ArrowRight"?10:-10)),!0)}catch{}return!0}return!1}function N(t){t!==tt&&(Ie[tt]?.includes(t)||console.warn(`[player] \u4E0D\u6B63\u306A\u30E2\u30FC\u30C9\u9077\u79FB: ${tt} \u2192 ${t}`),tt=t)}var B=null;function Hs(t){B=t}function Rs(t){xt=t}function Bs(t){yt=t}function oe(){return window.matchMedia("(max-width: 700px)").matches}function mt(){bt&&(clearInterval(bt),bt=null)}function Vt(){mt(),bt=setInterval(()=>{if(M(),!!$)try{let t=$.getDuration?.()||0,e=$.getCurrentTime?.()||0;A&&Qt(A,e);let s=t>0?Math.min(e/t*100,100):0,n=i("#yt-mini-progress-fill");n&&(n.style.width=`${s}%`);let r=$.getPlayerState?.()===window.YT?.PlayerState?.PLAYING,l=i("#yt-mini-play");l&&l.setAttribute("data-playing",r?"1":"0")}catch{}},400)}function at(){if(mt(),$){try{$.destroy()}catch{}$=null}let t=i("#yt-player-container");t&&(t.innerHTML="")}function Pe(){if($?.getCurrentTime)try{return $.getCurrentTime()}catch{}return Math.max(0,ut+(Date.now()-qt)/1e3)}function Z(t=i("#stream-viewer")){return!!t&&(t.classList.contains("sv-minified")||t.classList.contains("sv-music-minified"))}function M(){let t=i("#stream-viewer");if(!Z(t))return;let e=i("#sv-player-wrap"),s=t.classList.contains("sv-music-minified")?document.querySelector("#music-bar .mbar-video-wrap"):document.querySelector("#yt-player-panel .yt-mini-video-wrap");if(!e||!s)return;let n=s.getBoundingClientRect();e.style.left=`${n.left}px`,e.style.top=`${n.top}px`,e.style.width=`${n.width}px`,e.style.height=`${n.height}px`}function Ve(){let t=i("#stream-viewer"),e=t?._currentStream;if(!t||!e||!h)return!1;ue();let s=i("#yt-player-panel");if(!s)return!1;A=e;try{ut=Math.floor(h.getCurrentTime?.()??0)}catch{ut=0}qt=Date.now();let n=i("#yt-mini-title");n&&(n.textContent=e.title||"");let a=i("#yt-mini-hint");a&&(a.innerHTML=`${g("chevronUp")} \u30BF\u30C3\u30D7\u3057\u3066\u914D\u4FE1\u30D3\u30E5\u30FC\u30EF\u30FC\u3078\u623B\u308B`),s.classList.add("has-stream"),s.hidden=!1,$=h,h=null,t.classList.add("sv-minified"),document.body.classList.add("has-sv-mini"),document.body.style.overflow="",N("mini"),vt(),H(),M(),requestAnimationFrame(M),setTimeout(M,120),setTimeout(M,400),window.addEventListener("resize",M),Vt();try{let r=$.getPlayerState?.();i("#yt-mini-play")?.setAttribute("data-playing",r===window.YT?.PlayerState?.PLAYING?"1":"0")}catch{}return st(i("#yt-mini-vol-slider"),i("#yt-mini-vol-btn"),null,J()),!0}function ce(){let t=i("#stream-viewer");if(!t?.classList.contains("sv-minified"))return!1;window.removeEventListener("resize",M),mt(),t.classList.remove("sv-minified"),document.body.classList.remove("has-sv-mini");let e=i("#sv-player-wrap");e&&(e.style.cssText=""),h=$,$=null;let s=i("#yt-player-panel");return s&&(s.hidden=!0),Nt(),H(),setTimeout(()=>{i("#sv-close")?.focus({preventScroll:!0})},50),!0}function It(){let t=i("#stream-viewer");if(!t?.classList.contains("sv-music-minified"))return!1;window.removeEventListener("resize",M),mt(),t.classList.remove("sv-music-minified"),document.body.classList.remove("has-sv-music");let e=i("#sv-player-wrap");return e&&(e.style.cssText=""),h=$,$=null,Nt(),H(),setTimeout(()=>{i("#sv-close")?.focus({preventScroll:!0})},50),!0}function de(){let t=i("#stream-viewer");if(!t?.classList.contains("sv-music-minified"))return!1;window.removeEventListener("resize",M),mt(),X(),++R,t.classList.remove("sv-music-minified"),document.body.classList.remove("has-sv-music"),t.hidden=!0,t._currentStream=null;let e=i("#sv-player-wrap");return e&&(e.style.cssText="",e.innerHTML=""),at(),A=null,N("idle"),H(),!0}function Ae(){let t=i("#stream-viewer"),e=t?._currentStream;if(!t||t.hidden||!e?.url)return;let s=At(G().t),n={...e,title:e.title||(e.isMv?"\u52D5\u753B":"\u6B4C\u67A0"),type:e.isMv?e.type||"original":"stream",sub:e.isMv?e.originalArtist||e.character||e.sub||"":`${F(e.date)} \u7B2C${e.index}\u67A0`,_stream:e};if(!h){++R,X(),z=!1,t.classList.remove("sv-fullscreen"),document.body.classList.remove("has-sv-fullscreen"),i("#sv-fullscreen-btn")?.setAttribute("aria-pressed","false"),t.hidden=!0,t._currentStream=null;let c=i("#sv-player-wrap");c&&(c.innerHTML=""),document.body.style.overflow="",A=null,N("idle"),B.setSidebarHidden(!1),vt(),H(),le().then(d=>d?.playVideo?.(n,s));return}try{ut=Math.floor(h.getCurrentTime?.()??s)}catch{ut=s}qt=Date.now(),$=h,h=null,A=null,z=!1,t.classList.remove("sv-fullscreen","sv-minified"),N("music-bar"),t.classList.add("sv-music-minified"),document.body.classList.remove("has-sv-fullscreen","has-sv-mini"),document.body.classList.add("has-sv-music"),document.body.style.overflow="",t.hidden=!1;let a=i("#yt-player-panel");a&&(a.hidden=!0),vt(),H(),M(),requestAnimationFrame(M),setTimeout(M,120),setTimeout(M,400),window.addEventListener("resize",M),Vt();let r=$,l=c=>{if(!($!==r||!t.classList.contains("sv-music-minified"))){if(!c?.adoptExternalPlayer){It();return}c.adoptExternalPlayer(n,r,{restore:It,close:de}),M()}};K&&i("#music-bar")?l(K):le().then(l),M(),requestAnimationFrame(M),setTimeout(M,120),setTimeout(M,400)}function $t(){let t=i("#stream-viewer");if(t?.classList.contains("sv-music-minified"))return de();if(!t?.classList.contains("sv-minified"))return!1;window.removeEventListener("resize",M),X(),++R,t.classList.remove("sv-minified"),document.body.classList.remove("has-sv-mini"),t.hidden=!0,t._currentStream=null;let e=i("#sv-player-wrap");e&&(e.style.cssText="",e.innerHTML=""),at();let s=i("#yt-player-panel");return s&&(s.hidden=!0),A=null,N("idle"),B.setSidebarHidden(!1),H(),!0}var ot=null;function At(t=0){let e=[h,$];for(let s of e)try{let n=s?.getCurrentTime?.();if(Number.isFinite(n))return Math.max(0,Math.floor(n))}catch{}return Math.max(0,Math.floor(Number(t)||0))}function H(){let t=i("#stream-viewer"),s=t&&!t.hidden&&!Z(t)&&t._currentStream?.url?L(t._currentStream.url):"",n=s?At(G().t):0;rt({v:s||"",t:n>5?n:0},{replace:!0}),s&&_t(t._currentStream,n),s&&!ot&&(ot=setInterval(H,5e3)),!s&&ot&&(clearInterval(ot),ot=null)}var ne=new URLSearchParams(location.search).get("pl");async function Ys(){if(!ne)return;let t=null;try{let n=ne.replace(/-/g,"+").replace(/_/g,"/"),a=Uint8Array.from(atob(n),r=>r.charCodeAt(0));t=JSON.parse(new TextDecoder().decode(a))}catch{return}if(!t||typeof t.n!="string"||!Array.isArray(t.s))return;let e=t.n.slice(0,60)||"\u5171\u6709\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8",s=t.s.filter(n=>typeof n=="string"&&n.length<100).slice(0,300);if(s.length){if(!confirm(`\u5171\u6709\u3055\u308C\u305F\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u300C${e}\u300D\uFF08${s.length}\u4EF6\uFF09\u3092\u53D6\u308A\u8FBC\u307F\u307E\u3059\u304B\uFF1F`)){rt({},{replace:!0});return}try{let n=await import("./chunk-NW4ZWCNY.js"),a=n.createPlaylist(e);for(let r of s)n.addStreamToPlaylist(a.id,r);rt({tab:"playlists"},{replace:!0}),B.activateTab("playlists",{updateUrl:!1})}catch{}}}async function Ds(){let t=G();if(!t.v)return!1;let e=t.v,s=t.t;try{await B.ensureFullData()}catch{}let n=[];P.channelData?.combined&&n.push(P.channelData.combined),Object.values(P.channelData?.channels||{}).forEach(a=>{a&&n.push(a)});for(let a of n){let r=(a.streams||[]).find(l=>L(l.url)===e);if(r)return C(r,s),!0;if((a.streams||[]).some(l=>l.unavailable&&L(l.hiddenUrl)===e))return rt({v:"",t:0},{replace:!0}),setTimeout(()=>alert("\u3053\u306E\u914D\u4FE1\u306F\u975E\u516C\u958B\u306B\u306A\u3063\u3066\u3044\u308B\u305F\u3081\u3001\u518D\u751F\u3067\u304D\u307E\u305B\u3093\u3002"),0),!1}try{let l=((await(await fetch("data/music.json")).json())?.videos||[]).find(c=>L(c.url)===e);if(l)return C({url:l.url,title:l.title,isMv:!0},s),!0}catch{}return C({url:`https://www.youtube.com/watch?v=${e}`,title:"",isMv:!0},s),!0}function qe(t,e=0,s=""){let n=L(t);if(!n)return;if(oe()){window.open(Lt(t,e),"_blank","noopener");return}{let d=i("#stream-viewer");if(d&&!d.hidden&&!z)if(Z(d))$t();else{++R,d.hidden=!0,d._currentStream=null,h=null;let u=i("#sv-player-wrap");u&&(u.innerHTML=""),document.body.style.overflow="",A=null,yt={},N("idle"),vt(),H()}}me(),ue();let a=i("#yt-player-container"),r=i("#yt-player-panel");if(!a||!r)return;at();let l=i("#yt-mini-title");l&&(l.textContent=s||"\u30A4\u30F3\u30E9\u30A4\u30F3\u518D\u751F");let c=i("#yt-mini-hint");c&&(c.innerHTML=A?`${g("chevronUp")} \u30BF\u30C3\u30D7\u3057\u3066\u914D\u4FE1\u30D3\u30E5\u30FC\u30EF\u30FC\u3078\u623B\u308B`:""),r.classList.toggle("has-stream",!!A),r.hidden=!1,N("mini"),fe(()=>{let d=document.createElement("div");a.appendChild(d);try{$=new window.YT.Player(d,{videoId:n,width:"100%",height:"100%",playerVars:{autoplay:1,playsinline:1,rel:0,controls:0,disablekb:1,modestbranding:1,...e>0?{start:Math.floor(e)}:{}},events:{onReady:u=>{let o=J();try{u.target.setVolume(o)}catch{}if(st(i("#yt-mini-vol-slider"),i("#yt-mini-vol-btn"),null,o),e>5)try{u.target.seekTo(e,!0)}catch{}Vt()},onStateChange:u=>{let o=u.data===window.YT.PlayerState.PLAYING,f=i("#yt-mini-play");f&&f.setAttribute("data-playing",o?"1":"0")}}})}catch{let o=e>0?`&start=${Math.floor(e)}`:"";a.innerHTML=`<iframe src="https://www.youtube.com/embed/${n}?autoplay=1&playsinline=1${o}" frameborder="0" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe>`}})}function ue(){if(i("#yt-player-panel"))return;let t=document.createElement("div");t.id="yt-player-panel",t.hidden=!0,t.innerHTML=`
    <div class="yt-mini-video-wrap">
      <div id="yt-player-container"></div>
    </div>
    <div class="yt-mini-progress-wrap">
      <div class="yt-mini-progress-bar" id="yt-mini-progress-bar" title="\u30AF\u30EA\u30C3\u30AF\u3067\u30B7\u30FC\u30AF">
        <div class="yt-mini-progress-fill" id="yt-mini-progress-fill"></div>
      </div>
    </div>
    <div class="yt-mini-bar">
      <button class="yt-mini-play-btn" id="yt-mini-play" type="button" data-playing="0" aria-label="\u518D\u751F/\u505C\u6B62">${g("play")}<span class="play-pause-icon">${g("pause")}</span></button>
      <button class="yt-mini-info yt-mini-restore" id="yt-mini-restore" type="button" aria-label="\u914D\u4FE1\u30D3\u30E5\u30FC\u30EF\u30FC\u3078\u623B\u308B">
        <span class="yt-mini-stream-title" id="yt-mini-title">\u30A4\u30F3\u30E9\u30A4\u30F3\u518D\u751F</span>
        <span class="yt-mini-hint" id="yt-mini-hint"></span>
      </button>
      <div class="yt-mini-vol-wrap">
        <button class="vol-btn" id="yt-mini-vol-btn" type="button" aria-label="\u97F3\u91CF">${g("volume")}</button>
        <input class="vol-slider" id="yt-mini-vol-slider" type="range" min="0" max="100" value="100" aria-label="\u97F3\u91CF">
      </div>
      <button id="yt-player-close" type="button" class="yt-mini-close-btn" aria-label="\u9589\u3058\u308B">${g("close")}</button>
    </div>
  `,document.body.appendChild(t),i("#yt-player-close").addEventListener("click",()=>{t.hidden=!0,!$t()&&(at(),A=null,N("idle"))}),i("#yt-mini-play").addEventListener("click",()=>{if($)try{$.getPlayerState?.()===window.YT?.PlayerState?.PLAYING?$.pauseVideo():$.playVideo()}catch{}}),i("#yt-mini-restore").addEventListener("click",()=>{ce()||A&&C(A,Pe())}),i("#yt-mini-progress-bar").addEventListener("click",n=>{if(!$)return;let r=n.currentTarget.getBoundingClientRect(),l=Math.max(0,Math.min(1,(n.clientX-r.left)/r.width));try{let c=$.getDuration?.()||0;c>0&&$.seekTo(l*c,!0)}catch{}});let e=i("#yt-mini-vol-slider"),s=i("#yt-mini-vol-btn");if(e){let n=J();e.value=n,e.style.setProperty("--pct",`${n}%`),s&&(s.innerHTML=dt(n)),e.addEventListener("input",a=>{let r=parseInt(a.target.value);if(a.target.style.setProperty("--pct",`${r}%`),Pt(r),s&&(s.innerHTML=dt(r)),$)try{$.setVolume(r)}catch{}})}if(s){let n=80;s.addEventListener("click",()=>{if(!e)return;let a=parseInt(e.value),r=a>0?0:n||80;a>0&&(n=a),st(e,s,$,r)})}}var ve=!1,pe=[];window.onYouTubeIframeAPIReady=()=>{ve=!0,pe.splice(0).forEach(t=>t()),import("./chunk-SIZZMPZL.js").then(t=>t.notifyYtReady()).catch(()=>{})};function me(){if(document.getElementById("yt-iframe-api-script"))return;let t=document.createElement("script");t.id="yt-iframe-api-script",t.src="https://www.youtube.com/iframe_api",document.head.appendChild(t)}function fe(t){if(ve&&window.YT?.Player){t();return}pe.push(t)}var J=()=>Math.max(0,Math.min(100,parseInt(localStorage.getItem("kanaVol")??"100")||100)),Pt=t=>localStorage.setItem("kanaVol",String(t)),dt=()=>g("volume");function st(t,e,s,n){if(t&&(t.value=n,t.style.setProperty("--pct",`${n}%`)),e&&(e.innerHTML=dt(n)),s)try{s.setVolume(n)}catch{}}var h=null,R=0,A=null,ut=0,qt=0,z=!1,xt="timeline",yt={},D={},{showProposeModal:Ne,showBulkProposeModal:He,updateBulkBtn:ae}=ee({getCurrentTime:()=>h?.getCurrentTime?.()??null,getCommunityTs:()=>D}),Re=se({getCurrentTime:t=>At(t)});function Be(){Re.open()}var Et=new Map,O=!1,j=!1,$=null,bt=null,ht=null,be="kanauViewerSetlistCollapsed",U=!1;function Nt(){xt=P.activeTab||"timeline",N("embedded"),B.syncTabUi()}function vt(){let t=yt;yt={},B.activateTab(xt||"timeline",t)}function Ye(){z=!0,N("fullscreen");let t=i("#stream-viewer");if(!t)return;t.classList.add("sv-fullscreen"),document.body.classList.add("has-sv-fullscreen"),document.body.style.overflow="hidden";let e=i("#sv-close");e&&e.setAttribute("data-tooltip","\u901A\u5E38\u8868\u793A\u306B\u623B\u308B\uFF08Esc\uFF09");let s=i("#sv-fullscreen-btn");s&&s.setAttribute("aria-pressed","true")}var W=-1;async function De(t){if(D={},!t?.channel||t?.index==null)return;let e=`${t.channel}:${t.index}`;if(Et.has(e)){D=Et.get(e)||{};let a=i("#stream-viewer");if(!a||a._currentStream!==t)return;let r=i("#sv-setlist");r&&et(r,t.songs,Q(t),W),ae(t);return}try{let a=await Xt(t.channel,t.index);if(!a)return;for(let r of a)D[r.songIndex]||(D[r.songIndex]=[]),D[r.songIndex].push({timeSeconds:r.timeSeconds,note:r.note??null});Et.set(e,D)}catch{}let s=i("#stream-viewer");if(!s||s._currentStream!==t)return;let n=i("#sv-setlist");n&&et(n,t.songs,Q(t),W),ae(t)}var Ht="kanauViewerQueueCollapsed",T=null,pt=!1;function nt(t){let e=T,s=e?.items?.[t];if(s){e.idx=t,pt=!0;try{s.kind==="mv"?C({url:s.video.url,title:s.video.title,isMv:!0}):C(s.stream)}finally{pt=!1}}}function Ue(t){t?.items?.length&&(T={name:t.name||"\u30DE\u30A4\u30EA\u30B9\u30C8",items:t.items,idx:0,repeat:localStorage.getItem("kanauListRepeat")==="1",collapsed:localStorage.getItem(Ht)==="1"},nt(Math.max(0,Math.min(t.idx||0,t.items.length-1))))}function Us(t,e=0,s=0){if(!t?.length)return!1;let n=t.filter(r=>r?.url).map((r,l)=>r._stream?{kind:"stream",key:r._stream.url||`stream:${l}`,stream:r._stream}:{kind:"mv",key:`mv:${L(r.url)||l}`,video:{...r,isMv:!0}});if(!n.length)return!1;T={name:"\u97F3\u697D\u30D7\u30EC\u30A4\u30E4\u30FC\u306E\u30AD\u30E5\u30FC",items:n,idx:Math.max(0,Math.min(e,n.length-1)),repeat:localStorage.getItem("kanauListRepeat")==="1",collapsed:localStorage.getItem(Ht)==="1"};let a=T.items[T.idx];pt=!0;try{a.kind==="mv"?C({...a.video,isMv:!0},s):C(a.stream,s)}finally{pt=!1}return!0}function Rt(){let t=T;if(!t?.items?.length)return"";let e=t.items[t.idx],s=e?.kind==="mv"?e.video?.title||"\u52D5\u753B":e?.stream?.title||"\u914D\u4FE1";return`
    <div class="sv-bp-section sv-queue-section${t.collapsed?" is-collapsed":""}">
      <div class="sv-bp-sh sv-queue-head">${g("playlist")} ${y(t.name)}
        <span class="sv-bp-sh-sub">\uFF08${t.idx+1} / ${t.items.length}\uFF09</span>
        <span class="sv-queue-current">${y(s)}</span>
        <button class="sv-queue-toggle" type="button"
          data-svq-action="toggle" aria-expanded="${!t.collapsed}"
          title="${t.collapsed?"\u30AD\u30E5\u30FC\u3092\u958B\u304F":"\u30AD\u30E5\u30FC\u3092\u9589\u3058\u308B"}">${t.collapsed?"\u958B\u304F":"\u9589\u3058\u308B"}</button>
        <button class="sv-queue-repeat${t.repeat?" is-on":""}" type="button"
          data-svq-action="repeat" aria-pressed="${t.repeat}"
          title="\u30EA\u30B9\u30C8\u30EA\u30D4\u30FC\u30C8\uFF08ON: \u6700\u5F8C\u307E\u3067\u518D\u751F\u3057\u305F\u3089\u5148\u982D\u3078\u623B\u308B\uFF09">${g("repeat")} \u30EA\u30D4\u30FC\u30C8</button>
      </div>
      <div class="sv-queue-list">
        ${t.items.map((n,a)=>{let r=n.kind==="mv"?n.video?.title||"\u52D5\u753B":n.stream?.title||"\u914D\u4FE1",l=n.kind==="mv"?g("video"):g("calendar"),c=n.kind==="mv"?"\u52D5\u753B":`${F(n.stream?.date)}\u3000\u7B2C${n.stream?.index}\u67A0`;return`<button class="sv-queue-row${a===t.idx?" is-current":""}" type="button"
            data-svq-action="jump" data-svq-idx="${a}">
            <span class="sv-queue-num">${a+1}</span>
            <span class="sv-queue-title">${y(r)}</span>
            <span class="sv-queue-meta">${l} ${y(c)}</span>
          </button>`}).join("")}
      </div>
    </div>`}function he(t){let e=t.target.closest("[data-svq-action]");if(!e||!T)return!1;if(e.dataset.svqAction==="jump"){let s=parseInt(e.dataset.svqIdx,10);return!Number.isNaN(s)&&s!==T.idx&&nt(s),!0}if(e.dataset.svqAction==="repeat"){T.repeat=!T.repeat;try{localStorage.setItem("kanauListRepeat",T.repeat?"1":"0")}catch{}return e.classList.toggle("is-on",T.repeat),e.setAttribute("aria-pressed",String(T.repeat)),!0}if(e.dataset.svqAction==="toggle"){T.collapsed=!T.collapsed;try{localStorage.setItem(Ht,T.collapsed?"1":"0")}catch{}let s=e.closest(".sv-queue-section");return s&&(s.outerHTML=Rt()),Bt(i("#sv-below-player")),!0}return!1}function Bt(t){if(T?.collapsed)return;let e=t?.querySelector?.(".sv-queue-list"),s=e?.querySelector(".sv-queue-row.is-current");e&&s&&(e.scrollTop=Math.max(0,s.offsetTop-e.clientHeight/2))}function gt(t,e,s){if(e<0)return null;for(let n=e+s;n>=0&&n<t.length;n+=s)if(t[n].url)return t[n];return null}function ye(){let t=P.data?.streams||[],s=i("#stream-viewer")?._currentStream;if(!s)return;let n=t.findIndex(a=>a.channel===s.channel&&a.index===s.index);C(gt(t,n,1))}async function ge(t){let e=await Yt(),s=L(t?.url);if(!s||!e.length)return;let n=e.findIndex(r=>L(r.url)===s);if(n<0||n>=e.length-1)return;let a=e[n+1];C({...a,isMv:!0})}async function Oe(t){let e=await Yt(),s=L(t?.url);if(!s||!e.length)return;let n=e.findIndex(a=>L(a.url)===s);n<=0||C({...e[n-1],isMv:!0})}function we(t){if(!t||Z(t))return;let e=h||$;if(j&&e){try{e.seekTo(0,!0),e.playVideo()}catch{}return}if(T?.items?.length){let n=T;n.idx<n.items.length-1?nt(n.idx+1):n.repeat&&nt(0);return}if(!O)return;let s=t._currentStream;s?.isMv?ge(s):ye()}function X(){ht&&(clearInterval(ht),ht=null)}function je(t,e){X();let s=!1;ht=setInterval(()=>{if(t!==R||e.hidden||!h){X();return}try{let n=h.getPlayerState?.();n===window.YT?.PlayerState?.ENDED?(s||we(e),s=!0):n===window.YT?.PlayerState?.PLAYING&&(s=!1);let a=h.getCurrentTime?.()??0,r=e._currentStream;if(r?.songs?.length){let l=Q(r),c=-1;for(let d=0;d<r.songs.length;d++)l[d]!=null&&a>=l[d]&&(c=d);c!==W&&(W=c,ze(c))}}catch{}},700)}function ze(t){let e=i("#sv-setlist");if(!e)return;e.querySelectorAll(".sv-song").forEach((n,a)=>n.classList.toggle("is-current",a===t))}function $e(t){U=!!t;try{localStorage.setItem(be,U?"1":"0")}catch{}let e=i("#stream-viewer .sv-panel"),s=i("#sv-setlist-toggle");e&&e.classList.toggle("is-setlist-collapsed",U),s&&(s.textContent=U?"\u958B\u304F":"\u7573\u3080",s.setAttribute("data-tooltip",U?"\u30BB\u30C3\u30C8\u30EA\u30B9\u30C8\u3092\u958B\u304F":"\u30BB\u30C3\u30C8\u30EA\u30B9\u30C8\u3092\u6298\u308A\u305F\u305F\u3080"),s.setAttribute("aria-expanded",String(!U)))}function Fe(){try{U=localStorage.getItem(be)==="1"}catch{}$e(U)}function Ge(){let t=P.data?.streams||[],s=i("#stream-viewer")?._currentStream;if(!s)return;let n=t.findIndex(a=>a.channel===s.channel&&a.index===s.index);C(gt(t,n,-1))}function xe(){let t=h||$;if(t)try{t.getPlayerState?.()===window.YT?.PlayerState?.PLAYING?t.pauseVideo?.():t.playVideo?.()}catch{}}function wt(t){Ot('.sv-bp-control-btn[data-bp-action="toggle-play"]').forEach(e=>{e.innerHTML=t?g("pause"):g("play"),e.setAttribute("data-tooltip",t?"\u4E00\u6642\u505C\u6B62":"\u518D\u751F"),e.setAttribute("aria-label",t?"\u4E00\u6642\u505C\u6B62":"\u518D\u751F"),e.setAttribute("aria-pressed",String(t))})}function Se(){return'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>'}function _e(t){return Ft().some(e=>(e.streams||[]).includes(t))}function ke(t,e,s){import("./chunk-NW4ZWCNY.js").then(n=>{n.showAddToPlaylistModal(t,e,{onChange:a=>{s?.classList.toggle("is-saved",!!a),s?.setAttribute("aria-pressed",String(!!a)),s&&s.setAttribute("data-tooltip",a?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58")}})}).catch(()=>{})}function Qe(t){return t.length?t.map(e=>{let s=zt(e.stream.url)||it(e.stream.url);return`<button class="sv-side-rel-card" type="button" data-bp-action="open-stream" data-bp-channel="${y(e.stream.channel)}" data-bp-index="${e.stream.index}">
      ${s?`<img class="sv-side-rel-thumb" src="${y(s)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<span class="sv-side-rel-thumb sv-side-rel-thumb--empty"></span>'}
      <span class="sv-side-rel-body">
        <span class="sv-side-rel-title">${y(e.stream.title||"\u914D\u4FE1")}</span>
        <span class="sv-side-rel-meta">${F(e.stream.date)} / ${e.overlap}\u66F2\u4E00\u81F4</span>
        <span class="sv-side-rel-songs">${e.sharedSongs.map(n=>y(n)).join("\u3001")}</span>
      </span>
    </button>`}).join(""):'<div class="sv-side-empty">\u540C\u3058\u66F2\u3092\u6B4C\u3063\u305F\u914D\u4FE1\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093</div>'}function Ke(t){let e=i("#sv-side-related");e&&(e.innerHTML=`
    <div class="sv-side-related-head">
      <span>\u95A2\u9023\u914D\u4FE1</span>
      <span>${t.length?`${t.length}\u4EF6`:""}</span>
    </div>
    <div class="sv-side-related-list">${Qe(t)}</div>
  `)}function Te(t){return/縦型|たて配信|タテ|#?shorts|ショート|vertical/i.test(t?.title||"")||/\/shorts\//.test(t?.url||"")}function ie(t,e){if(!t)return`<div class="sv-bp-nav-card sv-bp-nav-empty">${y(e==="newer"?"\u6700\u65B0\u914D\u4FE1":"\u6700\u521D\u306E\u914D\u4FE1")}</div>`;let s=it(t.url),n=e==="newer"?"\u65B0\u3057\u3044\u914D\u4FE1 \u2192":"\u2190 \u53E4\u3044\u914D\u4FE1";return`<button class="sv-bp-nav-card ${Te(t)?"sv-bp-nav-card--portrait":"sv-bp-nav-card--landscape"}" type="button" data-bp-action="open-stream" data-bp-channel="${y(t.channel)}" data-bp-index="${t.index}">
    <div class="sv-bp-nav-dir">${y(n)}</div>
    ${s?`<img class="sv-bp-nav-thumb" src="${y(s)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="sv-bp-nav-thumb sv-bp-nav-thumb--empty"></div>'}
    <div class="sv-bp-nav-info">
      <div class="sv-bp-nav-title">${y(t.title||"\u914D\u4FE1")}</div>
      <div class="sv-bp-nav-meta">${F(t.date)}\u3000${t.songs.length}\u66F2</div>
    </div>
  </button>`}function We(t){let e=i("#sv-below-player");if(!e)return;let s=P.data?.streams||[],n=s.findIndex(o=>o.channel===t.channel&&o.index===t.index),a=gt(s,n,1),r=gt(s,n,-1),l=new Set(t.songs.map(o=>o.title)),c=s.filter((o,f)=>f!==n).map(o=>{let f=o.songs.filter(p=>l.has(p.title));return{stream:o,overlap:f.length,sharedSongs:f.slice(0,3).map(p=>p.title)}}).filter(o=>o.overlap>0&&o.stream.url).sort((o,f)=>f.overlap-o.overlap).slice(0,8),d=jt(t),u=_e(d);e.innerHTML=`
    <div class="sv-bp-wrap">
      ${Rt()}

      <!-- \u64CD\u4F5C + \u524D\u5F8C\u30CA\u30D3 -->
      <div class="sv-bp-section sv-bp-section--nav">
        <div class="sv-bp-control-bar">
          <button class="sv-bp-control-btn" type="button" data-bp-action="prev-stream"
            ${r?"":"disabled"} data-tooltip="\u524D\u306E\u914D\u4FE1" aria-label="\u524D\u306E\u914D\u4FE1">${g("previous")}</button>
          <button class="sv-bp-control-btn sv-bp-control-btn--play" type="button" data-bp-action="toggle-play"
            data-tooltip="\u518D\u751F / \u4E00\u6642\u505C\u6B62" aria-label="\u518D\u751F / \u4E00\u6642\u505C\u6B62">${g("play")}</button>
          <button class="sv-bp-control-btn" type="button" data-bp-action="next-stream"
            ${a?"":"disabled"} data-tooltip="\u6B21\u306E\u914D\u4FE1" aria-label="\u6B21\u306E\u914D\u4FE1">${g("next")}</button>
          <label class="sv-bp-ap-label" for="sv-ap-check">
            <span class="sv-bp-ap-switch${O?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-ap-check" class="sv-bp-ap-check"${O?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u9023\u7D9A\u518D\u751F
          </label>
          <label class="sv-bp-ap-label" for="sv-repeat-check">
            <span class="sv-bp-ap-switch${j?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-repeat-check" class="sv-bp-ap-check"${j?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u30EA\u30D4\u30FC\u30C8
          </label>
          <button class="sv-bp-control-btn sv-bp-bookmark-btn${u?" is-saved":""}" type="button"
            data-bp-action="bookmark-stream" aria-pressed="${u}" data-tooltip="${u?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}"
            aria-label="${u?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}">${Se()}</button>
        </div>
        <div class="sv-bp-next-hint">
          ${a?`\u6B21\uFF1A${y(a.title||"\u6B21\u306E\u914D\u4FE1")}`:"\u6700\u5F8C\u306E\u914D\u4FE1\u3067\u3059"}
        </div>
        <div class="sv-bp-nav-cards">
          ${ie(r,"newer")}
          ${ie(a,"older")}
        </div>
        <div class="sv-bp-info-compact">
          <span>${F(t.date)}</span>
          <span>\u7B2C${t.index}\u67A0</span>
          <span>${t.songs.length}\u66F2</span>
        </div>
      </div>

    </div>
  `,Ke(c),e.onchange=o=>{let f=o.target.closest("#sv-ap-check"),p=o.target.closest("#sv-repeat-check");if(f){O=f.checked;let _=f.closest(".sv-bp-ap-switch");_&&_.classList.toggle("sv-bp-ap-switch--on",O)}if(p){j=p.checked;let _=p.closest(".sv-bp-ap-switch");_&&_.classList.toggle("sv-bp-ap-switch--on",j)}},e.onclick=o=>{if(he(o))return;let f=o.target.closest("[data-bp-action]");if(!f)return;let p=f.dataset.bpAction;if(p==="open-stream"){let _=f.dataset.bpChannel,x=parseInt(f.dataset.bpIndex,10),v=(P.data?.streams||[]).find(m=>m.channel===_&&m.index===x);v&&C(v)}else p==="prev-stream"?Ge():p==="next-stream"?ye():p==="toggle-play"?xe():p==="bookmark-stream"&&ke(d,t.title||"\u914D\u4FE1",f)},Bt(e);try{let o=(h||$)?.getPlayerState?.()===window.YT?.PlayerState?.PLAYING;wt(o)}catch{}}var ct=null;async function Yt(){if(ct)return ct;try{ct=(await(await fetch("data/music.json")).json())?.videos||[]}catch{ct=[]}return ct}function Je(t){let e=String(t||"");return e=e.replace(/【[^】]*】/g," "),e=e.replace(/^\s*MV[⌇|｜♪♬:：\-\s]*/i," "),e=e.split(/[\/／|｜]/)[0],e=e.replace(/歌ってみた|covered?\s*(by.*)?$/gi," "),e.trim()}async function Xe(t){let e=i("#sv-below-player");if(!e)return;try{await B.ensureFullData()}catch{}let s=await Yt();if(i("#stream-viewer")?._currentStream!==t)return;let n=P.channelData?.combined?.streams||P.data?.streams||[],a=Y(Je(t.title)),r=[];if(a.length>1)for(let b of n){let S=(b.songs||[]).find(E=>{let V=Y(E.title);return V===a||V.length>1&&(V.includes(a)||a.includes(V))});S&&r.push({stream:b,songTitle:S.title})}let l=r.filter(b=>b.stream.url).slice(0,8),c={original:"\u30AA\u30EA\u30B8\u30CA\u30EB",office:"Re:AcT",character:"\u30AD\u30E3\u30E9\u30BD\u30F3",cover:"\u30AB\u30D0\u30FC"},d=s.find(b=>b.url===t.url),u=s.filter(b=>b.url!==t.url).sort((b,S)=>{let E=d&&b.type===d.type?1:0,V=d&&S.type===d.type?1:0;return E!==V?V-E:(S.publishedAt||"").localeCompare(b.publishedAt||"")}).slice(0,12),o=s.findIndex(b=>L(b.url)===L(t.url)),f=o>=0&&o<s.length-1?s[o+1]:null,p=o>0?s[o-1]:null,_=d||s.find(b=>L(b.url)===L(t.url)),x=_?"mv:"+_.id:"",v=x?_e(x):!1,m=T,w=!!m?.items?.length,k=w&&m.idx>0||!!p,I=w&&m.idx<m.items.length-1||!!f;e.innerHTML=`
    <div class="sv-bp-wrap">
      ${Rt()}
      <!-- \u64CD\u4F5C\uFF08\u6B4C\u67A0\u30D3\u30E5\u30FC\u30EF\u30FC\u3068\u540C\u3058: \u524D\u3078 / \u518D\u751F\u505C\u6B62 / \u6B21\u3078 / \u9023\u7D9A\u518D\u751F / \u30EA\u30D4\u30FC\u30C8 / \u681E\uFF09-->
      <div class="sv-bp-section sv-bp-section--nav">
        <div class="sv-bp-control-bar">
          <button class="sv-bp-control-btn" type="button" data-mv-action="mv-prev"
            ${k?"":"disabled"} data-tooltip="\u524D\u306E\u52D5\u753B" aria-label="\u524D\u306E\u52D5\u753B">${g("previous")}</button>
          <button class="sv-bp-control-btn sv-bp-control-btn--play" type="button" data-mv-action="toggle-play"
            data-tooltip="\u518D\u751F / \u4E00\u6642\u505C\u6B62" aria-label="\u518D\u751F / \u4E00\u6642\u505C\u6B62">${g("play")}</button>
          <button class="sv-bp-control-btn" type="button" data-mv-action="mv-next"
            ${I?"":"disabled"} data-tooltip="\u6B21\u306E\u52D5\u753B" aria-label="\u6B21\u306E\u52D5\u753B">${g("next")}</button>
          <label class="sv-bp-ap-label" for="sv-ap-check">
            <span class="sv-bp-ap-switch${O?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-ap-check" class="sv-bp-ap-check"${O?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u9023\u7D9A\u518D\u751F
          </label>
          <label class="sv-bp-ap-label" for="sv-repeat-check">
            <span class="sv-bp-ap-switch${j?" sv-bp-ap-switch--on":""}">
              <input type="checkbox" id="sv-repeat-check" class="sv-bp-ap-check"${j?" checked":""}>
              <span class="sv-bp-ap-knob"></span>
            </span>
            \u30EA\u30D4\u30FC\u30C8
          </label>
          <button class="sv-bp-control-btn sv-bp-bookmark-btn${v?" is-saved":""}" type="button"
            data-mv-action="bookmark-mv" data-mv-key="${y(x)}" aria-pressed="${v}"
            data-tooltip="${v?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}"
            aria-label="${v?"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58\u6E08\u307F":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u306B\u4FDD\u5B58"}">${Se()}</button>
        </div>
        <div class="sv-bp-next-hint">
          ${f?`\u6B21\uFF1A${y(f.title||"\u6B21\u306E\u52D5\u753B")}`:'<span class="sv-bp-ap-hint--end">\uFF08\u6700\u5F8C\u306E\u52D5\u753B\uFF09</span>'}
        </div>
      </div>
      ${l.length?`
      <div class="sv-bp-section">
        <div class="sv-bp-sh">${g("mic")} \u3053\u306E\u66F2\u304C\u6B4C\u308F\u308C\u305F\u6B4C\u67A0 <span class="sv-bp-sh-sub">\uFF08\u5168${r.length}\u56DE\uFF09</span></div>
        <div class="sv-bp-related-list">
          ${l.map(b=>{let S=it(b.stream.url);return`<button class="sv-bp-rel-card" type="button" data-mv-action="open-stream" data-mv-channel="${y(b.stream.channel)}" data-mv-index="${b.stream.index}">
              ${S?`<img class="sv-bp-rel-thumb" src="${y(S)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="sv-bp-rel-thumb sv-bp-rel-thumb--empty"></div>'}
              <div class="sv-bp-rel-info">
                <div class="sv-bp-rel-title">${y(b.stream.title||"\u914D\u4FE1")}</div>
                <div class="sv-bp-rel-meta">${F(b.stream.date)}\u3000\u7B2C${b.stream.index}\u67A0</div>
                <div class="sv-bp-rel-songs">${g("music")} ${y(b.songTitle)}</div>
              </div>
            </button>`}).join("")}
        </div>
      </div>
      `:""}

      ${u.length?`
      <div class="sv-bp-section">
        <div class="sv-bp-sh">${g("video")} \u307B\u304B\u306E\u52D5\u753B <button class="sv-mv-all-btn" type="button" data-mv-action="all-videos">\u3059\u3079\u3066\u898B\u308B \u2192</button></div>
        <div class="sv-mv-grid">
          ${u.map(b=>{let S=it(b.url);return`<button class="sv-mv-card" type="button" data-mv-action="open-mv" data-mv-url="${y(b.url)}" data-mv-title="${y(b.title)}">
              ${S?`<img class="sv-mv-card-thumb" src="${y(S)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<div class="sv-mv-card-thumb"></div>'}
              <div class="sv-mv-card-body">
                <div class="sv-mv-card-title">${y(b.title)}</div>
                <div class="sv-mv-card-type">${c[b.type]||"\u30AA\u30EA\u30B8\u30CA\u30EB"}</div>
              </div>
            </button>`}).join("")}
        </div>
      </div>
      `:""}
    </div>
  `,e.onchange=b=>{let S=b.target.closest("#sv-ap-check"),E=b.target.closest("#sv-repeat-check");if(S){O=S.checked;let V=S.closest(".sv-bp-ap-switch");V&&V.classList.toggle("sv-bp-ap-switch--on",O)}if(E){j=E.checked;let V=E.closest(".sv-bp-ap-switch");V&&V.classList.toggle("sv-bp-ap-switch--on",j)}},e.onclick=b=>{if(he(b))return;let S=b.target.closest("[data-mv-action]");if(!S)return;let E=S.dataset.mvAction;if(E==="open-stream"){let V=S.dataset.mvChannel,Le=parseInt(S.dataset.mvIndex,10),Dt=(P.channelData?.combined?.streams||P.data?.streams||[]).find(Ut=>Ut.channel===V&&Ut.index===Le);Dt&&C(Dt)}else E==="open-mv"?C({url:S.dataset.mvUrl,title:S.dataset.mvTitle,isMv:!0}):E==="all-videos"?B.activateTab("playlists"):E==="toggle-play"?xe():E==="mv-prev"?w&&m.idx>0?nt(m.idx-1):Oe(t):E==="mv-next"?w&&m.idx<m.items.length-1?nt(m.idx+1):ge(t):E==="bookmark-mv"&&ke(S.dataset.mvKey,t.title||"\u52D5\u753B",S)},Bt(e);try{let b=(h||$)?.getPlayerState?.()===window.YT?.PlayerState?.PLAYING;wt(b)}catch{}}function et(t,e,s,n){t.innerHTML=e.map((a,r)=>te(a,r,s,n,D)).join("")}function Ze(){if(i("#stream-viewer"))return;let t=i("#panel-player");if(!t)return;let e=document.createElement("div");e.id="stream-viewer",e.hidden=!0,e.setAttribute("aria-label","\u914D\u4FE1\u30D7\u30EC\u30A4\u30E4\u30FC"),e.innerHTML=`
    <div class="sv-container">
      <div class="sv-header">
        <button class="sv-close-btn" id="sv-close" type="button" data-tooltip="\u30DF\u30CB\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u518D\u751F\u3092\u7D9A\u3051\u306A\u304C\u3089\u623B\u308A\u307E\u3059\uFF08Esc\uFF09">
          ${g("arrowLeft")} <span class="sv-close-label">\u623B\u308B</span><span class="sv-esc-hint">Esc</span>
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
          data-tooltip="\u5927\u753B\u9762\u3067\u518D\u751F" aria-label="\u5927\u753B\u9762\u3067\u518D\u751F" aria-pressed="false">${g("external")}</button>
        <div class="sv-volume-wrap">
          <button class="vol-btn" id="sv-vol-btn" type="button" aria-label="\u97F3\u91CF">${g("volume")}</button>
          <input class="vol-slider" id="sv-vol-slider" type="range" min="0" max="100" value="100" aria-label="\u97F3\u91CF">
        </div>
        <button class="sv-music-btn" id="sv-music-btn" type="button" data-tooltip="\u73FE\u5728\u4F4D\u7F6E\u304B\u3089\u97F3\u697D\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u8074\u304F">
          <span class="sv-music-icon">${g("music")}</span><span class="sv-music-label">\u97F3\u697D\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u8074\u304F</span>
        </button>
        <button class="sv-share-btn" id="sv-share-btn" type="button" data-tooltip="\u3053\u306E\u52D5\u753B\u306E\u5171\u6709\u30EA\u30F3\u30AF\u3092\u30B3\u30D4\u30FC">
          <span class="sv-share-icon">${g("link")}</span><span class="sv-share-label">\u5171\u6709</span>
        </button>
        <a class="sv-yt-link" id="sv-yt-link" href="#" target="_blank" rel="noopener" data-tooltip="YouTube\u3067\u958B\u304F">
          <span class="sv-yt-icon">${g("external")}</span><span class="sv-yt-label">YouTube\u3067\u958B\u304F</span>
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
      <div class="sv-panel-hint">${g("time")} \u3067\u73FE\u5728\u6642\u523B\u3092\u30E1\u30E2 \uFF0F \u30D0\u30C3\u30B8\u3092\u30BF\u30C3\u30D7\u3067\u79FB\u52D5</div>
          <div class="sv-setlist" id="sv-setlist"></div>
          <div class="sv-side-related" id="sv-side-related"></div>
        </div>
      </div>
    </div>
  `,t.appendChild(e),i("#sv-close").addEventListener("click",()=>re()),i("#sv-share-btn").addEventListener("click",Be),i("#sv-music-btn").addEventListener("click",Ae),i("#sv-fullscreen-btn").addEventListener("click",Ye),i("#sv-setlist-toggle")?.addEventListener("click",()=>$e(!U)),i("#sv-side-related")?.addEventListener("click",a=>{let r=a.target.closest('[data-bp-action="open-stream"]');if(!r)return;let l=r.dataset.bpChannel,c=parseInt(r.dataset.bpIndex,10),d=(P.data?.streams||[]).find(u=>u.channel===l&&u.index===c);d&&C(d)});let s=i("#sv-vol-slider"),n=i("#sv-vol-btn");if(s){let a=J();s.value=a,s.style.setProperty("--pct",`${a}%`),n&&(n.innerHTML=dt(a)),s.addEventListener("input",r=>{let l=parseInt(r.target.value);if(r.target.style.setProperty("--pct",`${l}%`),Pt(l),n&&(n.innerHTML=dt(l)),h)try{h.setVolume(l)}catch{}})}if(n){let a=80;n.addEventListener("click",()=>{if(!s)return;let r=parseInt(s.value),l=r>0?0:a||80;r>0&&(a=r),st(s,n,h,l),Pt(l)})}e.querySelectorAll("[data-bc-tab]").forEach(a=>{a.addEventListener("click",()=>{a.dataset.dashboardSection||(xt=a.dataset.bcTab,re())})}),i("#sv-import-toggle").addEventListener("click",()=>{let a=i("#sv-import-area");a&&(a.hidden=!a.hidden,a.hidden||i("#sv-import-input")?.focus())}),i("#sv-import-cancel").addEventListener("click",()=>{let a=i("#sv-import-area");a&&(a.hidden=!0);let r=i("#sv-import-input");r&&(r.value="")}),i("#sv-import-apply").addEventListener("click",()=>{let a=e._currentStream;if(!a)return;let r=i("#sv-import-input");if(!r)return;let c=r.value.split(`
`).map(o=>lt(o)).filter(o=>o!==null);if(!c.length)return;let d=Q(a);c.forEach((o,f)=>{f<a.songs.length&&(d[f]=o)}),ft(a,d),et(i("#sv-setlist"),a.songs,d,W);let u=i("#sv-import-area");u&&(u.hidden=!0),r.value=""}),i("#sv-cts-bulk-btn").addEventListener("click",()=>{let a=e._currentStream;a&&He(a)}),i("#sv-setlist").addEventListener("click",a=>{let r=a.target.closest("[data-action]");if(!r)return;let l=parseInt(r.dataset.idx,10),c=e._currentStream;if(!c)return;let d=Q(c);if(r.dataset.action==="seek"){if(d[l]!=null&&h?.seekTo){h.seekTo(d[l],!0);try{h.playVideo()}catch{}}}else if(r.dataset.action==="set-ts"){let u=h?.getCurrentTime?.();u!=null&&(d[l]=Math.floor(u),ft(c,d),et(i("#sv-setlist"),c.songs,d,W))}else if(r.dataset.action==="del-ts")delete d[l],ft(c,d),et(i("#sv-setlist"),c.songs,d,W);else if(r.dataset.action==="cts-seek"){let u=Number(r.dataset.ctsSeconds);if(!isNaN(u)&&h?.seekTo){h.seekTo(u,!0);try{h.playVideo()}catch{}}}else if(r.dataset.action==="cts-propose"){let u=c.songs[l];Ne(c,l,u?.title||`\u66F2 ${l+1}`)}})}function C(t,e=0){if(!t?.url)return;let s=L(t.url);if(!s){qe(t.url);return}if(oe()){window.open(Lt(t.url,e),"_blank","noopener");return}Ze(),me(),X(),pt||(T=null);let n=i("#stream-viewer");if(Z(n)){if(n._currentStream?.url===t.url){if(!ce()&&!K?.restoreExternalPlayer?.()&&It(),e>0)try{h?.seekTo(Math.floor(e),!0),h?.playVideo()}catch{}return}$t()}let a=K?.takeOverVideo?.(t.url)||null;a||(K?.releaseVideo||K?.pause)?.();let r=i("#yt-player-panel");if(r&&!r.hidden){try{$?.pauseVideo()}catch{}r.hidden=!0,at()}if(A=null,z){z=!1;let m=i("#stream-viewer");m&&m.classList.remove("sv-fullscreen"),document.body.classList.remove("has-sv-fullscreen"),document.body.style.overflow=""}z=!1,Nt();let l=i("#stream-viewer");l.classList.remove("sv-fullscreen"),l.classList.toggle("sv-mv-mode",!!t.isMv);let c=Te(t);l.classList.toggle("sv-portrait",c),l._currentStream=t,Fe();let d=++R,u=l.querySelectorAll("[data-bc-tab]");u[1]&&(t.isMv?(u[1].dataset.bcTab="playlists",u[1].textContent="\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8"):(u[1].dataset.bcTab="timeline",u[1].textContent="\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3"));let o=i("#sv-bc-title");o&&(o.textContent=t.title||"\u914D\u4FE1");let f=i("#sv-stream-meta");f&&(f.innerHTML=t.isMv?"":`${F(t.date)}\u3000\u7B2C${t.index}\u67A0\u3000${g("mic")} ${t.songs.length}\u66F2`);let p=i("#sv-yt-link");p&&(p.href=t.url);let _=i("#sv-song-count");if(_&&(_.textContent=t.isMv?"":`${t.songs.length}\u66F2`),D={},t.isMv){let m=i("#sv-setlist");m&&(m.innerHTML="");let w=i("#sv-below-player");w&&(w.innerHTML="");let k=i("#sv-side-related");k&&(k.innerHTML=""),Xe(t)}else{let m=Q(t);et(i("#sv-setlist"),t.songs,m,W),De(t),We(t)}l.hidden=!1,document.body.style.overflow="",H(),window.scrollTo({top:0,behavior:"auto"}),setTimeout(()=>{i("#sv-close")?.focus({preventScroll:!0})},50);try{h?.destroy()}catch{}h=null;let x=i("#sv-player-wrap");x.innerHTML='<div class="sv-player-loading">\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026</div>';let v=Math.floor(e||a?.currentTime||0);if(a?.player){x.innerHTML="",a.iframe?(a.iframe.style.width="100%",a.iframe.style.height="100%",x.appendChild(a.iframe)):x.innerHTML='<div class="sv-player-loading">\u518D\u751F\u3092\u5F15\u304D\u7D99\u304E\u307E\u3057\u305F</div>',h=a.player;try{h.setVolume?.(J()),v>1&&h.seekTo?.(v,!0),h.playVideo?.()}catch{}st(i("#sv-vol-slider"),i("#sv-vol-btn"),null,J()),wt(!0),je(d,l);return}fe(()=>{if(d!==R||l.hidden)return;x.innerHTML="";let m=document.createElement("div");x.appendChild(m);try{h=new window.YT.Player(m,{videoId:s,width:"100%",height:"100%",playerVars:{autoplay:1,playsinline:1,origin:location.origin,rel:0,modestbranding:1,...v>0?{start:v}:{}},events:{onReady:w=>{let k=J();try{w.target.setVolume(k)}catch{}st(i("#sv-vol-slider"),i("#sv-vol-btn"),null,k);try{w.target.setPlaybackQuality("hd1080")}catch{}try{w.target.setPlaybackQualityRange("hd720","hd1080")}catch{}if(v>5)try{w.target.seekTo(v,!0)}catch{}},onStateChange:w=>{if(d===R){if(wt(w.data===window.YT.PlayerState.PLAYING),w.data===window.YT.PlayerState.PLAYING)try{w.target.setPlaybackQuality("hd1080")}catch{}w.data===window.YT.PlayerState.ENDED&&we(l)}},onError:()=>{if(d===R){try{h?.destroy()}catch{}h=null,x.innerHTML=`<iframe src="https://www.youtube.com/embed/${y(s)}?autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}${v>0?`&start=${v}`:""}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`}}}})}catch{x.innerHTML=`<iframe src="https://www.youtube.com/embed/${y(s)}?autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}${v>0?`&start=${v}`:""}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`}})}function re(){let t=i("#stream-viewer");if(!t||t.hidden||Z(t))return;if(z){z=!1,t.classList.remove("sv-fullscreen"),document.body.classList.remove("has-sv-fullscreen"),document.body.style.overflow="";let s=i("#sv-close");s&&s.setAttribute("data-tooltip","\u30DF\u30CB\u30D7\u30EC\u30A4\u30E4\u30FC\u3067\u518D\u751F\u3092\u7D9A\u3051\u306A\u304C\u3089\u623B\u308A\u307E\u3059\uFF08Esc\uFF09");let n=i("#sv-fullscreen-btn");n&&n.setAttribute("aria-pressed","false"),N("embedded");return}if(Ve())return;++R,t.hidden=!0,t._currentStream=null,X(),h=null;let e=i("#sv-player-wrap");e&&(e.innerHTML=""),document.body.style.overflow="",N("idle"),B.setSidebarHidden(!1),vt(),H()}function Os(){let t=i("#stream-viewer");if(Z(t))return $t(),!0;let e=i("#yt-player-panel");return e&&!e.hidden?(e.hidden=!0,at(),A=null,N("idle"),!0):!1}var K=null,Ct=null;function js(t){K=t}function le(){return Ct||(Ct=import("./chunk-SIZZMPZL.js").then(t=>(t.initMusicPlayer(),K)).catch(()=>null)),Ct}window.__kanauDebug={openStreamViewer:C,playMyListInViewer:Ue};export{Me as a,es as b,Cs as c,Is as d,Hs as e,Rs as f,Bs as g,Ys as h,Ds as i,ue as j,me as k,Ue as l,Us as m,Ze as n,C as o,re as p,Os as q,js as r};
