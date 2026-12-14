var U=globalThis,H=U.ShadowRoot&&(U.ShadyCSS===void 0||U.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,L=Symbol(),G=new WeakMap;class N{constructor(t,e,s){if(this._$cssResult$=!0,s!==L)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(H&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=G.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&G.set(e,t))}return t}toString(){return this.cssText}}var J=(t)=>new N(typeof t=="string"?t:t+"",void 0,L),B=(t,...e)=>{let s=t.length===1?t[0]:e.reduce((i,r,o)=>i+((n)=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+t[o+1],t[0]);return new N(s,t,L)},Z=(t,e)=>{if(H)t.adoptedStyleSheets=e.map((s)=>s instanceof CSSStyleSheet?s:s.styleSheet);else for(let s of e){let i=document.createElement("style"),r=U.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=s.cssText,t.appendChild(i)}},D=H?(t)=>t:(t)=>t instanceof CSSStyleSheet?((e)=>{let s="";for(let i of e.cssRules)s+=i.cssText;return J(s)})(t):t;var{is:xt,defineProperty:Et,getOwnPropertyDescriptor:Ct,getOwnPropertyNames:St,getOwnPropertySymbols:wt,getPrototypeOf:Pt}=Object,O=globalThis,Q=O.trustedTypes,Rt=Q?Q.emptyScript:"",Mt=O.reactiveElementPolyfillSupport,C=(t,e)=>t,W={toAttribute(t,e){switch(e){case Boolean:t=t?Rt:null;break;case Object:case Array:t=t==null?t:JSON.stringify(t)}return t},fromAttribute(t,e){let s=t;switch(e){case Boolean:s=t!==null;break;case Number:s=t===null?null:Number(t);break;case Object:case Array:try{s=JSON.parse(t)}catch(i){s=null}}return s}},tt=(t,e)=>!xt(t,e),X={attribute:!0,type:String,converter:W,reflect:!1,useDefault:!1,hasChanged:tt};Symbol.metadata??=Symbol("metadata"),O.litPropertyMetadata??=new WeakMap;class g extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=X){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Et(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:r}=Ct(this.prototype,t)??{get(){return this[e]},set(o){this[e]=o}};return{get:i,set(o){let n=i?.call(this);r?.call(this,o),this.requestUpdate(t,n,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??X}static _$Ei(){if(this.hasOwnProperty(C("elementProperties")))return;let t=Pt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(C("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(C("properties"))){let e=this.properties,s=[...St(e),...wt(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(D(i))}else t!==void 0&&e.push(D(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((t)=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((t)=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Z(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((t)=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach((t)=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:W).toAttribute(e,s.type);this._$Em=t,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let r=s.getPropertyOptions(i),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:W;this._$Em=i;let n=o.fromAttribute(e,r.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(t,e,s,i=!1,r){if(t!==void 0){let o=this.constructor;if(i===!1&&(r=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??tt)(r,e)||s.useDefault&&s.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:r},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??e??this[t]),r!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,r]of s){let{wrapped:o}=r,n=this[i];o!==!0||this._$AL.has(i)||n===void 0||this.C(i,void 0,r,n)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach((s)=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach((e)=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach((e)=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}}g.elementStyles=[],g.shadowRootOptions={mode:"open"},g[C("elementProperties")]=new Map,g[C("finalized")]=new Map,Mt?.({ReactiveElement:g}),(O.reactiveElementVersions??=[]).push("2.1.2");var j=globalThis,et=(t)=>t,k=j.trustedTypes,st=k?k.createPolicy("lit-html",{createHTML:(t)=>t}):void 0;var f=`lit$${Math.random().toFixed(9).slice(2)}$`,ht="?"+f,Tt=`<${ht}>`,A=document,w=()=>A.createComment(""),P=(t)=>t===null||typeof t!="object"&&typeof t!="function",z=Array.isArray,Ut=(t)=>z(t)||typeof t?.[Symbol.iterator]=="function";var S=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,it=/-->/g,rt=/>/g,v=RegExp(`>|[ 	
\f\r](?:([^\\s"'>=/]+)([ 	
\f\r]*=[ 	
\f\r]*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ot=/'/g,nt=/"/g,lt=/^(?:script|style|textarea|title)$/i,I=(t)=>(e,...s)=>({_$litType$:t,strings:e,values:s}),d=I(1),jt=I(2),zt=I(3),b=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),at=new WeakMap,y=A.createTreeWalker(A,129);function ct(t,e){if(!z(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return st!==void 0?st.createHTML(e):e}var Ht=(t,e)=>{let s=t.length-1,i=[],r,o=e===2?"<svg>":e===3?"<math>":"",n=S;for(let a=0;a<s;a++){let l=t[a],_,h,p=-1,u=0;for(;u<l.length&&(n.lastIndex=u,h=n.exec(l),h!==null);)u=n.lastIndex,n===S?h[1]==="!--"?n=it:h[1]!==void 0?n=rt:h[2]!==void 0?(lt.test(h[2])&&(r=RegExp("</"+h[2],"g")),n=v):h[3]!==void 0&&(n=v):n===v?h[0]===">"?(n=r??S,p=-1):h[1]===void 0?p=-2:(p=n.lastIndex-h[2].length,_=h[1],n=h[3]===void 0?v:h[3]==='"'?nt:ot):n===nt||n===ot?n=v:n===it||n===rt?n=S:(n=v,r=void 0);let m=n===v&&t[a+1].startsWith("/>")?" ":"";o+=n===S?l+Tt:p>=0?(i.push(_),l.slice(0,p)+"$lit$"+l.slice(p)+f+m):l+f+(p===-2?a:m)}return[ct(t,o+(t[s]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]};class R{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let r=0,o=0,n=t.length-1,a=this.parts,[l,_]=Ht(t,e);if(this.el=R.createElement(l,s),y.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=y.nextNode())!==null&&a.length<n;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith("$lit$")){let p=_[o++],u=i.getAttribute(h).split(f),m=/([.?@])?(.*)/.exec(p);a.push({type:1,index:r,name:m[2],strings:u,ctor:m[1]==="."?pt:m[1]==="?"?ut:m[1]==="@"?mt:T}),i.removeAttribute(h)}else h.startsWith(f)&&(a.push({type:6,index:r}),i.removeAttribute(h));if(lt.test(i.tagName)){let h=i.textContent.split(f),p=h.length-1;if(p>0){i.textContent=k?k.emptyScript:"";for(let u=0;u<p;u++)i.append(h[u],w()),y.nextNode(),a.push({type:2,index:++r});i.append(h[p],w())}}}else if(i.nodeType===8)if(i.data===ht)a.push({type:2,index:r});else{let h=-1;for(;(h=i.data.indexOf(f,h+1))!==-1;)a.push({type:7,index:r}),h+=f.length-1}r++}}static createElement(t,e){let s=A.createElement("template");return s.innerHTML=t,s}}function E(t,e,s=t,i){if(e===b)return e;let r=i!==void 0?s._$Co?.[i]:s._$Cl,o=P(e)?void 0:e._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(t),r._$AT(t,s,i)),i!==void 0?(s._$Co??=[])[i]=r:s._$Cl=r),r!==void 0&&(e=E(t,r._$AS(t,e.values),r,i)),e}class dt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??A).importNode(e,!0);y.currentNode=i;let r=y.nextNode(),o=0,n=0,a=s[0];for(;a!==void 0;){if(o===a.index){let l;a.type===2?l=new M(r,r.nextSibling,this,t):a.type===1?l=new a.ctor(r,a.name,a.strings,this,t):a.type===6&&(l=new gt(r,this,t)),this._$AV.push(l),a=s[++n]}o!==a?.index&&(r=y.nextNode(),o++)}return y.currentNode=A,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class M{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=E(this,t,e),P(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==b&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ut(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&P(this._$AH)?this._$AA.nextSibling.data=t:this.T(A.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=R.createElement(ct(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let r=new dt(i,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(t){let e=at.get(t.strings);return e===void 0&&at.set(t.strings,e=new R(t)),e}k(t){z(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let r of t)i===e.length?e.push(s=new M(this.O(w()),this.O(w()),this,this.options)):s=e[i],s._$AI(r),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=et(t).nextSibling;et(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class T{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,r){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(t,e=this,s,i){let r=this.strings,o=!1;if(r===void 0)t=E(this,t,e,0),o=!P(t)||t!==this._$AH&&t!==b,o&&(this._$AH=t);else{let n=t,a,l;for(t=r[0],a=0;a<r.length-1;a++)l=E(this,n[s+a],e,a),l===b&&(l=this._$AH[a]),o||=!P(l)||l!==this._$AH[a],l===c?t=c:t!==c&&(t+=(l??"")+r[a+1]),this._$AH[a]=l}o&&!i&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class pt extends T{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}}class ut extends T{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}}class mt extends T{constructor(t,e,s,i,r){super(t,e,s,i,r),this.type=5}_$AI(t,e=this){if((t=E(this,t,e,0)??c)===b)return;let s=this._$AH,i=t===c&&s!==c||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,r=t!==c&&(s===c||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class gt{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){E(this,t)}}var Nt=j.litHtmlPolyfillSupport;Nt?.(R,M),(j.litHtmlVersions??=[]).push("3.3.3");var ft=(t,e,s)=>{let i=s?.renderBefore??e,r=i._$litPart$;if(r===void 0){let o=s?.renderBefore??null;i._$litPart$=r=new M(e.insertBefore(w(),o),o,void 0,s??{})}return r._$AI(t),r};var F=globalThis;class x extends g{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=ft(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return b}}x._$litElement$=!0,x.finalized=!0,F.litElementHydrateSupport?.({LitElement:x});var Ot=F.litElementPolyfillSupport;Ot?.({LitElement:x});(F.litElementVersions??=[]).push("4.2.2");function V(t){if(t==="under")return"#4caf50";if(t==="over")return"#ffb300";if(t==="in_progress")return"#42a5f5";return"#e0e0e0"}function q(t){if(t===!0)return"#ffb300";if(t===!1)return"#42a5f5";return"#e0e0e0"}function $t(t,e=1){let s=Math.abs(t).toFixed(e);if(t>0)return`+${s}`;if(t<0)return`−${s}`;return s}function K(t,e,s,i,r=8){if(t.length===0)return{path:"",min:0,max:0};let o=t.map((u)=>u.weight),n=i?.min??Math.min(...o),a=i?.max??Math.max(...o),l=a-n||1,_=e-r*2,h=s-r*2;return{path:t.map((u,m)=>{let At=r+(t.length===1?_/2:m/(t.length-1)*_),bt=r+(a-u.weight)/l*h;return`${m===0?"M":"L"}${At.toFixed(1)},${bt.toFixed(1)}`}).join(" "),min:n,max:a}}function _t(t,e){let s=[...t,...e].map((i)=>i.weight);if(s.length===0)return{min:0,max:1};return{min:Math.min(...s),max:Math.max(...s)}}function vt(t){if(!t||t.formula_now===null)return null;return t.current<=t.formula_now}class yt extends x{constructor(){super(...arguments);this._config={type:"custom:fitness-progress-card"};this._data=null;this._error=null}static version="0.1.0";static get properties(){return{hass:{attribute:!1},_data:{state:!0},_error:{state:!0}}}setConfig(t){this._config=t}getConfig(){return this._config}connectedCallback(){super.connectedCallback(),this._load()}disconnectedCallback(){super.disconnectedCallback()}updated(t){if(t.has("hass")&&this.hass&&!this._data)this._load()}getCardSize(){return 8}static getStubConfig(){return{type:"custom:fitness-progress-card"}}async _load(){if(!this.hass)return;try{this._data=await this.hass.callWS({type:"fitness_log/progress"}),this._error=null}catch(t){this._error=t instanceof Error?t.message:"Could not load fitness progress"}}render(){if(this._error)return d`<div class="msg">${this._error}</div>`;if(!this._data)return d`<div class="msg">Loading…</div>`;let t=this._data,e=t.projection;return d`
      <ha-card>
        ${this._weightHero(e)}
        ${this._todayRow(t)}
        ${this._weightChart(e)}
        ${this._last7(t)}
        ${this._heatmap(t)}
      </ha-card>
    `}_weightHero(t){if(!t)return d`<div class="hero muted">No weigh-ins yet</div>`;let e=t.remaining===null?c:d`<span> · ${t.remaining.toFixed(1)} lb to go</span>`,s=vt(t),i=s===null?c:d`<div class="sub ${s?"good":"amber"}">
            ${s?"Ahead of":"Behind"} the formula
            ${t.formula_now!==null?` (${t.formula_now.toFixed(1)} lb)`:""}
          </div>`;return d`
      <div class="hero">
        <div class="weight">${t.current.toFixed(1)} <span>lb</span></div>
        <div class="sub">
          ${$t(t.change)} lb from ${t.start.toFixed(1)}${e}
        </div>
        ${i}
      </div>
    `}_todayRow(t){let{calorie_budget:e,calories:s}=t,i=s===null?"":s<=e?"good":"amber";return d`
      <div class="today">
        <div>
          <div class="label">Calories</div>
          <div class="num ${i}">${s??"—"} <span>/ ${e}</span></div>
        </div>
        <div>
          <div class="label">Protein</div>
          <div class="num">${t.protein_g??"—"} <span>/ ${t.protein_goal} g</span></div>
        </div>
        <div>
          <div class="label">Fiber</div>
          <div class="num">${t.fiber_g??"—"} <span>g</span></div>
        </div>
      </div>
    `}_weightChart(t){if(!t||t.actual.length===0)return d`${c}`;let e=320,s=120,i=_t(t.actual,t.formula),r=K(t.actual,e,s,i).path,o=K(t.formula,e,s,i).path;return d`
      <div class="chart">
        <div class="label">Weight</div>
        <svg viewBox="0 0 ${e} ${s}" role="img" aria-label="Weight history">
          ${o?d`<path d=${o} fill="none" stroke=${q(!1)} stroke-dasharray="4 3" stroke-width="2"></path>`:c}
          <path d=${r} fill="none" stroke=${V("under")} stroke-width="2.5"></path>
        </svg>
      </div>
    `}_last7(t){let e=Math.max(t.calorie_budget,...t.last7.map((s)=>s.calories??0),1);return d`
      <div class="bars">
        <div class="label">Last 7 days</div>
        <div class="bar-row">
          ${t.last7.map((s)=>{let i=s.calories===null?4:Math.max(8,s.calories/e*72);return d`<div class="bar" title=${s.date}>
              <div class="fill" style="height:${i}px;background:${q(s.over)}"></div>
              <div class="dow">${kt(s.date)}</div>
            </div>`})}
        </div>
      </div>
    `}_heatmap(t){return d`
      <div class="heat">
        <div class="label">Meal tracking</div>
        <div class="heat-grid">
          ${t.heatmap.map((e)=>d`<div
                class="cell"
                style="background:${V(e.status)}"
                title=${`${e.date} ${e.calories??""}`}
              ></div>`)}
        </div>
      </div>
    `}static styles=B`
    ha-card {
      padding: 16px;
      background: var(--card-background-color, #fff);
    }
    .msg {
      padding: 16px;
      color: var(--secondary-text-color);
    }
    .hero {
      margin-bottom: 12px;
    }
    .weight {
      font-size: 2rem;
      font-weight: 600;
      line-height: 1.1;
    }
    .weight span,
    .num span {
      font-size: 0.9rem;
      font-weight: 400;
      color: var(--secondary-text-color);
    }
    .sub {
      color: var(--secondary-text-color);
      margin-top: 4px;
    }
    .good {
      color: #2e7d32;
    }
    .amber {
      color: #f9a825;
    }
    .today {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 12px 0;
    }
    .label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      margin-bottom: 4px;
    }
    .num {
      font-size: 1.15rem;
      font-weight: 600;
    }
    .chart svg {
      width: 100%;
      height: 120px;
    }
    .bar-row {
      display: flex;
      align-items: flex-end;
      gap: 6px;
      height: 88px;
    }
    .bar {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
    }
    .fill {
      width: 100%;
      border-radius: 4px 4px 0 0;
      min-height: 4px;
    }
    .dow {
      font-size: 0.7rem;
      margin-top: 4px;
      color: var(--secondary-text-color);
    }
    .heat {
      margin-top: 12px;
    }
    .heat-grid {
      display: grid;
      grid-template-columns: repeat(14, 1fr);
      gap: 3px;
    }
    .cell {
      aspect-ratio: 1;
      border-radius: 2px;
    }
  `}function kt(t){let e=new Date(`${t}T12:00:00`);return["S","M","T","W","T","F","S"][e.getDay()]??""}customElements.define("fitness-progress-card",yt);var Y=window;Y.customCards=Y.customCards??[];Y.customCards.push({type:"fitness-progress-card",name:"Fitness Progress",description:"Weight, calories, heatmap, and last 7 days for Fitness Log."});
