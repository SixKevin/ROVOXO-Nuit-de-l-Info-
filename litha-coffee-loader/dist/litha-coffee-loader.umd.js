var LithaCoffeeLoader=(()=>{var b=Object.defineProperty;var E=Object.getOwnPropertyDescriptor;var F=Object.getOwnPropertyNames;var T=Object.prototype.hasOwnProperty;var M=(n,t)=>{for(var s in t)b(n,s,{get:t[s],enumerable:!0})},S=(n,t,s,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let e of F(t))!T.call(n,e)&&e!==s&&b(n,e,{get:()=>t[e],enumerable:!(i=E(t,e))||i.enumerable});return n};var D=n=>S(b({},"__esModule",{value:!0}),n);var j={};M(j,{DEFAULTS:()=>v,DEFAULT_THEME:()=>L,DRINKS:()=>p,LithaCoffeeLoader:()=>f,MESSAGES:()=>y,createLithaLoader:()=>C,default:()=>Q});/*!
 * Litha Coffee Loader — « Faites couler le café, pas les performances ! »
 * Web Component sans dépendance : une machine Litha Espresso remplit un verre pendant vos chargements.
 * Licence MIT — Équipe ROVOXO (Nuit de l'Info 2026).
 */var A="litha-coffee-loader";var d=typeof window!="undefined"&&typeof document!="undefined",B=d&&typeof HTMLElement!="undefined"?HTMLElement:class{},y={fr:{title:"\xC9tat en cours ({p}%)",titleIndeterminate:"\xC9tat en cours",titleDone:"Caf\xE9 pr\xEAt (100%)",loading:["Extraction en cours\u2026","Mouture des grains\u2026","Mont\xE9e en pression\u2026","Le caf\xE9 coule\u2026"],humor:["Mouture des octets\u2026","Torr\xE9faction du cache\u2026","Le serveur prend un ristretto\u2026","D\xE9tartrage des requ\xEAtes\u2026","Pas de panique, \xE7a infuse.","Caf\xE9 long, chargement court."],done:"Votre caf\xE9 est pr\xEAt !",error:"Oups, la machine a touss\xE9.",button:"D\xE9guster (Fermer)",buttonCountdown:"D\xE9guster (Fermer - {s}s)",closingIn:"Fermeture dans {s} secondes",progressLabel:"Progression de la pr\xE9paration",indeterminateText:"Pr\xE9paration en cours",dialogLabel:"Pr\xE9paration du caf\xE9"},en:{title:"In progress ({p}%)",titleIndeterminate:"In progress",titleDone:"Coffee ready (100%)",loading:["Extracting\u2026","Grinding the beans\u2026","Building up pressure\u2026","Coffee is flowing\u2026"],humor:["Grinding the bytes\u2026","Roasting the cache\u2026","The server is having a ristretto\u2026","Descaling the requests\u2026","Don't panic, it's brewing.","Long coffee, short loading."],done:"Your coffee is ready!",error:"Oops, the machine coughed.",button:"Enjoy (Close)",buttonCountdown:"Enjoy (Close - {s}s)",closingIn:"Closing in {s} seconds",progressLabel:"Brewing progress",indeterminateText:"Brewing in progress",dialogLabel:"Coffee brewing"}},p={espresso:{label:"Espresso",max:1,coffee:"#74401A",light:"#C4803E",crema:"#DCA765",foam:0},long:{label:"Caf\xE9 long",max:.96,coffee:"#7E4A22",light:"#CC9050",crema:"#E0B47A",foam:0},cappuccino:{label:"Cappuccino",max:.96,coffee:"#6B4026",light:"#A8693A",crema:"#EFE2CC",foam:.36}},L={card:"#FAF7F2",text:"#2B2925",muted:"#6F6A62",machine:"#3B3C3A",machineShade:"#464745",outline:"#1D1D1B",accent:"#2F6B4A",button:"#557A65",buttonText:"#FFFFFF",metal:"#C9CDCC",backdrop:"rgba(24, 21, 17, 0.55)"},v={locale:"fr",drink:"espresso",theme:{},messages:{},humor:!1,messageInterval:2600,delay:0,minVisible:600,autoClose:!0,autoCloseDelay:1400,countdown:!1,closeOnEscape:!0,closeOnBackdrop:!1,lockScroll:!0,sound:!1,reducedMotion:"auto",effects:{steam:!0,beans:!1}},k=n=>Math.min(100,Math.max(0,Number.isFinite(+n)?+n:0)),x=(n,t)=>String(n).replace("{p}",String(Math.round(t))),G=`
:host { all: initial; position: fixed; inset: 0; z-index: var(--litha-z, 2147483000); display: none;
  --_card: var(--litha-card, #FAF7F2); --_text: var(--litha-text, #2B2925); --_muted: var(--litha-muted, #6F6A62);
  --_machine: var(--litha-machine, #3B3C3A); --_shade: var(--litha-machine-shade, #464745); --_outline: var(--litha-outline, #1D1D1B);
  --_accent: var(--litha-accent, #2F6B4A); --_button: var(--litha-button, #557A65); --_button-text: var(--litha-button-text, #FFFFFF);
  --_metal: var(--litha-metal, #C9CDCC); --_screen: var(--litha-screen, #FF4B33); --_backdrop: var(--litha-backdrop, rgba(24, 21, 17, .55));
  --_coffee: var(--litha-coffee, var(--_drink-coffee, #74401A)); --_crema: var(--litha-crema, var(--_drink-crema, #DCA765));
  --_coffee-light: var(--litha-coffee-light, var(--_drink-light, #C4803E)); }
:host([open]) { display: block; }
*, *::before, *::after { box-sizing: border-box; }
.backdrop { position: absolute; inset: 0; display: grid; place-items: center; padding: 16px;
  background: var(--_backdrop); backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px);
  opacity: 0; transition: opacity .25s ease; font-family: var(--litha-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); }
:host([data-visible]) .backdrop { opacity: 1; }
.card { width: min(370px, 100%); max-height: calc(100vh - 32px); overflow: auto; display: flex; flex-direction: column; align-items: center; gap: 10px;
  padding: 20px 22px 22px; background: var(--_card); color: var(--_text); border-radius: 22px;
  box-shadow: 0 18px 50px rgba(0,0,0,.28), 0 0 0 1px rgba(0,0,0,.06); transform: translateY(12px) scale(.98); transition: transform .3s cubic-bezier(.2,.7,.2,1); }
:host([data-visible]) .card { transform: none; }
.card:focus { outline: none; }
.card:focus-visible { outline: none; }
.title { margin: 0; font-size: 15px; font-weight: 500; letter-spacing: .05em; text-transform: uppercase; color: var(--_muted); text-align: center; }
svg { width: 108%; margin: 0 -4%; height: auto; max-height: min(56vh, 420px); display: block; overflow: visible; }
.message { margin: 4px 0 8px; font-size: 22px; font-weight: 600; line-height: 1.25; text-align: center; min-height: 1.25em; }
.btn { width: 100%; min-height: 50px; border: 0; border-radius: 12px; cursor: pointer; font: inherit; font-size: 17px;
  background: var(--_button); color: var(--_button-text); font-weight: 500; transition: filter .15s ease, transform .1s ease; }
.btn:hover { filter: brightness(.92); }
.btn:active { transform: translateY(1px); }
.btn:focus-visible { outline: 3px solid var(--_accent); outline-offset: 3px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* Machine */
.liquid { transition: transform .45s linear; }
.indeterminate .liquid { animation: litha-fill 3.2s ease-in-out infinite alternate; }
@keyframes litha-fill { from { transform: translateY(66px); } to { transform: translateY(20px); } }
.stream { stroke-dasharray: 16 5; opacity: .9; animation: litha-pour .45s linear infinite; }
@keyframes litha-pour { to { stroke-dashoffset: -21; } }
.done .stream, .idle .stream { opacity: 0; transition: opacity .3s; }
.steam path { opacity: 0; animation: litha-steam 2.8s ease-in-out infinite; }
.steam path:nth-child(2) { animation-delay: .9s; }
.steam path:nth-child(3) { animation-delay: 1.8s; }
@keyframes litha-steam { 0% { opacity: 0; transform: translateY(8px); } 35% { opacity: .75; } 100% { opacity: 0; transform: translateY(-16px); } }
.bean { animation: litha-bean 2.6s ease-in infinite; opacity: 0; }
.bean:nth-of-type(2) { animation-delay: .8s; } .bean:nth-of-type(3) { animation-delay: 1.6s; }
@keyframes litha-bean { 0% { opacity: 0; transform: translateY(-14px) rotate(0); } 20% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; transform: translateY(14px) rotate(160deg); } }
.done .bean { display: none; }
.led { animation: litha-led 1.2s ease-in-out infinite; }
.done .led { animation: none; fill: #7BD389; }
@keyframes litha-led { 50% { opacity: .35; } }
.lcd .seg, .lcd .pctsign > * { fill: var(--_screen); }
.lcd .seg { opacity: .08; }
.lcd .seg.on { opacity: 1; }
.lcd { filter: drop-shadow(0 0 2.5px var(--_screen)); }
.indeterminate .lcd .seg.on { animation: litha-led 1.1s ease-in-out infinite; }
.pct { font: 600 17px/1 system-ui, -apple-system, "Segoe UI", sans-serif; fill: #fff; paint-order: stroke; stroke: rgba(40,22,10,.7); stroke-width: 3.5px; stroke-linejoin: round; }
.badge-text { font: italic 700 16px 'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', Georgia, cursive; fill: var(--_accent); }
.badge-sub { font: 700 6.4px system-ui, sans-serif; letter-spacing: .14em; fill: #FFFFFF; }
.transform-bean, .steam path { transform-box: fill-box; transform-origin: center; }

/* Mouvement r\xE9duit : plus aucune animation, uniquement des changements d'\xE9tat */
.rm .liquid, .rm .card { transition: none !important; }
.rm .stream, .rm .steam path, .rm .bean, .rm .lcd .seg { animation: none !important; }
/* Onglet cach\xE9 : toutes les animations sont mises en pause (aucun calcul inutile) */
.paused *, .paused { animation-play-state: paused !important; }
.rm .steam path { opacity: .45; }
.rm .bean { display: none; }
.rm .stream { stroke-dasharray: none; }
.rm.indeterminate .liquid { animation: none !important; transform: translateY(44px); }

@media (max-height: 560px) { svg { max-height: 40vh; } .message { font-size: 17px; } }
@media (forced-colors: active) { .card { border: 2px solid CanvasText; } .btn { border: 2px solid ButtonText; } }
`,m=17,h=32,V=3.6,O={0:"abcdef",1:"bc",2:"abdeg",3:"abcdg",4:"bcfg",5:"acdfg",6:"acdefg",7:"abc",8:"abcdefg",9:"abcdfg","-":"g"," ":""};function I(n,t){let s=m,i=h,e=V,o=i/2,r=e/2,l=a=>`${n+r+1},${a} ${n+e+1},${a-r} ${n+s-e-1},${a-r} ${n+s-r-1},${a} ${n+s-e-1},${a+r} ${n+e+1},${a+r}`,c=(a,u,g)=>`${a},${u+r+1} ${a+r},${u+e+1} ${a+r},${g-e-1} ${a},${g-r-1} ${a-r},${g-e-1} ${a-r},${u+e+1}`;return{a:l(t+r),g:l(t+o),d:l(t+i-r),f:c(n+r,t,t+o),b:c(n+s-r,t,t+o),e:c(n+r,t+o,t+i),c:c(n+s-r,t+o,t+i)}}function H(){let i=127+(112-(3*m+10+5+15))/2,e=97+(56-h)/2,o="";for(let l=0;l<3;l++){let c=I(i+l*(m+5),e);o+='<g class="digit">'+Object.entries(c).map(([a,u])=>`<polygon class="seg" data-s="${a}" points="${u}"/>`).join("")+"</g>"}let r=i+3*(m+5);return o+=`<g class="pctsign"><rect x="${r}" y="${e+3}" width="5" height="5" rx="1"/><rect x="${r+15-5}" y="${e+h-8}" width="5" height="5" rx="1"/><polygon points="${r+15-3},${e+1} ${r+15},${e+3} ${r+3},${e+h-1} ${r},${e+h-3}"/></g>`,`<g class="lcd" transform="skewX(-6) translate(${(e+h/2)*.105} 0)">${o}</g>`}var $="M134 318 H233 L219 402 Q217 410 209 410 H158 Q150 410 148 402 Z",_=88;function P(n){let t=s=>`${n}-${s}`;return`
<svg viewBox="12 70 342 364" role="img" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${t("glass")}"><path d="${$}"/></clipPath>
    <linearGradient id="${t("body")}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#4C4D4A"/><stop offset=".12" stop-color="var(--_machine)"/>
      <stop offset=".88" stop-color="var(--_machine)"/><stop offset="1" stop-color="#51524F"/>
    </linearGradient>
    <linearGradient id="${t("hood")}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#4A4B48"/><stop offset="1" stop-color="var(--_machine)"/>
    </linearGradient>
    <linearGradient id="${t("recess")}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#262725"/><stop offset="1" stop-color="#323331"/>
    </linearGradient>
    <linearGradient id="${t("chrome")}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#F4F5F5"/><stop offset=".5" stop-color="#BFC3C3"/><stop offset="1" stop-color="#8E9392"/>
    </linearGradient>
    <linearGradient id="${t("tray")}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#E9EBEB"/><stop offset="1" stop-color="var(--_metal)"/>
    </linearGradient>
    <linearGradient id="${t("trayFront")}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#B4B8B8"/><stop offset="1" stop-color="#7E8382"/>
    </linearGradient>
    <linearGradient id="${t("coffee")}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="var(--_coffee-light)"/><stop offset="1" stop-color="var(--_coffee)"/>
    </linearGradient>
    <linearGradient id="${t("glassShine")}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="rgba(255,255,255,.28)"/><stop offset=".5" stop-color="rgba(255,255,255,.06)"/><stop offset="1" stop-color="rgba(255,255,255,.2)"/>
    </linearGradient>
  </defs>

  <g class="beans" aria-hidden="true">
    <ellipse class="bean transform-bean" cx="150" cy="74" rx="5" ry="3.4" fill="#5b3620"/>
    <ellipse class="bean transform-bean" cx="215" cy="70" rx="5" ry="3.4" fill="#6b4026"/>
    <ellipse class="bean transform-bean" cx="183" cy="66" rx="5" ry="3.4" fill="#4a2a17"/>
  </g>

  <!-- Corps : \xE9paules larges, flancs l\xE9g\xE8rement \xE9vas\xE9s -->
  <path d="M62 116 H304 Q334 116 337 148 L344 402 H22 L29 148 Q32 116 62 116 Z"
        fill="url(#${t("body")})" stroke="var(--_outline)" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M44 150 Q46 132 62 130" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3" stroke-linecap="round"/>
  <path d="M322 150 Q320 132 304 130" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3" stroke-linecap="round"/>

  <!-- Capot sur\xE9lev\xE9 avec l'\xE9cran -->
  <path d="M96 176 V100 Q96 80 116 80 H250 Q270 80 270 100 V176 Z"
        fill="url(#${t("hood")})" stroke="var(--_outline)" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="103" y="90" width="9" height="34" rx="3" fill="#232422"/>
  <rect x="254" y="90" width="9" height="34" rx="3" fill="#232422"/>
  <rect x="120" y="90" width="126" height="70" rx="7" fill="#141514" stroke="#0B0B0B" stroke-width="2"/>
  <rect x="127" y="97" width="112" height="56" rx="4" fill="#1C1E1D"/>
  ${H()}

  <!-- Molette -->
  <circle cx="301" cy="150" r="14" fill="#2B2C2A" stroke="var(--_outline)" stroke-width="3"/>
  <circle cx="301" cy="150" r="8.5" fill="#3A3B39" stroke="#1E1F1D" stroke-width="2"/>
  <line x1="301" y1="150" x2="301" y2="141" stroke="#9A9F9D" stroke-width="2.4" stroke-linecap="round"/>

  <!-- Colonne centrale -->
  <path d="M146 176 H221 V248 Q221 256 213 256 H154 Q146 256 146 248 Z" fill="#323331"/>

  <!-- Niche derri\xE8re le verre -->
  <path d="M76 402 V266 Q76 250 92 250 H274 Q290 250 290 266 V402 Z" fill="url(#${t("recess")})" stroke="#1E1F1D" stroke-width="2"/>

  <!-- Badge Litha -->
  <rect x="151" y="168" width="65" height="72" rx="15" fill="#2C2D2B" stroke="var(--_outline)" stroke-width="3"/>
  <circle cx="183.5" cy="202" r="27" fill="#FFFFFF"/>
  <circle cx="183.5" cy="202" r="24" fill="none" stroke="var(--_accent)" stroke-width="2.2"/>
  <text x="182" y="203" text-anchor="middle" class="badge-text">Litha</text>
  <rect x="160" y="211" width="47" height="10" rx="2" fill="var(--_accent)"/>
  <text x="183.5" y="218.6" text-anchor="middle" class="badge-sub">ESPRESSO</text>

  <!-- Double bec chrom\xE9 -->
  <rect x="172" y="240" width="23" height="18" rx="3" fill="#262725" stroke="var(--_outline)" stroke-width="2"/>
  <rect x="158" y="256" width="51" height="10" rx="4" fill="url(#${t("chrome")})" stroke="var(--_outline)" stroke-width="2"/>
  <path d="M164 264 V284 Q164 288 168 288 H170 Q174 288 174 284 V264" fill="url(#${t("chrome")})" stroke="var(--_outline)" stroke-width="2"/>
  <path d="M193 264 V284 Q193 288 197 288 H199 Q203 288 203 284 V264" fill="url(#${t("chrome")})" stroke="var(--_outline)" stroke-width="2"/>

  <!-- Grand \xE9gouttoir argent\xE9 -->
  <path d="M30 400 H336 Q350 400 350 412 V416 H16 V412 Q16 400 30 400 Z" fill="url(#${t("tray")})" stroke="var(--_outline)" stroke-width="3" stroke-linejoin="round"/>
  <rect x="44" y="402" width="278" height="9" rx="2" fill="#2A2B29"/>
  <g stroke="#555856" stroke-width="2">
    ${Array.from({length:22},(s,i)=>`<line x1="${52+i*12.4}" y1="403" x2="${52+i*12.4}" y2="410"/>`).join("")}
  </g>
  <path d="M16 416 H350 V422 Q350 430 342 430 H24 Q16 430 16 422 Z" fill="url(#${t("trayFront")})" stroke="var(--_outline)" stroke-width="3" stroke-linejoin="round"/>
  <!-- \xC9coulement du caf\xE9 -->
  <g class="streams">
    <line class="stream" x1="169" y1="290" x2="169" y2="398" stroke="var(--_coffee)" stroke-width="2.6" stroke-linecap="round"/>
    <line class="stream" x1="198" y1="290" x2="198" y2="398" stroke="var(--_coffee)" stroke-width="2.6" stroke-linecap="round"/>
  </g>

  <!-- Vapeur -->
  <g class="steam" fill="none" stroke="#E2DED7" stroke-width="5" stroke-linecap="round">
    <path d="M140 316 c-10 -10 10 -18 0 -30 c-8 -10 6 -15 0 -26"/>
    <path d="M228 316 c10 -10 -10 -18 0 -30 c8 -10 -6 -15 0 -26"/>
    <path d="M150 300 c-7 -8 7 -12 0 -22"/>
  </g>

  <!-- Verre et caf\xE9 -->
  <g clip-path="url(#${t("glass")})">
    <rect x="128" y="312" width="112" height="104" fill="url(#${t("glassShine")})"/>
    <g class="liquid" style="transform: translateY(${_}px)">
      <rect class="coffee" x="128" y="320" width="112" height="96" fill="url(#${t("coffee")})"/>
      <rect class="foam" x="128" y="320" width="112" height="0" fill="#F1E6D2"/>
      <rect class="crema" x="128" y="320" width="112" height="7" fill="var(--_crema)"/>
    </g>
  </g>
  <path d="${$}" fill="none" stroke="#F2F3F2" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M150 404 H217" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-linecap="round"/>
  <path d="M142 326 L151 396" stroke="rgba(255,255,255,.6)" stroke-width="3.5" stroke-linecap="round"/>
  <text class="pct" x="183.5" y="374" text-anchor="middle"></text>

</svg>`}var w=class{constructor(){this.ctx=null,this.noise=null}_ctx(){if(!this.ctx){let t=window.AudioContext||window.webkitAudioContext;if(!t)return null;this.ctx=new t}return this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx}pour(){let t=this._ctx();if(!t||this.noise)return;let s=t.sampleRate*2,i=t.createBuffer(1,s,t.sampleRate),e=i.getChannelData(0),o=0;for(let a=0;a<s;a++)o=(o+.02*(Math.random()*2-1))/1.02,e[a]=o*3.5;let r=t.createBufferSource();r.buffer=i,r.loop=!0;let l=t.createBiquadFilter();l.type="bandpass",l.frequency.value=700;let c=t.createGain();c.gain.value=0,c.gain.linearRampToValueAtTime(.18,t.currentTime+.4),r.connect(l).connect(c).connect(t.destination),r.start(),this.noise={src:r,gain:c}}stopPour(){if(!this.noise||!this.ctx)return;let{src:t,gain:s}=this.noise;s.gain.linearRampToValueAtTime(0,this.ctx.currentTime+.25),setTimeout(()=>{try{t.stop()}catch{}},300),this.noise=null}ding(){let t=this._ctx();t&&[880,1318].forEach((s,i)=>{let e=t.createOscillator(),o=t.createGain();e.type="sine",e.frequency.value=s;let r=t.currentTime+i*.16;o.gain.setValueAtTime(1e-4,r),o.gain.exponentialRampToValueAtTime(.12,r+.02),o.gain.exponentialRampToValueAtTime(1e-4,r+.35),e.connect(o).connect(t.destination),e.start(r),e.stop(r+.4)})}},q=0,f=class extends B{constructor(){super(),this._opts={...v,effects:{...v.effects}},this._state="idle",this._mode="indeterminate",this._progress=0,this._timers={},this._msgIndex=0,this._shownAt=0,this._lastAnnounced=-1,this._sound=null,this._built=!1,this._uid=`litha${++q}`,this._onKey=this._onKey.bind(this),this._onVisibility=this._onVisibility.bind(this)}static define(t=A){d&&window.customElements&&!window.customElements.get(t)&&window.customElements.define(t,this)}connectedCallback(){this._build()}disconnectedCallback(){for(let t of Object.keys(this._timers))this._clearTimer(t);d&&(document.removeEventListener("keydown",this._onKey,!0),document.removeEventListener("visibilitychange",this._onVisibility)),this._sound&&this._sound.stopPour(),this._prevOverflow!==void 0&&(document.documentElement.style.overflow=this._prevOverflow,this._prevOverflow=void 0),this._state!=="idle"&&(this._state="idle",this.removeAttribute("open"),this.removeAttribute("data-visible"))}configure(t={}){let{theme:s,messages:i,effects:e,...o}=t;return Object.assign(this._opts,o),s&&(this._opts.theme={...this._opts.theme,...s}),i&&(this._opts.messages={...this._opts.messages,...i}),e&&(this._opts.effects={...this._opts.effects,...e}),this._built&&this._applyOptions(),this}start({mode:t,progress:s,message:i,drink:e}={}){if(this._build(),e&&this.configure({drink:e}),this._clearTimer("close"),this._clearTimer("autoClose"),this._clearTimer("countdown"),this._built&&(this._els.button.textContent=this._t("button")),this._mode=t==="determinate"||s!==void 0?"determinate":"indeterminate",this._progress=k(s!=null?s:0),this._customMessage=i||null,this._lastAnnounced=-1,this._state==="loading")return this._render(),this;this._state="pending";let o=()=>{this._state==="pending"&&(this._state="loading",this._open())};return this._opts.delay>0?this._timers.delay=setTimeout(o,this._opts.delay):o(),this}setProgress(t){return this._mode="determinate",this._progress=k(t),this._state==="loading"&&(this._render(),this._emit("litha-progress",{progress:this._progress}),this._announceProgress()),this}setMessage(t){return this._customMessage=t,this._built&&(this._els.message.textContent=t),this}setDrink(t){return this.configure({drink:t})}setTheme(t){return this.configure({theme:t})}setSound(t){return this._opts.sound=!!t,!t&&this._sound&&this._sound.stopPour(),t&&this._state==="loading"&&this._soundOn(),this}stop({success:t=!0,message:s}={}){if(this._state==="pending")return this._clearTimer("delay"),this._state="idle",this;if(this._state!=="loading")return this;if(this._state="done",this._mode="determinate",this._progress=t?100:this._progress,this._doneMessage=s||(t?this._t("done"):this._t("error")),this._clearTimer("rotate"),this._render(),this._sound&&(this._sound.stopPour(),t&&this._opts.sound&&this._sound.ding()),this._announce(this._doneMessage),this._emit("litha-done",{success:t}),this._opts.autoClose){let i=Date.now()-this._shownAt,e=Math.max(this._opts.autoCloseDelay,this._opts.minVisible-i);this._timers.autoClose=setTimeout(()=>this.close(),e),this._opts.countdown&&this._startCountdown(e)}return this}close(){if(this._state==="idle")return this;this._clearTimer("countdown"),this._clearTimer("delay"),this._clearTimer("rotate"),this._clearTimer("autoClose"),this._sound&&this._sound.stopPour();let t=this.hasAttribute("open");this._state="idle",this.removeAttribute("data-visible");let s=()=>{this.removeAttribute("open"),document.removeEventListener("keydown",this._onKey,!0),document.removeEventListener("visibilitychange",this._onVisibility),this._opts.lockScroll&&this._prevOverflow!==void 0&&(document.documentElement.style.overflow=this._prevOverflow,this._prevOverflow=void 0),this._returnFocus&&typeof this._returnFocus.focus=="function"&&document.contains(this._returnFocus)&&this._returnFocus.focus({preventScroll:!0}),this._returnFocus=null};return t&&!this._reduced()?this._timers.close=setTimeout(s,250):s(),t&&this._emit("litha-close",{}),this}async track(t,s={}){this.start(s);try{let i=typeof t=="function"?await t(e=>this.setProgress(e)):await t;return this.stop({success:!0}),i}catch(i){throw this.stop({success:!1}),i}}show(t){return this.start(t)}hide(t){return this.stop(t)}destroy(){this.close(),this.remove()}get isOpen(){return this.hasAttribute("open")}get progress(){return this._progress}get mode(){return this._mode}get state(){return this._state}get options(){return{...this._opts}}_t(t){var i;let s=y[this._opts.locale]||y.fr;return(i=this._opts.messages[t])!=null?i:s[t]}_reduced(){let t=this._opts.reducedMotion;return t==="reduce"?!0:t==="no-preference"?!1:d&&typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}_build(){if(this._built||!d)return;this._built=!0;let t=this.attachShadow({mode:"open"}),s=document.createElement("style");s.textContent=G;let i=this._uid,e=document.createElement("div");e.className="backdrop",e.setAttribute("part","backdrop"),e.innerHTML=`
      <div class="card" part="card" tabindex="-1" role="dialog" aria-modal="true" aria-describedby="${i}-title ${i}-msg">
        <p class="title" id="${i}-title" part="title"></p>
        <div class="machine" part="machine"
             role="progressbar" aria-valuemin="0" aria-valuemax="100">${P(i)}</div>
        <p class="message" id="${i}-msg" part="message"></p>
        <button type="button" class="btn" part="button"></button>
        <p class="sr" role="status" aria-live="polite"></p>
      </div>`,t.append(s,e);let o=r=>e.querySelector(r);this._els={backdrop:e,card:o(".card"),title:o(".title"),machine:o(".machine"),svg:o("svg"),liquid:o(".liquid"),digits:[...e.querySelectorAll(".lcd .digit")],foam:o(".foam"),coffee:o(".coffee"),crema:o(".crema"),pct:o(".pct"),message:o(".message"),button:o(".btn"),status:o("[role=status]"),steam:o(".steam"),beans:o(".beans")},this._els.button.addEventListener("click",()=>this.close()),e.addEventListener("click",r=>{r.target===e&&this._opts.closeOnBackdrop&&this.close()}),this._applyOptions()}_applyOptions(){let t=this._opts,s=p[t.drink]||p.espresso;this.style.setProperty("--_drink-coffee",s.coffee),this.style.setProperty("--_drink-crema",s.crema),this.style.setProperty("--_drink-light",s.light);for(let[i,e]of Object.entries(t.theme||{}))e&&this.style.setProperty(`--litha-${i.replace(/[A-Z]/g,o=>"-"+o.toLowerCase())}`,e);this._els.button.textContent=this._t("button"),this._els.steam.style.display=t.effects.steam===!1?"none":"",this._els.beans.style.display=t.effects.beans===!1?"none":"",this._els.machine.setAttribute("aria-label",this._t("progressLabel")),this._els.card.setAttribute("aria-label",this._t("dialogLabel")),this._els.card.setAttribute("lang",t.locale==="en"?"en":"fr"),(this._state==="loading"||this._state==="done")&&this._render()}_open(){let{body:t}=document;this.isConnected||t.appendChild(this),document.activeElement!==this&&(this._returnFocus=document.activeElement),this._opts.lockScroll&&this._prevOverflow===void 0&&(this._prevOverflow=document.documentElement.style.overflow,document.documentElement.style.overflow="hidden"),this.setAttribute("open",""),this._shownAt=Date.now(),this._msgIndex=0,this._render(),this._els.card.offsetWidth,this.setAttribute("data-visible",""),document.addEventListener("keydown",this._onKey,!0),document.addEventListener("visibilitychange",this._onVisibility),this._onVisibility(),setTimeout(()=>this._els.card.focus({preventScroll:!0}),30),this._announce(this._mode==="determinate"?x(this._t("title"),this._progress):this._t("indeterminateText")),this._startRotation(),this._soundOn(),this._emit("litha-start",{mode:this._mode})}_soundOn(){this._opts.sound&&(this._sound||(this._sound=new w),this._sound.pour())}_messages(){let t=this._t("loading"),s=this._opts.humor?this._t("humor"):[],i=[...Array.isArray(t)?t:[t],...s];return i.length?i:[""]}_startRotation(){this._clearTimer("rotate"),this._opts.messageInterval>0&&(this._timers.rotate=setInterval(()=>{this._state!=="loading"||this._customMessage||document.visibilityState==="hidden"||(this._msgIndex++,this._els.message.textContent=this._messages()[this._msgIndex%this._messages().length])},this._opts.messageInterval))}_render(){if(!this._built)return;let t=this._els,s=this._reduced(),i=this._state==="done",e=this._mode==="indeterminate"&&!i,o=p[this._opts.drink]||p.espresso;if(t.svg.setAttribute("class",[e?"indeterminate":"",i?"done":"",s?"rm":""].join(" ").trim()),t.card.classList.toggle("rm",s),t.title.textContent=i&&this._progress>=100?this._t("titleDone"):e?this._t("titleIndeterminate"):x(this._t("title"),this._progress),t.pct.textContent=e?"\u2026":`${Math.round(this._progress)}%`,this._renderLcd(e?"---":String(Math.round(this._progress)).padStart(3," ")),e)t.liquid.style.transform="",t.foam.setAttribute("height",String(Math.round(_*.5*o.foam)));else{let r=this._progress/100*o.max;t.liquid.style.transform=`translateY(${(_*(1-r)).toFixed(1)}px)`,t.foam.setAttribute("height",String(Math.round(_*r*o.foam))),t.liquid.style.animation=""}e?(t.machine.removeAttribute("aria-valuenow"),t.machine.setAttribute("aria-valuetext",this._t("indeterminateText")),t.machine.setAttribute("aria-busy","true")):(t.machine.setAttribute("aria-valuenow",String(Math.round(this._progress))),t.machine.setAttribute("aria-valuetext",`${Math.round(this._progress)} %`),t.machine.setAttribute("aria-busy",i?"false":"true")),t.message.textContent=i?this._doneMessage:this._customMessage||this._messages()[this._msgIndex%this._messages().length]}_startCountdown(t){let s=Math.max(1,Math.ceil(t/1e3)),i=()=>{this._els.button.textContent=this._t("buttonCountdown").replace("{s}",String(s))};i(),this._announce(this._t("closingIn").replace("{s}",String(s))),this._clearTimer("countdown"),this._timers.countdown=setInterval(()=>{if(s-=1,s<=0){this._clearTimer("countdown");return}i()},1e3)}_announceProgress(){let t=Math.floor(this._progress/25)*25;t>0&&t<100&&t!==this._lastAnnounced&&(this._lastAnnounced=t,this._announce(x(this._t("title"),t)))}_renderLcd(t){this._lcdText!==t&&(this._lcdText=t,this._els.digits.forEach((s,i)=>{let e=O[t[i]]||"";s.querySelectorAll(".seg").forEach(o=>o.classList.toggle("on",e.includes(o.dataset.s)))}))}_announce(t){this._built&&(this._els.status.textContent="",setTimeout(()=>{this._els&&(this._els.status.textContent=t)},50))}_onVisibility(){if(!this._built)return;let t=document.visibilityState==="hidden";this._els.backdrop.classList.toggle("paused",t),this._paused=t,this._sound&&(t?this._sound.stopPour():this._opts.sound&&this._state==="loading"&&this._sound.pour())}_onKey(t){if(this.isOpen){if(t.key==="Escape"&&this._opts.closeOnEscape){t.stopPropagation(),this.close();return}t.key==="Tab"&&(t.preventDefault(),this._els.button.focus())}}_emit(t,s){this.dispatchEvent(new CustomEvent(t,{detail:s,bubbles:!0,composed:!0}))}_clearTimer(t){this._timers[t]&&(clearTimeout(this._timers[t]),clearInterval(this._timers[t]),delete this._timers[t])}};f.define();function C(n={}){if(!d)throw new Error("litha-coffee-loader : un navigateur (DOM) est n\xE9cessaire.");f.define();let t=document.createElement(A);return t.configure(n),document.body.appendChild(t),t}var Q=C;return D(j);})();
if(typeof window!=="undefined"){window.createLithaLoader=LithaCoffeeLoader.createLithaLoader;}
