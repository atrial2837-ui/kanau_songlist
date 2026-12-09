import{a as lt,e as dt,f as U,g as ct,h as ut,j as gt}from"./chunk-R2D2H66S.js";import{b as k}from"./chunk-H3AHRYSK.js";import{a as nt,b as _,e}from"./chunk-G6X6HETF.js";import{A as at,B as ot,D as G,M as rt,O as K,P as g,a as u,c as d,g as it,k as q,l as R,m as j,y as O}from"./chunk-C4FV77LI.js";var mt="kanau-setlist-v1",I=null,C=null,ft=()=>e.data?.songs||[];function vt({getCandidatePool:t}){t&&(ft=t)}function yt(){try{let t=localStorage.getItem(mt);if(!t)return;let s=JSON.parse(t);e.setlist.theme=String(s.theme||""),e.setlist.copyFormat=s.copyFormat==="timestamp"?"timestamp":"simple",e.setlist.items=Array.isArray(s.items)?s.items:[]}catch{e.setlist.items=[]}}function Tt(){let t=e.setlist.items;if(!t.length)return window.location.href.split("?")[0];let s=btoa(unescape(encodeURIComponent(JSON.stringify(t)))),n=new URL(window.location.href.split("?")[0]);return n.searchParams.set("setlist",s),n.toString()}function ht(){try{let s=new URLSearchParams(window.location.search).get("setlist");if(!s)return;let n=decodeURIComponent(escape(atob(s))),a=JSON.parse(n);if(!Array.isArray(a)||!a.length)return;let c=new Set(e.setlist.items.map(o=>o.key)),i=a.filter(o=>!c.has(o.key));i.length&&(e.setlist.items=[...e.setlist.items,...i],w())}catch{}}async function Mt(){let t=Tt();if(!e.setlist.items.length){v("\u5171\u6709\u3059\u308B\u66F2\u304C\u3042\u308A\u307E\u305B\u3093");return}try{await navigator.clipboard.writeText(t),v("\u5171\u6709URL\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F")}catch{v("\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F")}}function w(){localStorage.setItem(mt,JSON.stringify(e.setlist))}function N(t){return(e.data.songs||[]).find(s=>s.key===t)||null}function P(t){t&&(e.setlist.items.push({key:t.key,title:t.title,artist:t.artist,displayKey:t.displayKey||"",genre:t.genre||"",moodTags:t.moodTags||[],seasonTags:t.seasonTags||[],daysSinceLast:t.daysSinceLast}),w(),v("\u8FFD\u52A0\u3057\u307E\u3057\u305F"))}function Y(){let t=u("#setlist-custom-title"),s=u("#setlist-custom-artist"),n=u("#setlist-custom-key"),a=String(t?.value||"").trim(),c=String(s?.value||"").trim(),i=String(n?.value||"").trim();if(!a){v("\u66F2\u540D\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044");return}e.setlist.items.push({key:`custom:${Date.now()}:${Math.random().toString(36).slice(2,8)}`,custom:!0,title:a,artist:c,displayKey:i,genre:"\u65B0\u898F",moodTags:[],seasonTags:[],daysSinceLast:null}),w(),v("\u65B0\u3057\u3044\u66F2\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F")}function Ht(t){if(t.custom)return t;let s=N(t.key);return s?{...t,...s}:t}function bt(t){let s=t.dataset.setlistAction,n=Number(t.dataset.index);if(s==="add"&&P(N(t.dataset.songkey)),s==="todays-song-add"&&P(N(t.dataset.songkey)),s==="remove"&&e.setlist.items.splice(n,1),s==="up"&&n>0&&([e.setlist.items[n-1],e.setlist.items[n]]=[e.setlist.items[n],e.setlist.items[n-1]]),s==="down"&&n<e.setlist.items.length-1&&([e.setlist.items[n+1],e.setlist.items[n]]=[e.setlist.items[n],e.setlist.items[n+1]]),s==="copy-item"){At(n);return}if(s==="add-custom"){Y();return}if(s==="random"&&It(),s==="copy"&&Qt(),s==="share"){Mt();return}s==="clear"&&confirm("\u30BB\u30C8\u30EA\u3092\u7A7A\u306B\u3057\u307E\u3059\u304B\uFF1F")&&(e.setlist.items=[]),w(),["add","random","copy"].includes(s)||v()}function It(){let t=new Set(e.setlist.items.map(a=>a.key)),s=(ft()||[]).filter(a=>a.key&&!t.has(a.key));if(!s.length){v("\u8FFD\u52A0\u3067\u304D\u308B\u5019\u88DC\u304C\u3042\u308A\u307E\u305B\u3093");return}let n=s[Math.floor(Math.random()*s.length)];P(n)}function V(){return e.setlist.items.map(Ht)}function $t(){if(!e.singerMode)return;e.setlistExpanded=!e.setlistExpanded,v();let t=u("#setlist-planner");e.setlistExpanded&&t?.scrollIntoView({behavior:"smooth",block:"start"})}function Ct(){let t=u("#setlist-toggle-btn");if(!t)return;let s=e.setlist.items.length;t.setAttribute("aria-expanded",e.setlistExpanded?"true":"false"),t.textContent=e.setlistExpanded?`\u30BB\u30C8\u30EA\u5236\u4F5C\u3092\u9589\u3058\u308B${s?` (${s})`:""}`:`\u30BB\u30C8\u30EA\u5236\u4F5C\u3092\u958B\u304F${s?` (${s})`:""}`}function v(t=""){let s=u("#setlist-planner");if(!s)return;if(Ct(),s.hidden=!e.singerMode||!e.setlistExpanded,s.classList.toggle("is-open",e.singerMode&&e.setlistExpanded),!e.singerMode){s.innerHTML="";return}let n=V(),a=ot(n),c=n.length*5;s.innerHTML=`
    <div class="setlist-head">
      <div>
        <div class="recommend-label">Setlist Builder</div>
        <h3>\u4ECA\u65E5\u306E\u30BB\u30C8\u30EA</h3>
      </div>
      <div class="setlist-total">${n.length}\u66F2 / \u7D04${c}\u5206</div>
    </div>
    <input id="setlist-theme" class="text-input setlist-theme" type="text" placeholder="\u6B4C\u67A0\u30C6\u30FC\u30DE\u30E1\u30E2" value="${d(e.setlist.theme)}">
    <div class="setlist-search-add">
      <div class="setlist-search-wrap">
        <input id="setlist-search-input" class="text-input setlist-search-input"
               type="text" placeholder="\u66F2\u540D\u3092\u5165\u529B\u3057\u3066\u8FFD\u52A0\u2026" autocomplete="off" spellcheck="false">
        <div id="setlist-search-dropdown" class="setlist-search-dropdown" hidden></div>
      </div>
      <details class="setlist-custom-details">
        <summary><span class="setlist-custom-chevron" aria-hidden="true">${g("chevronDown")}</span>\u691C\u7D22\u3067\u898B\u3064\u304B\u3089\u306A\u3044\u66F2\u3092\u8FFD\u52A0\u3059\u308B<span class="setlist-custom-trailing" aria-hidden="true">${g("chevronDown")}</span></summary>
        <div class="setlist-custom-add">
          <input id="setlist-custom-title" class="text-input" type="text"
                 placeholder="\u66F2\u540D\uFF08\u4F8B\uFF1A\u30B7\u30E3\u30EB\u30EB\uFF09" autocomplete="off">
          <div class="setlist-custom-row2">
            <input id="setlist-custom-artist" class="text-input" type="text"
                   placeholder="\u30A2\u30FC\u30C6\u30A3\u30B9\u30C8\u540D\uFF08\u4EFB\u610F\uFF09" autocomplete="off">
            <input id="setlist-custom-key" class="text-input setlist-custom-key-inp" type="text"
                   placeholder="\u30AD\u30FC" maxlength="5" autocomplete="off">
            <button class="btn primary" type="button" data-setlist-action="add-custom">\u8FFD\u52A0</button>
          </div>
        </div>
      </details>
    </div>
    <div class="setlist-balance">
      ${pt("\u30B8\u30E3\u30F3\u30EB",a.genres)}
      ${pt("\u96F0\u56F2\u6C17",a.moods)}
      <span>\u30AD\u30FC ${a.keys}/${n.length}</span>
      <span>\u4E45\u3057\u3076\u308A ${a.stale}</span>
    </div>
    <div class="setlist-items">
      ${n.length?n.map((i,o)=>Pt(i,o)).join(""):'<div class="setlist-empty">\u66F2\u306E\u300C\u30BB\u30C8\u30EA\u300D\u30DC\u30BF\u30F3\u304B\u30E9\u30F3\u30C0\u30E0\u8FFD\u52A0\u304B\u3089\u4F5C\u308C\u307E\u3059</div>'}
    </div>
    <div class="setlist-actions">
      <select id="setlist-copy-format" class="select-input">
        <option value="simple"${e.setlist.copyFormat==="simple"?" selected":""}>\u66F2\u540D / \u30A2\u30FC\u30C6\u30A3\u30B9\u30C8</option>
        <option value="timestamp"${e.setlist.copyFormat==="timestamp"?" selected":""}>\u30BF\u30A4\u30E0\u30B9\u30BF\u30F3\u30D7\u5165\u529B\u7528</option>
      </select>
      <button class="btn ghost" type="button" data-setlist-action="random">\u30E9\u30F3\u30C0\u30E0\u8FFD\u52A0</button>
      <button class="btn primary" type="button" data-setlist-action="copy">\u30B3\u30D4\u30FC</button>
      <button class="btn ghost" type="button" data-setlist-action="share">${g("link")} \u5171\u6709</button>
      <button class="btn ghost" type="button" data-setlist-action="clear">\u30AF\u30EA\u30A2</button>
      ${t?`<span class="setlist-message">${d(t)}</span>`:""}
    </div>
  `,Ft(),Bt()}function pt(t,s){return s.length?`<span>${t} ${s.map(([n,a])=>`${d(n)} ${a}`).join(" / ")}</span>`:`<span>${t} \u2014</span>`}function Pt(t,s){return`
    <div class="setlist-item" data-index="${s}">
      <div class="setlist-no">${s+1}</div>
      <div class="setlist-drag-handle" title="\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u4E26\u3073\u66FF\u3048" aria-label="\u30C9\u30E9\u30C3\u30B0\u30CF\u30F3\u30C9\u30EB">${g("drag")}</div>
      <div class="setlist-info">
        <strong>${d(t.title)}</strong>
        <span>${t.artist?d(t.artist):"\u30A2\u30FC\u30C6\u30A3\u30B9\u30C8\u672A\u5165\u529B"}${t.displayKey?` \xB7 key ${d(t.displayKey)}`:""}${t.custom?" \xB7 \u65B0\u898F":""}</span>
      </div>
      <div class="setlist-move">
        <button class="setlist-copy-one" type="button" data-setlist-action="copy-item" data-index="${s}" aria-label="${d(t.title)}\u3092\u30B3\u30D4\u30FC">\u29C9</button>
        <button type="button" data-setlist-action="up" data-index="${s}" aria-label="\u4E0A\u3078">\u2191</button>
        <button type="button" data-setlist-action="down" data-index="${s}" aria-label="\u4E0B\u3078">\u2193</button>
        <button type="button" data-setlist-action="remove" data-index="${s}" aria-label="\u524A\u9664">\xD7</button>
      </div>
    </div>
  `}function Ft(){let t=document.getElementById("setlist-search-input"),s=document.getElementById("setlist-search-dropdown");if(!t||!s)return;let n=[],a=-1;function c(l){let r=l.trim().toLowerCase();if(!r){s.hidden=!0,n=[],a=-1;return}let m=(e.data?.songs||[]).filter(f=>f.title.toLowerCase().includes(r)||(f.artist||"").toLowerCase().includes(r)).sort((f,S)=>{let L=f.title.toLowerCase().startsWith(r)?2:f.title.toLowerCase().includes(r)?1:0,x=S.title.toLowerCase().startsWith(r)?2:S.title.toLowerCase().includes(r)?1:0;return L!==x?x-L:S.count-f.count}).slice(0,8),$={_isNew:!0,title:l.trim()};m.length?(s.innerHTML=m.map((f,S)=>`
          <div class="setlist-dd-item" data-dd-idx="${S}">
            <span class="setlist-dd-icon">${g("music")}</span>
            <div class="setlist-dd-body">
              <div class="setlist-dd-title">${d(f.title)}</div>
              <div class="setlist-dd-meta">${d(f.artist||"\u2014")} \xB7 ${f.count}\u56DE</div>
            </div>
          </div>`).join("")+`<div class="setlist-dd-item setlist-dd-new" data-dd-idx="${m.length}">
          <span class="setlist-dd-plus">${g("plus")}</span>
          <div class="setlist-dd-body">
            <div class="setlist-dd-title">\u300C${d(l.trim())}\u300D\u3092\u65B0\u898F\u8FFD\u52A0</div>
            <div class="setlist-dd-meta">\u66F2\u30EA\u30B9\u30C8\u306B\u306A\u3044\u66F2\u3068\u3057\u3066\u8FFD\u52A0</div>
          </div>
        </div>`,n=[...m,$]):(s.innerHTML=`
        <div class="setlist-dd-item setlist-dd-new" data-dd-idx="0">
          <span class="setlist-dd-plus">${g("plus")}</span>
          <div class="setlist-dd-body">
            <div class="setlist-dd-title">\u300C${d(l.trim())}\u300D\u3092\u65B0\u898F\u8FFD\u52A0</div>
            <div class="setlist-dd-meta">\u30A2\u30FC\u30C6\u30A3\u30B9\u30C8\u540D\u3092\u5165\u529B\u3057\u3066\u8FFD\u52A0\u3067\u304D\u307E\u3059</div>
          </div>
        </div>`,n=[$]),a=-1,s.hidden=!1,i()}function i(){s.querySelectorAll("[data-dd-idx]").forEach((l,r)=>l.classList.toggle("is-selected",r===a))}function o(l){let r=n[l];if(r)if(s.hidden=!0,n=[],a=-1,r._isNew){let p=document.querySelector(".setlist-custom-details"),m=document.getElementById("setlist-custom-title");p&&m?(p.open=!0,m.value=r.title,t.value="",document.getElementById("setlist-custom-artist")?.focus()):t.value=""}else t.value="",P(r)}t.addEventListener("input",()=>c(t.value)),t.addEventListener("keydown",l=>{if(s.hidden)return;let r=n.length;l.key==="ArrowDown"?(l.preventDefault(),a=(a+1)%r,i()):l.key==="ArrowUp"?(l.preventDefault(),a=(a-1+r)%r,i()):l.key==="Enter"?(l.preventDefault(),l.stopPropagation(),o(a>=0?a:0)):l.key==="Escape"&&(s.hidden=!0,a=-1)}),s.addEventListener("mousedown",l=>{let r=l.target.closest("[data-dd-idx]");r&&(l.preventDefault(),o(Number(r.dataset.ddIdx)))}),I&&document.removeEventListener("click",I),I=l=>{!t.contains(l.target)&&!s.contains(l.target)&&(s.hidden=!0,a=-1)},document.addEventListener("click",I)}function Bt(){C&&(C(),C=null);let t=document.querySelector(".setlist-items");if(!t)return;let s=null,n=()=>{s&&(s.rows.forEach(o=>{o.style.transform=""}),s.row.classList.remove("is-dragging"),t.classList.remove("is-drag-active"),s.row.removeEventListener("pointermove",a),s.row.removeEventListener("pointerup",c),s.row.removeEventListener("pointercancel",i),s=null)};function a(o){if(!s)return;o.preventDefault();let l=o.clientY-s.startY;if(!s.moved&&Math.abs(l)<3)return;s.moved=!0,s.row.style.transform=`translateY(${l}px)`;let r=s.mids[s.startIdx]+l,p=0;for(let m=0;m<s.mids.length;m++)m!==s.startIdx&&r>s.mids[m]&&p++;p!==s.targetIdx&&(s.targetIdx=p,s.rows.forEach((m,$)=>{if($===s.startIdx)return;let f=0;s.startIdx<p&&$>s.startIdx&&$<=p?f=-s.rowH:s.startIdx>p&&$>=p&&$<s.startIdx&&(f=s.rowH),m.style.transform=f?`translateY(${f}px)`:""}))}function c(){if(!s)return;let{startIdx:o,targetIdx:l,moved:r}=s;if(n(),!r||l===o)return;let p=e.setlist.items;if(o<p.length){let[m]=p.splice(o,1);p.splice(l,0,m),w(),v()}}function i(){n()}t.addEventListener("pointerdown",o=>{if(s||o.button!=null&&o.button!==0)return;let l=!!o.target.closest(".setlist-drag-handle");if(o.pointerType==="touch"&&!l||o.target.closest("button, a, input, select, textarea"))return;let r=o.target.closest(".setlist-item");if(!r)return;o.preventDefault();let p=Array.from(t.querySelectorAll(".setlist-item")),m=p.indexOf(r);if(m<0)return;let $=p.map(S=>{let L=S.getBoundingClientRect();return L.top+L.height/2}),f=r.getBoundingClientRect();s={rows:p,mids:$,startIdx:m,targetIdx:m,startY:o.clientY,rowH:f.height+(parseFloat(getComputedStyle(t).rowGap||getComputedStyle(t).gap)||0),row:r,moved:!1},r.classList.add("is-dragging"),t.classList.add("is-drag-active");try{r.setPointerCapture(o.pointerId)}catch{}r.addEventListener("pointermove",a,{passive:!1}),r.addEventListener("pointerup",c),r.addEventListener("pointercancel",i)}),C=n}function Dt(){let t=V(),s=[];return e.setlist.theme&&s.push(`# ${e.setlist.theme}`,""),t.forEach(n=>{s.push(St(n))}),s.join(`
`)}function St(t){let s=String(t?.title||"").trim(),n=String(t?.artist||"").trim(),a=n?`${s} / ${n}`:s;return e.setlist.copyFormat==="timestamp"?`00:00\u3000${a}\u300000:00`:a}async function Qt(){let t=Dt();if(!t.trim()){v("\u30B3\u30D4\u30FC\u3059\u308B\u66F2\u304C\u3042\u308A\u307E\u305B\u3093");return}try{await navigator.clipboard.writeText(t),v("\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F")}catch{v("\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F")}}async function At(t){let s=V()[t];if(!s){v("\u30B3\u30D4\u30FC\u3059\u308B\u66F2\u304C\u3042\u308A\u307E\u305B\u3093");return}try{await navigator.clipboard.writeText(St(s)),v("1\u66F2\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F")}catch{v("\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F")}}var y,F,E,X,Z,D,kt,Q,_t=null,T=[],J=null;function qt(t){let s=document.querySelector(".topbar"),n=()=>{let a=s?.getBoundingClientRect().height||0;t.style.setProperty("--songs-search-sticky-top",`${Math.ceil(a)}px`)};n(),J?.disconnect(),s&&"ResizeObserver"in window&&(J=new ResizeObserver(n),J.observe(s))}var H=null;function tt(){H&&(H.disconnect(),H=null)}function Rt(t){if(tt(),e.songsLimit>=t)return;let s=document.getElementById("songs-infinite-sentinel");s&&(H=new IntersectionObserver(n=>{n[0].isIntersecting&&(e.songsLimit+=100,b())},{rootMargin:"200px"}),H.observe(s))}function ds(){tt(),vt({getCandidatePool:()=>T.length?T:e.data?.songs||[]}),yt(),ht(),lt(e.data?.songs||[]);let t=u("#panel-songs");t.innerHTML=`
    <div class="section-header">
      <h2>${e.singerMode?`${g("mic")} \u9078\u66F2\u30DC\u30FC\u30C9`:`${g("music")} \u5168\u66F2\u30EA\u30B9\u30C8`}</h2>
      <span class="count-pill" id="songs-count">\u2014</span>
      <button class="btn ${e.singerMode?"ghost":"primary"} songs-mode-toggle" type="button" data-audience-toggle data-tooltip="\u30AD\u30FC\u78BA\u8A8D\u30FB\u30BB\u30C8\u30EA\u4F5C\u6210\u5411\u3051\u306E\u8868\u793A\u306B\u5207\u308A\u66FF\u3048\u308B">${e.singerMode?"\u30EA\u30B9\u30CA\u30FC\u8868\u793A\u306B\u623B\u3059":`${g("mic")} \u914D\u4FE1\u8005\u30E2\u30FC\u30C9\u3067\u9078\u66F2`}</button>
    </div>
    <div class="songs-search-shell">
      <div class="search-input-wrap">
        <span class="songs-search-icon" aria-hidden="true">${g("search")}</span>
        <input id="songs-search" class="text-input songs-search-input" type="search" placeholder="\u66F2\u540D\u30FB\u30A2\u30FC\u30C6\u30A3\u30B9\u30C8\u30FB\u96F0\u56F2\u6C17\u3067\u691C\u7D22" value="${d(e.songsQuery)}">
        <button id="songs-search-clear" class="songs-search-clear" type="button" aria-label="\u691C\u7D22\u3092\u30AF\u30EA\u30A2" title="\u691C\u7D22\u3092\u30AF\u30EA\u30A2\uFF08Ctrl / \u2318 + Backspace\uFF09"${e.songsQuery?"":" hidden"}>${g("close")}</button>
        <div id="search-history-dropdown" class="search-history-dropdown" hidden></div>
      </div>
      <button class="songs-fav-toggle ${e.favoritesFilter?"is-active":""}" type="button" data-filter="favorites" aria-pressed="${e.favoritesFilter?"true":"false"}" aria-label="\u304A\u6C17\u306B\u5165\u308A\u3060\u3051\u8868\u793A" data-tooltip="\u304A\u6C17\u306B\u5165\u308A\u3060\u3051\u8868\u793A">${g("heart")}</button>
      ${e.singerMode?'<button class="songs-setlist-mini btn primary" id="setlist-toggle-btn" type="button" aria-controls="setlist-planner" aria-expanded="'+(e.setlistExpanded?"true":"false")+'">'+(e.setlistExpanded?"\u30BB\u30C8\u30EA\u3092\u9589\u3058\u308B":"\u30BB\u30C8\u30EA\u5236\u4F5C")+"</button>":""}
    </div>
    <div id="songs-filter-panel" class="mobile-panel mobile-panel-filters is-open">
      <!-- \u96F0\u56F2\u6C17\u30B5\u30B8\u30A7\u30B9\u30C8\u30C1\u30C3\u30D7\uFF08\u5E38\u6642\u8868\u793A\u30FB8\u7A2E\u306E\u307F\uFF09 -->
      <div id="search-suggest" class="suggest-strip songs-suggest-strip" role="group" aria-label="\u96F0\u56F2\u6C17\u3067\u7D20\u65E9\u304F\u691C\u7D22">
        ${[["chill","\u30C1\u30EB\u306A\u66F2"],["\u3042\u3064\u3044","\u3042\u3064\u3044\u66F2"],["\u3057\u3063\u3068\u308A","\u3057\u3063\u3068\u308A"],["\u30A8\u30E2\u3044","\u30A8\u30E2\u3044"],["\u304B\u308F\u3044\u3044","\u304B\u308F\u3044\u3044"]].map(([i,o])=>`<button type="button" class="suggest-chip" data-suggest="${d(o)}">${i}</button>`).join("")}
      </div>
      <details class="songs-advanced">
        <summary>
          <span>\u7D5E\u308A\u8FBC\u307F</span>
          <small>\u4E26\u3073\u9806\u30FB\u30B8\u30E3\u30F3\u30EB\u30FB\u72B6\u614B</small>
          <span class="songs-advanced-chevron" aria-hidden="true">${g("chevronDown")}</span>
        </summary>
        <div class="songs-advanced-body">
          <div class="controls songs-control-grid">
        <select id="songs-sort" class="select-input">
          <option value="count-desc">\u56DE\u6570\uFF08\u591A\uFF09</option>
          <option value="count-asc">\u56DE\u6570\uFF08\u5C11\uFF09</option>
          <option value="recent">\u6700\u7D42\u62AB\u9732\uFF08\u65B0\uFF09</option>
          <option value="oldest">\u6700\u7D42\u62AB\u9732\uFF08\u53E4\uFF09</option>
          <option value="title">\u66F2\u540D\uFF08\u3042\u2192\u3093\uFF09</option>
          <option value="artist">\u30A2\u30FC\u30C6\u30A3\u30B9\u30C8</option>
        </select>
        <select id="songs-genre" class="select-input genre-select" title="\u30B8\u30E3\u30F3\u30EB\u3067\u7D5E\u308A\u8FBC\u307F">
          ${Ot()}
        </select>
          </div>
      <!-- \u7D5E\u308A\u8FBC\u307F\u30DC\u30BF\u30F3\u884C -->
      <div class="controls songs-filter-row" id="songs-filters">
        <button class="btn ghost" data-filter="all">\u3059\u3079\u3066</button>
        <button class="btn ghost" data-filter="fresh">\u{1F7E2} \u6700\u8FD1</button>
        <button class="btn ghost" data-filter="stale">\u{1F7E0} \u4E45\u3057\u3076\u308A</button>
        <button class="btn ghost" data-filter="never">\u26AA \u672A\u78BA\u8A8D</button>
        ${e.singerMode?"":`<button class="btn ghost" id="recommend-btn" type="button">${g("lightbulb")} \u304A\u3059\u3059\u3081</button><button class="btn ghost" id="todays-song-btn" type="button">${g("dice")} \u4ECA\u65E5\u306E\u4E00\u66F2</button>`}
      </div>
      ${e.singerMode?`
        <div class="songs-tools">
          <button class="btn ghost" data-singer-preset="keyed" type="button">\u30AD\u30FC\u78BA\u8A8D\u6E08\u307F</button>
          <button class="btn ghost" data-singer-preset="classic" type="button">\u5B9A\u756A</button>
          <button class="btn ghost" data-singer-preset="stale" type="button">\u4E45\u3057\u3076\u308A</button>
          <button class="btn ghost" data-singer-preset="rare" type="button">\u30EC\u30A2</button>
          <button class="btn ghost" data-singer-preset="chill" type="button">Chill</button>
          <button class="btn ghost" data-singer-preset="energetic" type="button">\u6FC0\u3057\u3044</button>
          <button class="btn ghost" data-singer-preset="nostalgic" type="button">\u30CE\u30B9\u30BF\u30EB\u30B8\u30C3\u30AF</button>
          <button class="btn ghost" id="compact-btn" type="button">\u8868\u793A: ${e.songsView==="compact"?"\u30B3\u30F3\u30D1\u30AF\u30C8":"\u8A73\u7D30"}</button>
          <button class="btn ghost" id="todays-song-btn" type="button">${g("dice")} \u4ECA\u65E5\u306E\u4E00\u66F2</button>
        </div>
      `:""}
          <div class="genre-strip" id="songs-genre-chips">${Gt()}</div>
        </div>
      </details>
    </div>
    ${e.singerMode?'<div id="setlist-planner" class="setlist-planner mobile-panel mobile-panel-setlist"></div>':""}
    <div id="todays-song-box" class="todays-song-box" hidden></div>
    <div id="songs-list" class="song-list"></div>
    <div class="timeline-controls" id="songs-more-wrap"></div>
  `,qt(t),y=u("#songs-search");let s=u("#songs-search-clear");F=u("#songs-sort"),E=u("#songs-genre"),X=u("#songs-filters"),Z=u("#songs-genre-chips"),D=u("#songs-list"),kt=u("#songs-count"),Q=u("#songs-more-wrap"),F.value=e.songsSort,E.value=jt(e.songsGenre)?e.songsGenre:"all",e.songsGenre=E.value,W(),B(),z();let n=document.getElementById("search-suggest"),a=!1,c=rt(()=>{a||(e.songsQuery=y.value,e.songsLimit=100,U(e.songsQuery),M(),k({tab:"songs",q:e.songsQuery},{replace:!0}),B(),b())},120);y.addEventListener("compositionstart",()=>{a=!0}),y.addEventListener("input",i=>{xt(),e.songsQuery=y.value,!(a||i.isComposing)&&c()}),y.addEventListener("compositionend",()=>{a=!1,e.songsQuery=y.value,c()}),s?.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),y.value="",e.songsQuery="",e.songsLimit=100,M(),k({tab:"songs",q:""},{replace:!0}),B(),b(),y.focus()}),y.addEventListener("focus",()=>{Lt()}),y.addEventListener("blur",()=>{setTimeout(()=>{M()},200)}),n&&n.addEventListener("click",i=>{let o=i.target.closest("[data-suggest]");if(!o)return;let l=o.dataset.suggest;y.value===l?(y.value="",e.songsQuery=""):(y.value=l,e.songsQuery=l),e.songsLimit=100,U(e.songsQuery||l),k({tab:"songs",q:e.songsQuery},{replace:!0}),B(),b()}),F.addEventListener("change",()=>{e.songsSort=F.value,b()}),E.addEventListener("change",()=>{e.songsGenre=E.value,e.songsLimit=100,z(),b()}),X.addEventListener("click",i=>{let o=i.target.closest("[data-filter]");o&&(o.dataset.filter==="favorites"?e.favoritesFilter=!e.favoritesFilter:(e.songsFilter=o.dataset.filter,e.favoritesFilter=!1),e.songsLimit=100,W(),b())}),t.querySelector(".songs-fav-toggle")?.addEventListener("click",()=>{e.favoritesFilter=!e.favoritesFilter,e.favoritesFilter&&(e.songsFilter="all"),e.songsLimit=100,W(),b()}),Z.addEventListener("click",i=>{let o=i.target.closest("[data-genre]");o&&(e.songsGenre=o.dataset.genre,E.value=e.songsGenre,e.songsLimit=100,z(),b())});for(let i of t.querySelectorAll("[data-singer-preset]"))i.addEventListener("click",()=>{e.audience="singer",e.singerMode=!0,document.body.dataset.audience="singer",e.singerPreset=e.singerPreset===i.dataset.singerPreset?"all":i.dataset.singerPreset,e.songsLimit=100,b()});u("#compact-btn")?.addEventListener("click",()=>{e.songsView=e.songsView==="compact"?"comfortable":"compact",b()}),u("#setlist-toggle-btn")?.addEventListener("click",()=>$t()),u("#recommend-btn")?.addEventListener("click",()=>Ut()),u("#todays-song-btn")?.addEventListener("click",()=>wt()),t.onclick=i=>{if(i.target.closest("#search-history-clear")){i.preventDefault(),i.stopPropagation(),ut(),M();return}let l=i.target.closest(".search-history-remove");if(l){i.preventDefault(),i.stopPropagation(),ct(l.dataset.remove),Lt();return}let r=i.target.closest(".search-history-item");if(r){i.preventDefault(),i.stopPropagation();let h=r.dataset.query;e.songsQuery=h,y.value=h,e.songsLimit=100,M(),k({tab:"songs",q:h}),b();return}if(i.target.closest("[data-recommend-dismiss]")){i.preventDefault(),i.stopPropagation();let h=u("#recommend-box");h&&(h.hidden=!0,h.innerHTML="");return}if(i.target.closest("[data-todays-song-dismiss]")){i.preventDefault(),i.stopPropagation();let h=u("#todays-song-box");h&&(h.hidden=!0,h.innerHTML="");return}if(i.target.closest("[data-todays-song-reroll]")){i.preventDefault(),i.stopPropagation(),wt();return}let f=i.target.closest("[data-setlist-action]");if(f){i.stopPropagation(),bt(f);return}let S=i.target.closest("[data-artist-search]");if(S){i.stopPropagation();let h=String(S.dataset.artistSearch||"").replace(/"/g,"");e.songsQuery=`artist:"${h}"`,y.value=e.songsQuery,e.songsLimit=100,k({tab:"songs",q:e.songsQuery}),b();return}let L=i.target.closest("[data-fav-toggle]");if(L){i.preventDefault(),i.stopPropagation();let h=L.dataset.favToggle;nt(h);let et=_(h);L.classList.toggle("is-active",et),L.setAttribute("aria-pressed",String(et)),L.innerHTML=g("heart");return}let x=i.target.closest("[data-tag-search]");if(!x)return;i.stopPropagation();let Et=x.dataset.tagType||"tag";e.songsQuery=`${Et}:${x.dataset.tagSearch}`,y.value=e.songsQuery,e.songsLimit=100,k({tab:"songs",q:e.songsQuery}),b()},t.oninput=i=>{i.target.id==="setlist-theme"&&(e.setlist.theme=i.target.value,w())},t.onchange=i=>{i.target.id==="setlist-copy-format"&&(e.setlist.copyFormat=i.target.value,w())},t.onkeydown=i=>{i.key==="Enter"&&(!i.target.closest(".setlist-custom-add")&&!i.target.closest(".setlist-custom-details")||i.target.tagName!=="BUTTON"&&(i.preventDefault(),Y()))},b()}function Lt(){let t=dt(),s=u("#search-history-dropdown");s&&(_t=s,t.length?s.innerHTML=`
      <div class="search-history-header">
        <span>\u691C\u7D22\u5C65\u6B74</span>
        <button class="search-history-clear-btn" type="button" id="search-history-clear">\u3059\u3079\u3066\u524A\u9664</button>
      </div>
      ${t.map(n=>`
        <div class="search-history-item" data-query="${d(n)}">
          <span class="search-history-query">${d(n)}</span>
          <button class="search-history-remove" type="button" data-remove="${d(n)}" aria-label="\u524A\u9664">\xD7</button>
        </div>
      `).join("")}
    `:s.innerHTML='<div class="search-history-empty">\u691C\u7D22\u5C65\u6B74\u304C\u3042\u308A\u307E\u305B\u3093</div>',s.hidden=!1)}function M(){let t=u("#search-history-dropdown");t&&(t.hidden=!0)}function A(t){return String(t.genre||"\u672A\u5206\u985E").trim()||"\u672A\u5206\u985E"}function st(){let t=new Map;for(let s of e.data.songs||[]){let n=A(s);t.set(n,(t.get(n)||0)+1)}return[...t.entries()].sort((s,n)=>n[1]-s[1]||s[0].localeCompare(n[0],"ja"))}function jt(t){return t==="all"||st().some(([s])=>s===t)}function Ot(){let t=['<option value="all">\u5168\u30B8\u30E3\u30F3\u30EB</option>'];for(let[s,n]of st())t.push(`<option value="${d(s)}">${d(s)} (${n})</option>`);return t.join("")}function Gt(){let t=['<button class="genre-chip" type="button" data-genre="all">\u5168\u30B8\u30E3\u30F3\u30EB</button>'];for(let[s,n]of st())t.push(`
      <button class="genre-chip" type="button" data-genre="${d(s)}">
        <span>${d(s)}</span><small>${n}</small>
      </button>
    `);return t.join("")}function z(){for(let t of Z.querySelectorAll("[data-genre]"))t.classList.toggle("active",t.dataset.genre===e.songsGenre)}function W(){for(let s of X.querySelectorAll("[data-filter]"))s.dataset.filter==="favorites"?(s.classList.toggle("primary",e.favoritesFilter),s.classList.toggle("ghost",!e.favoritesFilter)):(s.classList.toggle("primary",s.dataset.filter===e.songsFilter&&!e.favoritesFilter),s.classList.toggle("ghost",s.dataset.filter!==e.songsFilter||e.favoritesFilter));let t=document.querySelector(".songs-fav-toggle");t&&(t.classList.toggle("is-active",e.favoritesFilter),t.setAttribute("aria-pressed",String(e.favoritesFilter)),t.innerHTML=g("heart"))}function B(){let t=document.getElementById("search-suggest");if(!t)return;let s=(e.songsQuery||"").trim();for(let n of t.querySelectorAll("[data-suggest]"))n.classList.toggle("is-active",n.dataset.suggest===s)}function xt(){let t=document.getElementById("songs-search-clear");t&&(t.hidden=!y?.value)}function b(){xt();let{songs:t}=e.data,s=q(t,e.songsGenre,A),n=j(s,{singerMode:e.singerMode,preset:e.singerPreset,keyPublished:e.data?.stats?.keyPublished}),a=R(n,e.songsFilter),{results:c,tokens:i}=gt(e.songsQuery,a),o=e.songsQuery.trim()?c.filter(r=>a.includes(r)):a;if(e.favoritesFilter&&(o=o.filter(r=>e.favorites.has(r.key))),o=O(o,e.songsSort,!!e.songsQuery.trim()),T=o,kt.textContent=`${o.length} / ${t.length}\u66F2`,!o.length){D.innerHTML='<div class="empty-state">\u8A72\u5F53\u3059\u308B\u66F2\u304C\u3042\u308A\u307E\u305B\u3093 \u{1F420}</div>',Q.innerHTML="";return}let l=o.slice(0,e.songsLimit);D.classList.toggle("compact",e.songsView==="compact");for(let r of document.querySelectorAll("[data-singer-preset]")){let p=e.singerMode&&e.singerPreset===r.dataset.singerPreset;r.classList.toggle("primary",p),r.classList.toggle("ghost",!p)}u("#compact-btn")&&(u("#compact-btn").textContent=`\u8868\u793A: ${e.songsView==="compact"?"\u30B3\u30F3\u30D1\u30AF\u30C8":"\u8A73\u7D30"}`),D.innerHTML=l.map(r=>Nt(r,i)).join(""),v(),e.songsLimit<o.length?(Q.innerHTML=`
      <div id="songs-infinite-sentinel" style="height:1px;width:100%;"></div>
      <button class="load-more-btn" id="songs-more">\u25BC \u3082\u3063\u3068\u8868\u793A (\u6B8B\u308A${o.length-e.songsLimit}\u66F2)</button>
    `,u("#songs-more").addEventListener("click",()=>{e.songsLimit+=200,b()}),Rt(o.length)):(tt(),Q.innerHTML="")}function wt(){let t=u("#todays-song-box");if(!t)return;if(!T.length){t.hidden=!1,t.innerHTML='<div class="empty-state">\u6761\u4EF6\u306B\u5408\u3046\u66F2\u304C\u3042\u308A\u307E\u305B\u3093</div>';return}let s=T[Math.floor(Math.random()*T.length)];t.hidden=!1,t.innerHTML=Kt(s)}function Kt(t){let s=t.lastSung?`${G(t.lastSung)} \xB7 ${t.daysSinceLast}\u65E5\u524D`:"\u5C65\u6B74\u672A\u78BA\u8A8D",n=String(t.displayKey||"").split(",").map(c=>c.trim()).filter(Boolean).map(c=>`<span class="todays-song-key">\u30AD\u30FC ${d(c)}</span>`).join(""),a=e.singerMode?`<button class="btn primary" type="button" data-setlist-action="todays-song-add" data-songkey="${d(t.key)}">${g("plus")} \u30BB\u30C8\u30EA\u306B\u8FFD\u52A0</button>`:"";return`
    <div class="todays-song-card">
      <div class="todays-song-header">
        <span class="todays-song-label">${g("dice")} \u4ECA\u65E5\u306E\u4E00\u66F2</span>
        <button class="todays-song-dismiss" type="button" data-todays-song-dismiss aria-label="\u9589\u3058\u308B">\xD7</button>
      </div>
      <div class="todays-song-info">
        <div class="todays-song-title">${d(t.title)}</div>
        <div class="todays-song-artist">${d(t.artist)}</div>
        <div class="todays-song-meta">
          <span class="todays-song-count">${t.count}\u56DE</span>
          <span class="todays-song-last">${s}</span>
          ${n}
        </div>
      </div>
      <div class="todays-song-actions">
        ${a}
        <button class="btn ghost" type="button" data-todays-song-reroll>\u5225\u306E\u3082\u3046\u4E00\u56DE</button>
      </div>
    </div>
  `}function Ut(){let t=u("#recommend-box"),s=O(j(R(q(e.data.songs,"all",A),e.songsFilter),{singerMode:e.singerMode,preset:e.singerPreset,keyPublished:e.data?.stats?.keyPublished}).filter(c=>c.lastSung&&(c.displayKey||!e.data.stats.keyPublished)),"oldest",!1);if(!s.length){t.hidden=!1,t.innerHTML='<div class="empty-state">\u6761\u4EF6\u306B\u5408\u3046\u304A\u3059\u3059\u3081\u5019\u88DC\u304C\u3042\u308A\u307E\u305B\u3093</div>';return}let n=s.slice(0,Math.min(80,s.length)),a=n[Math.floor(Math.random()*n.length)];t.hidden=!1,t.innerHTML=`
    <div class="recommend-card" data-songkey="${d(a.key)}" data-songtitle="${d(a.title)}" data-songartist="${d(a.artist)}">
      <div>
        <div class="recommend-label">\u4ECA\u65E5\u306E\u5019\u88DC</div>
        <strong>${d(a.title)}</strong>
        <span>/ ${d(a.artist)}</span>
      </div>
      <div class="recommend-meta">
        <span>${a.count}\u56DE</span>
        <span>${a.daysSinceLast??"\u2014"}\u65E5\u524D</span>
        ${String(a.displayKey||"").split(",").map(c=>c.trim()).filter(Boolean).map(c=>`<span>\u30AD\u30FC ${d(c)}</span>`).join("")}
      </div>
      <button class="recommend-dismiss" type="button" data-recommend-dismiss aria-label="\u304A\u3059\u3059\u3081\u9078\u66F2\u3092\u9589\u3058\u308B">\xD7</button>
    </div>
  `}function Nt(t,s){let n=t.rank===1?"r1":t.rank===2?"r2":t.rank===3?"r3":"",a=t.lastSung?`<span class="last-date">${G(t.lastSung)}</span><span class="badge ${it(t.daysSinceLast)}">${t.daysSinceLast}\u65E5\u524D</span>`:'<span class="last-date">\u5C65\u6B74\u672A\u78BA\u8A8D</span><span class="badge never">\u8981\u78BA\u8A8D</span>',c=K(t.title,s),i=K(t.artist,s),o=at(t,e.songsQuery),l=_(t.key);return`
    <div class="song-row" data-songkey="${d(t.key)}" data-songtitle="${d(t.title)}" data-songartist="${d(t.artist)}" title="\u30AF\u30EA\u30C3\u30AF\u3067\u66F2\u8A73\u7D30\u3092\u8868\u793A">
      <div class="rank ${n}">${t.rank}</div>
      <div class="info">
        <div class="title song-title-line"><span class="song-title-text">${c}</span><button class="fav-btn ${l?"is-active":""}" type="button" data-fav-toggle="${d(t.key)}" aria-label="\u304A\u6C17\u306B\u5165\u308A" aria-pressed="${l?"true":"false"}" data-tooltip="\u304A\u6C17\u306B\u5165\u308A">${g("heart")}</button></div>
        <button class="artist artist-search-btn" type="button" data-artist-search="${d(t.artist)}">${i}</button>
        <div class="song-meta-line">
          <span class="genre-badge">${d(A(t))}</span>
          ${Yt(t)}
          ${o.map(r=>`<span class="match-badge">${d(r)}\u4E00\u81F4</span>`).join("")}
        </div>
        ${Vt(t)}
      </div>
      <div class="song-row-side">
        <div class="count">${t.count}<small>\u56DE</small></div>
        <div class="last">${a}</div>
      </div>
    </div>
  `}function Yt(t){return[...(t.seasonTags||[]).map(n=>({tag:n,type:"season"})),...(t.moodTags||[]).map(n=>({tag:n,type:"mood"})),...e.singerMode?(t.singerTags||[]).map(n=>({tag:n,type:"tag"})):[]].slice(0,e.songsView==="compact"?2:5).map(({tag:n,type:a})=>`
    <button class="tag-badge tag-click" type="button" data-tag-type="${a}" data-tag-search="${d(n)}">${d(n)}</button>
  `).join("")}function Vt(t){if(!e.singerMode)return"";let s=`<button class="setlist-add-btn" type="button" data-setlist-action="add" data-songkey="${d(t.key)}">${g("plus")} \u30BB\u30C8\u30EA</button>`;if(!e.data?.stats?.keyPublished)return`<div class="song-key-line song-key-actions">${s}</div>`;let n=String(t.displayKey||"").split(",").map(c=>c.trim()).filter(Boolean);return n.length?`<div class="song-key-line song-key-actions">${n.map(c=>`<button type="button" class="song-key-badge"><span>\u30AD\u30FC</span><strong>${d(c)}</strong></button>`).join("")}${s}</div>`:`<div class="song-key-line song-key-actions"><span class="song-key-empty">\u30AD\u30FC\u672A\u767B\u9332</span>${s}</div>`}export{ds as renderSongs};
