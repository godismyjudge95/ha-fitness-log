var O=globalThis,B=O.ShadowRoot&&(O.ShadyCSS===void 0||O.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,q=Symbol(),tt=new WeakMap;class H{constructor(t,e,s){if(this._$cssResult$=!0,s!==q)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(B&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=tt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&tt.set(e,t))}return t}toString(){return this.cssText}}var et=(t)=>new H(typeof t=="string"?t:t+"",void 0,q),E=(t,...e)=>{let s=t.length===1?t[0]:e.reduce((i,r,o)=>i+((n)=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+t[o+1],t[0]);return new H(s,t,q)},st=(t,e)=>{if(B)t.adoptedStyleSheets=e.map((s)=>s instanceof CSSStyleSheet?s:s.styleSheet);else for(let s of e){let i=document.createElement("style"),r=O.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=s.cssText,t.appendChild(i)}},V=B?(t)=>t:(t)=>t instanceof CSSStyleSheet?((e)=>{let s="";for(let i of e.cssRules)s+=i.cssText;return et(s)})(t):t;var{is:Rt,defineProperty:Nt,getOwnPropertyDescriptor:Ut,getOwnPropertyNames:Lt,getOwnPropertySymbols:Ot,getPrototypeOf:Bt}=Object,W=globalThis,it=W.trustedTypes,Ht=it?it.emptyScript:"",Wt=W.reactiveElementPolyfillSupport,C=(t,e)=>t,Y={toAttribute(t,e){switch(e){case Boolean:t=t?Ht:null;break;case Object:case Array:t=t==null?t:JSON.stringify(t)}return t},fromAttribute(t,e){let s=t;switch(e){case Boolean:s=t!==null;break;case Number:s=t===null?null:Number(t);break;case Object:case Array:try{s=JSON.parse(t)}catch(i){s=null}}return s}},ot=(t,e)=>!Rt(t,e),rt={attribute:!0,type:String,converter:Y,reflect:!1,useDefault:!1,hasChanged:ot};Symbol.metadata??=Symbol("metadata"),W.litPropertyMetadata??=new WeakMap;class m extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=rt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Nt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:r}=Ut(this.prototype,t)??{get(){return this[e]},set(o){this[e]=o}};return{get:i,set(o){let n=i?.call(this);r?.call(this,o),this.requestUpdate(t,n,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??rt}static _$Ei(){if(this.hasOwnProperty(C("elementProperties")))return;let t=Bt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(C("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(C("properties"))){let e=this.properties,s=[...Lt(e),...Ot(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(V(i))}else t!==void 0&&e.push(V(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((t)=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((t)=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return st(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((t)=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach((t)=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:Y).toAttribute(e,s.type);this._$Em=t,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let r=s.getPropertyOptions(i),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:Y;this._$Em=i;let n=o.fromAttribute(e,r.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(t,e,s,i=!1,r){if(t!==void 0){let o=this.constructor;if(i===!1&&(r=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??ot)(r,e)||s.useDefault&&s.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:r},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??e??this[t]),r!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,r]of s){let{wrapped:o}=r,n=this[i];o!==!0||this._$AL.has(i)||n===void 0||this.C(i,void 0,r,n)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach((s)=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach((e)=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach((e)=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}}m.elementStyles=[],m.shadowRootOptions={mode:"open"},m[C("elementProperties")]=new Map,m[C("finalized")]=new Map,Wt?.({ReactiveElement:m}),(W.reactiveElementVersions??=[]).push("2.1.2");var K=globalThis,nt=(t)=>t,D=K.trustedTypes,at=D?D.createPolicy("lit-html",{createHTML:(t)=>t}):void 0;var _=`lit$${Math.random().toFixed(9).slice(2)}$`,ut="?"+_,Dt=`<${ut}>`,x=document,T=()=>x.createComment(""),M=(t)=>t===null||typeof t!="object"&&typeof t!="function",G=Array.isArray,zt=(t)=>G(t)||typeof t?.[Symbol.iterator]=="function";var P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,lt=/-->/g,ht=/>/g,b=RegExp(`>|[ 	
\f\r](?:([^\\s"'>=/]+)([ 	
\f\r]*=[ 	
\f\r]*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ct=/'/g,dt=/"/g,gt=/^(?:script|style|textarea|title)$/i,J=(t)=>(e,...s)=>({_$litType$:t,strings:e,values:s}),l=J(1),Qt=J(2),Xt=J(3),y=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),pt=new WeakMap,v=x.createTreeWalker(x,129);function ft(t,e){if(!G(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return at!==void 0?at.createHTML(e):e}var Ft=(t,e)=>{let s=t.length-1,i=[],r,o=e===2?"<svg>":e===3?"<math>":"",n=P;for(let a=0;a<s;a++){let h=t[a],g,c,u=-1,p=0;for(;p<h.length&&(n.lastIndex=p,c=n.exec(h),c!==null);)p=n.lastIndex,n===P?c[1]==="!--"?n=lt:c[1]!==void 0?n=ht:c[2]!==void 0?(gt.test(c[2])&&(r=RegExp("</"+c[2],"g")),n=b):c[3]!==void 0&&(n=b):n===b?c[0]===">"?(n=r??P,u=-1):c[1]===void 0?u=-2:(u=n.lastIndex-c[2].length,g=c[1],n=c[3]===void 0?b:c[3]==='"'?dt:ct):n===dt||n===ct?n=b:n===lt||n===ht?n=P:(n=b,r=void 0);let f=n===b&&t[a+1].startsWith("/>")?" ":"";o+=n===P?h+Dt:u>=0?(i.push(g),h.slice(0,u)+"$lit$"+h.slice(u)+_+f):h+_+(u===-2?a:f)}return[ft(t,o+(t[s]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]};class R{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let r=0,o=0,n=t.length-1,a=this.parts,[h,g]=Ft(t,e);if(this.el=R.createElement(h,s),v.currentNode=this.el.content,e===2||e===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=v.nextNode())!==null&&a.length<n;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith("$lit$")){let u=g[o++],p=i.getAttribute(c).split(_),f=/([.?@])?(.*)/.exec(u);a.push({type:1,index:r,name:f[2],strings:p,ctor:f[1]==="."?_t:f[1]==="?"?$t:f[1]==="@"?bt:U}),i.removeAttribute(c)}else c.startsWith(_)&&(a.push({type:6,index:r}),i.removeAttribute(c));if(gt.test(i.tagName)){let c=i.textContent.split(_),u=c.length-1;if(u>0){i.textContent=D?D.emptyScript:"";for(let p=0;p<u;p++)i.append(c[p],T()),v.nextNode(),a.push({type:2,index:++r});i.append(c[u],T())}}}else if(i.nodeType===8)if(i.data===ut)a.push({type:2,index:r});else{let c=-1;for(;(c=i.data.indexOf(_,c+1))!==-1;)a.push({type:7,index:r}),c+=_.length-1}r++}}static createElement(t,e){let s=x.createElement("template");return s.innerHTML=t,s}}function S(t,e,s=t,i){if(e===y)return e;let r=i!==void 0?s._$Co?.[i]:s._$Cl,o=M(e)?void 0:e._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(t),r._$AT(t,s,i)),i!==void 0?(s._$Co??=[])[i]=r:s._$Cl=r),r!==void 0&&(e=S(t,r._$AS(t,e.values),r,i)),e}class mt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??x).importNode(e,!0);v.currentNode=i;let r=v.nextNode(),o=0,n=0,a=s[0];for(;a!==void 0;){if(o===a.index){let h;a.type===2?h=new N(r,r.nextSibling,this,t):a.type===1?h=new a.ctor(r,a.name,a.strings,this,t):a.type===6&&(h=new vt(r,this,t)),this._$AV.push(h),a=s[++n]}o!==a?.index&&(r=v.nextNode(),o++)}return v.currentNode=x,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class N{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=S(this,t,e),M(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==y&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):zt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&M(this._$AH)?this._$AA.nextSibling.data=t:this.T(x.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=R.createElement(ft(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let r=new mt(i,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(t){let e=pt.get(t.strings);return e===void 0&&pt.set(t.strings,e=new R(t)),e}k(t){G(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let r of t)i===e.length?e.push(s=new N(this.O(T()),this.O(T()),this,this.options)):s=e[i],s._$AI(r),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=nt(t).nextSibling;nt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class U{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=d}_$AI(t,e=this,s,i){let r=this.strings,o=!1;if(r===void 0)t=S(this,t,e,0),o=!M(t)||t!==this._$AH&&t!==y,o&&(this._$AH=t);else{let n=t,a,h;for(t=r[0],a=0;a<r.length-1;a++)h=S(this,n[s+a],e,a),h===y&&(h=this._$AH[a]),o||=!M(h)||h!==this._$AH[a],h===d?t=d:t!==d&&(t+=(h??"")+r[a+1]),this._$AH[a]=h}o&&!i&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class _t extends U{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}}class $t extends U{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}}class bt extends U{constructor(t,e,s,i,r){super(t,e,s,i,r),this.type=5}_$AI(t,e=this){if((t=S(this,t,e,0)??d)===y)return;let s=this._$AH,i=t===d&&s!==d||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,r=t!==d&&(s===d||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class vt{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){S(this,t)}}var jt=K.litHtmlPolyfillSupport;jt?.(R,N),(K.litHtmlVersions??=[]).push("3.3.3");var xt=(t,e,s)=>{let i=s?.renderBefore??e,r=i._$litPart$;if(r===void 0){let o=s?.renderBefore??null;i._$litPart$=r=new N(e.insertBefore(T(),o),o,void 0,s??{})}return r._$AI(t),r};var Q=globalThis;class w extends m{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=xt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return y}}w._$litElement$=!0,w.finalized=!0,Q.litElementHydrateSupport?.({LitElement:w});var It=Q.litElementPolyfillSupport;It?.({LitElement:w});(Q.litElementVersions??=[]).push("4.2.2");var z="#f59e0b",k="#3b82f6";var F="#94a3b8";function qt(t){if(t===!0)return"#f59e0b";if(t===!1)return"#3b82f6";return"#2a2a2a"}function yt(t,e=1){let s=Math.abs(t).toFixed(e);if(t>0)return`+${s}`;if(t<0)return`−${s}`;return s}function L(t){return new Date(`${t}T12:00:00`).toLocaleDateString("en-US",{month:"short",day:"numeric"})}function A(t){return new Date(`${t}T12:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}function wt(t,e){if(t===null||e<=0)return 0;return t/e}function At(t){if(!t||t.goal_weight===null)return 0;let e=t.start-t.goal_weight;if(e===0)return 0;return(t.start-t.current)/e}var St={l:40,r:52,t:10,b:22};function kt(t){return new Date(`${t}T12:00:00`).getTime()}function j(t,e,s,i,r,o,n,a=St){if(t.length===0||r===i)return"";let h=e-a.l-a.r,g=s-a.t-a.b,c=n-o||1;return t.map((u,p)=>{let f=a.l+(kt(u.date)-i)/(r-i)*h,I=a.t+(n-u.weight)/c*g;return`${p===0?"M":"L"}${f.toFixed(1)},${I.toFixed(1)}`}).join(" ")}function Et(t){let e=t.flat();if(e.length===0)return{x0:0,x1:1,yMin:0,yMax:1};let s=e.map((a)=>kt(a.date)),i=e.map((a)=>a.weight),r=Math.min(...i),o=Math.max(...i),n=Math.max((o-r)*0.12,2);return{x0:Math.min(...s),x1:Math.max(...s),yMin:r-n,yMax:o+n}}function Ct(t,e,s,i=St){let r=e-i.l-i.r,o=s-i.t-i.b,n=t.find((p)=>p.calorie_budget)?.calorie_budget??1750,a=Math.max(n*1.4,...t.map((p)=>p.calories??0),1),h=t.length>40?1:2,g=Math.max(1,r/t.length-h),c=t.map((p,f)=>{let I=p.calories??0,Z=p.calories===null?0:I/a*o;return{x:i.l+f/t.length*r+h/2,y:i.t+o-Z,w:g,h:Z,color:qt(p.over)}}),u=i.t+o-n/a*o;return{bars:c,budgetY:u,max:a}}function Pt(t){if(!t||t.formula_now===null)return null;return t.current<=t.formula_now}var Tt=E`
  :host {
    --fl-bg: #070707;
    --fl-card: #111111;
    --fl-fg: #fcfcfc;
    --fl-muted: rgba(252, 252, 252, 0.55);
    --fl-faint: rgba(252, 252, 252, 0.36);
    --fl-stroke: rgba(252, 252, 252, 0.12);
    --fl-track: rgba(252, 252, 252, 0.1);
    --fl-hover: rgba(252, 252, 252, 0.08);
    --fl-blue: #3b82f6;
    --fl-orange: #f59e0b;
    --fl-green: #00c972;
    --fl-empty: #2a2a2a;
    --fl-pill: #123d2c;
    --fl-radius: 16px;
    --fl-font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    display: block;
    height: 100%;
    color: var(--fl-fg);
    font-family: var(--fl-font);
    background: var(--fl-bg);
    -webkit-font-smoothing: antialiased;
  }
  :host([light]) {
    --fl-bg: #fcfcfc;
    --fl-card: #fcfcfc;
    --fl-fg: #141414;
    --fl-muted: rgba(20, 20, 20, 0.6);
    --fl-faint: rgba(20, 20, 20, 0.36);
    --fl-stroke: rgba(20, 20, 20, 0.12);
    --fl-track: rgba(20, 20, 20, 0.1);
    --fl-hover: rgba(20, 20, 20, 0.06);
    --fl-empty: #ececec;
    --fl-pill: #d8f5e6;
    --fl-green: #009957;
  }
`;var Vt=[{id:"food",label:"Food"},{id:"weekly",label:"Weekly"},{id:"weigh-ins",label:"Weigh-ins"},{id:"activity",label:"Activity"},{id:"sleep",label:"Sleep"},{id:"workouts",label:"Workouts"}];class Mt extends w{constructor(){super(...arguments);this._config={type:"custom:fitness-progress-card"};this._data=null;this._error=null;this._tab="progress";this._weight="";this._busy=null}static version="0.2.1";static get properties(){return{hass:{attribute:!1},_data:{state:!0},_error:{state:!0},_tab:{state:!0},_weight:{state:!0},_busy:{state:!0}}}setConfig(t){this._config=t}getConfig(){return this._config}connectedCallback(){super.connectedCallback(),this._syncTheme(),this._load()}updated(t){if(t.has("hass")){if(this._syncTheme(),this.hass&&!this._data)this._load()}}getCardSize(){return 16}static getStubConfig(){return{type:"custom:fitness-progress-card"}}_syncTheme(){this.toggleAttribute("light",this.hass?.themes?.darkMode===!1)}async _load(){if(!this.hass)return;try{if(this._data=await this.hass.callWS({type:"fitness_log/progress"}),this._error=null,!this._weight){let t=this.hass.states["input_number.fitness_weight"],e=t?Number(t.state):NaN,s=this._data.projection?.current,i=Number.isFinite(e)?e:s;if(i!==void 0)this._weight=i.toFixed(1)}}catch(t){this._error=t instanceof Error?t.message:"Could not load fitness progress"}}render(){if(this._error)return l`<div class="page"><div class="msg">${this._error}</div></div>`;if(!this._data)return l`<div class="page"><div class="msg">Loading…</div></div>`;return l`
      <div class="page">
        <header>
          <h1>Fitness</h1>
          <a class="chat" href="https://grok.bot" target="_blank" rel="noreferrer">Chat with Fitness Bot</a>
        </header>
        <nav class="tabs" role="tablist">
          <button class=${this._tab==="progress"?"on":""} @click=${()=>this._tab="progress"}>
            Progress
          </button>
          <button class=${this._tab==="ideas"?"on":""} @click=${()=>this._tab="ideas"}>
            Food Ideas
          </button>
        </nav>
        ${this._tab==="progress"?this._progress(this._data):this._tab==="ideas"?this._ideas(this._data):this._logs(this._data)}
      </div>
    `}_progress(t){return l`
      ${this._hero(t.projection)}
      <h2>Latest · ${A(t.date)}</h2>
      <div class="metrics">
        ${this._metric("Calories",t.calories,t.calorie_budget,"",t.calories===null?"":t.calories>t.calorie_budget?`${(t.calories-t.calorie_budget).toLocaleString()} over`:`${(t.calorie_budget-t.calories).toLocaleString()} under`,t.calories!==null&&t.calories>t.calorie_budget?z:k)}
        ${this._metric("Protein",t.protein_g,t.protein_goal," g",t.protein_g===null?t.fiber_g!==null?`${t.fiber_g} g fiber`:"":`${Math.max(t.protein_goal-t.protein_g,0)} g to go${t.fiber_g!==null?` · ${t.fiber_g} g fiber`:""}`,k)}
      </div>
      <div class="charts">
        ${this._weightChart(t.projection)}
        ${this._calorieChart(t)}
      </div>
      ${this._heatmap(t)}
      ${this._quickLog(t)}
      <nav class="logs" aria-label="Logs">
        ${Vt.map((e)=>l`<button @click=${()=>this._tab=e.id}>${e.label}</button>`)}
      </nav>
    `}_hero(t){if(!t)return l`<section class="card hero">
        <div class="hero-copy">
          <div class="kicker">Current weight</div>
          <div class="weight">— <span>lbs</span></div>
          <div class="sub">No weigh-ins yet. Save a weight below.</div>
        </div>
      </section>`;let e=At(t),s=t.remaining===null?"":` · ${t.remaining.toFixed(1)} to go`,i=t.goal_weight===null?"":` · goal ${t.goal_weight}`,r=Pt(t);return l`
      <section class="card hero">
        ${this._ring(e,k)}
        <div class="hero-copy">
          <div class="kicker">Current weight · ${L(t.current_date)}</div>
          <div class="weight-row">
            <div class="weight">${t.current.toFixed(1)} <span>lbs</span></div>
            <span class="pill ${t.change<=0?"good":""}">${yt(t.change)} lbs</span>
          </div>
          <div class="sub">From ${t.start.toFixed(1)}${i}${s}</div>
          ${r===null?d:l`<div class="sub ${r?"good-text":"amber-text"}">
                ${r?"Ahead of":"Behind"} the formula
                ${t.formula_now!==null?` (${t.formula_now.toFixed(1)} lb)`:""}
              </div>`}
        </div>
      </section>
    `}_metric(t,e,s,i,r,o){let n=wt(e,s),a=e===null?"—":Math.round(e).toLocaleString(),h=e===null?"":`${Math.round(n*100)}%`;return l`
      <section class="card metric">
        ${this._ring(n,o,h)}
        <div>
          <div class="kicker">${t}</div>
          <div class="num">${a} <span>/ ${s.toLocaleString()}${i}</span></div>
          ${r?l`<div class="sub">${r}</div>`:d}
        </div>
      </section>
    `}_ring(t,e,s=""){let r=2*Math.PI*15.5,o=Math.max(0,Math.min(1,t));return l`
      <svg class="ring" viewBox="0 0 36 36" aria-hidden="true">
        <circle class="track" cx="18" cy="18" r=${15.5}></circle>
        ${o>0?l`<circle
              class="value"
              cx="18"
              cy="18"
              r=${15.5}
              stroke=${e}
              stroke-dasharray=${`${(o*r).toFixed(2)} ${r.toFixed(2)}`}
              transform="rotate(-90 18 18)"
            ></circle>`:d}
        ${s?l`<text x="18" y="20.2" text-anchor="middle">${s}</text>`:d}
      </svg>
    `}_weightChart(t){if(!t||t.actual.length===0)return l`<section class="card chart-card">
        <div class="chart-title">Weight projection</div>
        <div class="empty">Save a weigh-in to draw the line.</div>
      </section>`;let i=Et([t.actual,t.formula,t.burn]),r=j(t.actual,520,220,i.x0,i.x1,i.yMin,i.yMax),o=j(t.formula,520,220,i.x0,i.x1,i.yMin,i.yMax),n=j(t.burn,520,220,i.x0,i.x1,i.yMin,i.yMax),a=Math.round(i.yMax),h=Math.round(i.yMin),g=t.goal_date?L(t.goal_date):"";return l`
      <section class="card chart-card">
        <div class="chart-title">Weight projection</div>
        <div class="legend">
          <span><i class="swatch" style="background:${k}"></i> Weight</span>
          <span><i class="swatch" style="background:${z}"></i> Your actual burn</span>
          <span><i class="swatch dash" style="background:${F}"></i> Formula burn</span>
        </div>
        <svg viewBox="0 0 ${520} ${220}" role="img" aria-label="Weight projection">
          <text class="axis" x="8" y="18">${a} lbs</text>
          <text class="axis" x="8" y="${192}">${h} lbs</text>
          ${g?l`<text class="axis end" x="${512}" y="${212}">${g}</text>`:d}
          ${o?l`<path d=${o} fill="none" stroke=${F} stroke-dasharray="4 4" stroke-width="2"></path>`:d}
          ${n?l`<path d=${n} fill="none" stroke=${z} stroke-width="2"></path>`:d}
          <path d=${r} fill="none" stroke=${k} stroke-width="2.4"></path>
        </svg>
      </section>
    `}_calorieChart(t){let i=t.calories_series;if(i.every((h)=>h.calories===null))return l`<section class="card chart-card">
        <div class="chart-title">Net calories</div>
        <div class="empty">No food totals yet.</div>
      </section>`;let{bars:r,budgetY:o,max:n}=Ct(i,520,220),a=t.calorie_budget;return l`
      <section class="card chart-card">
        <div class="chart-title">Net calories</div>
        <svg viewBox="0 0 ${520} ${220}" role="img" aria-label="Net calories">
          <text class="axis" x="8" y="18">${Math.round(n).toLocaleString()} cal</text>
          <text class="axis" x="8" y="${o+4}">${a.toLocaleString()}</text>
          <line
            x1="40"
            x2="${468}"
            y1=${o}
            y2=${o}
            stroke=${F}
            stroke-dasharray="3 4"
          ></line>
          ${r.map((h)=>l`<rect
                x=${h.x.toFixed(1)}
                y=${h.y.toFixed(1)}
                width=${h.w.toFixed(1)}
                height=${Math.max(h.h,0).toFixed(1)}
                fill=${h.color}
                rx="1"
              ></rect>`)}
        </svg>
      </section>
    `}_heatmap(t){let e=t.meals,s=e.total===0?"No meal days yet":`${e.tracked} of ${e.total} days · ${e.streak}-day streak · best ${e.best}`;return l`
      <section class="card heat-card">
        <div class="chart-title">Meal tracking</div>
        <div class="sub">${s}</div>
        <div class="heat-grid">
          ${t.heatmap.map((i)=>l`<div class="cell ${i.status}" title=${`${i.date} ${i.calories??""}`}></div>`)}
        </div>
      </section>
    `}_quickLog(t){return l`
      <section class="card quick">
        <div class="chart-title">Quick log</div>
        <div class="actions">
          <button ?disabled=${this._busy!==null} @click=${()=>this._run("script.fitness_tap_sleep")}>
            Sleep
          </button>
          <button ?disabled=${this._busy!==null} @click=${()=>this._run("script.fitness_tap_water")}>
            Water${t.water?" · done":""}
          </button>
          <button ?disabled=${this._busy!==null} @click=${()=>this._run("script.fitness_tap_quiet")}>
            Quiet${t.quiet_min?` · ${t.quiet_min} min`:""}
          </button>
        </div>
        <div class="weight-log">
          <label>
            Weight
            <input
              type="number"
              step="0.1"
              .value=${this._weight}
              @input=${(e)=>{this._weight=e.target.value}}
            />
          </label>
          <button class="save" ?disabled=${this._busy!==null} @click=${this._saveWeight}>
            Save weight
          </button>
        </div>
        ${this._busy==="ok"?l`<div class="sub good-text">Saved</div>`:d}
        ${this._busy&&this._busy!=="ok"&&this._busy!=="busy"?l`<div class="sub amber-text">${this._busy}</div>`:d}
      </section>
    `}_ideas(t){let e=t.ideas.markdown.trim();return l`
      <section class="card ideas">
        <div class="chart-title">Food ideas</div>
        ${t.ideas.updated?l`<div class="sub">${t.ideas.updated}</div>`:d}
        ${e?this._markdown(e):l`<div class="empty">Fitness Bot has not sent ideas yet.</div>`}
      </section>
    `}_logs(t){let e=l`<button class="back" @click=${()=>this._tab="progress"}>Progress</button>`;if(this._tab==="food")return l`${e}${this._foodTable(t.food)}`;if(this._tab==="weekly")return l`${e}${this._weeklyTable(t.weekly)}`;if(this._tab==="weigh-ins")return l`${e}${this._weighTable(t.weigh_ins)}`;if(this._tab==="activity")return l`${e}${this._activityTable(t.activity)}`;if(this._tab==="sleep")return l`${e}${this._sleepTable(t.sleep)}`;return l`${e}${this._workoutTable(t.workouts)}`}_foodTable(t){return this._table("Food",["Date","Calories","Protein","Fiber"],t,(e)=>[A(e.date),e.calories===null?"—":String(e.calories),e.protein_g===null?"—":`${e.protein_g} g`,e.fiber_g===null?"—":`${e.fiber_g} g`],(e)=>e.under===!1?"over":"")}_weeklyTable(t){return this._table("Weekly",["Week","Days","Calories","Protein","Under"],t,(e)=>[`${L(e.start)} – ${L(e.end)}`,String(e.days),String(e.calories),`${e.protein_g} g`,`${e.days_under}/${e.days}`])}_weighTable(t){return this._table("Weigh-ins",["Date","Weight","Notes"],t,(e)=>[A(e.date),`${e.weight_lbs} lb`,e.notes||""])}_activityTable(t){return this._table("Activity",["Date","Steps"],t,(e)=>[A(e.date),e.steps.toLocaleString()])}_sleepTable(t){return this._table("Sleep",["Date","Hours","Band"],t,(e)=>[A(e.date),e.hours===null?"—":String(e.hours),e.band||""])}_workoutTable(t){return this._table("Workouts",["Date","Done","Note"],t,(e)=>[e.date?A(e.date):"—",e.done?"yes":"no",e.note||""])}_table(t,e,s,i,r=()=>""){return l`
      <section class="card table-card">
        <div class="chart-title">${t}</div>
        ${s.length===0?l`<div class="empty">Nothing here yet.</div>`:l`<table>
              <thead>
                <tr>
                  ${e.map((o)=>l`<th>${o}</th>`)}
                </tr>
              </thead>
              <tbody>
                ${s.map((o)=>l`<tr class=${r(o)}>
                    ${i(o).map((n)=>l`<td>${n}</td>`)}
                  </tr>`)}
              </tbody>
            </table>`}
      </section>
    `}_markdown(t){return l`<div class="md">
      ${t.split(`
`).map((e)=>{if(e.startsWith("## "))return l`<h3>${e.slice(3)}</h3>`;if(e.startsWith("# "))return l`<h3>${e.slice(2)}</h3>`;if(e.startsWith("- "))return l`<li>${e.slice(2)}</li>`;if(!e.trim())return l`<div class="md-gap"></div>`;return l`<p>${e}</p>`})}
    </div>`}async _run(t){if(!this.hass)return;this._busy="busy";try{let[,e]=t.split(".");await this.hass.callService("script",e),await this._load(),this._busy="ok"}catch(e){this._busy=e instanceof Error?e.message:"Tap failed"}}async _saveWeight(){if(!this.hass)return;let t=Number(this._weight);if(!Number.isFinite(t)||t<=0){this._busy="Enter a weight";return}this._busy="busy";try{await this.hass.callService("input_number","set_value",{entity_id:"input_number.fitness_weight",value:t}),await this.hass.callService("script","fitness_log_weight"),await this._load(),this._busy="ok"}catch(e){this._busy=e instanceof Error?e.message:"Save failed"}}static styles=[Tt,E`
      .page {
        box-sizing: border-box;
        min-height: 100%;
        max-width: 1080px;
        margin: 0 auto;
        padding: 20px 20px 48px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 8px;
      }
      h1 {
        margin: 0;
        font-size: 32px;
        font-weight: 700;
        letter-spacing: -0.04em;
      }
      h2 {
        margin: 28px 0 12px;
        font-size: 22px;
        font-weight: 700;
        letter-spacing: -0.03em;
      }
      .chat,
      .logs button,
      .back,
      .actions button,
      .save,
      .tabs button {
        font: inherit;
        cursor: pointer;
      }
      .chat {
        display: inline-flex;
        align-items: center;
        height: 32px;
        padding: 0 14px;
        border-radius: 999px;
        background: var(--fl-fg);
        color: var(--fl-bg);
        text-decoration: none;
        font-size: 13px;
        font-weight: 500;
      }
      .tabs {
        display: flex;
        gap: 16px;
        border-bottom: 1px solid var(--fl-stroke);
        margin-bottom: 16px;
      }
      .tabs button {
        margin: 0;
        padding: 8px 0 10px;
        border: 0;
        background: none;
        color: var(--fl-muted);
        font-size: 14px;
      }
      .tabs button.on {
        color: var(--fl-fg);
        box-shadow: inset 0 -2px 0 var(--fl-fg);
      }
      .card {
        box-sizing: border-box;
        border: 1px solid var(--fl-stroke);
        border-radius: var(--fl-radius);
        background: var(--fl-card);
        padding: 16px 18px;
      }
      .hero,
      .metric {
        display: flex;
        align-items: center;
        gap: 18px;
      }
      .hero {
        padding: 20px 22px;
      }
      .metrics,
      .charts {
        display: grid;
        gap: 12px;
      }
      .metrics {
        grid-template-columns: 1fr 1fr;
      }
      .charts {
        grid-template-columns: 1fr 1fr;
        margin-top: 12px;
      }
      .kicker {
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--fl-muted);
        margin-bottom: 4px;
      }
      .weight-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .weight {
        font-size: 40px;
        font-weight: 700;
        letter-spacing: -0.04em;
        line-height: 1;
      }
      .weight span,
      .num span {
        font-size: 15px;
        font-weight: 500;
        color: var(--fl-muted);
      }
      .num {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.03em;
      }
      .sub {
        margin-top: 6px;
        color: var(--fl-muted);
        font-size: 13px;
      }
      .pill {
        display: inline-flex;
        align-items: center;
        height: 22px;
        padding: 0 8px;
        border-radius: 999px;
        background: var(--fl-hover);
        font-size: 12px;
        font-weight: 600;
      }
      .pill.good {
        background: var(--fl-pill);
        color: var(--fl-green);
      }
      .good-text {
        color: var(--fl-green);
      }
      .amber-text {
        color: var(--fl-orange);
      }
      .ring {
        width: 72px;
        height: 72px;
        flex: 0 0 auto;
      }
      .hero .ring {
        width: 88px;
        height: 88px;
      }
      .ring .track {
        fill: none;
        stroke: var(--fl-track);
        stroke-width: 3;
      }
      .ring .value {
        fill: none;
        stroke-width: 3;
        stroke-linecap: round;
      }
      .ring text {
        fill: var(--fl-fg);
        font-size: 7px;
        font-weight: 700;
      }
      .chart-title {
        font-size: 15px;
        font-weight: 650;
        margin-bottom: 8px;
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        font-size: 12px;
        color: var(--fl-muted);
        margin-bottom: 8px;
      }
      .swatch {
        display: inline-block;
        width: 14px;
        height: 3px;
        margin-right: 6px;
        vertical-align: middle;
        border-radius: 2px;
      }
      svg {
        display: block;
        width: 100%;
        height: auto;
      }
      .axis {
        fill: var(--fl-faint);
        font-size: 11px;
      }
      .axis.end {
        text-anchor: end;
      }
      .heat-card,
      .quick,
      .ideas,
      .table-card {
        margin-top: 12px;
      }
      .heat-grid {
        display: grid;
        grid-template-columns: repeat(14, minmax(0, 1fr));
        grid-auto-rows: 16px;
        gap: 4px;
        margin-top: 10px;
      }
      .cell {
        width: 100%;
        height: 16px;
        border-radius: 3px;
        background: var(--fl-empty);
      }
      .cell.under {
        background: var(--fl-green);
      }
      .cell.over {
        background: var(--fl-orange);
      }
      .cell.in_progress {
        background: var(--fl-blue);
      }
      .actions,
      .logs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .logs {
        margin-top: 16px;
      }
      .actions button,
      .logs button,
      .back,
      .save {
        height: 36px;
        padding: 0 14px;
        border: 1px solid var(--fl-stroke);
        border-radius: 12px;
        background: var(--fl-card);
        color: var(--fl-fg);
      }
      .actions button:hover,
      .logs button:hover,
      .back:hover {
        background: var(--fl-hover);
      }
      .save {
        background: var(--fl-fg);
        color: var(--fl-bg);
        border: 0;
      }
      .weight-log {
        display: flex;
        gap: 8px;
        align-items: end;
        margin-top: 12px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
        color: var(--fl-muted);
        flex: 1;
      }
      input {
        height: 36px;
        padding: 0 10px;
        border: 1px solid var(--fl-stroke);
        border-radius: 12px;
        background: transparent;
        color: var(--fl-fg);
        font: inherit;
      }
      .empty,
      .msg {
        color: var(--fl-muted);
        padding: 12px 0;
      }
      .back {
        margin-bottom: 12px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }
      th,
      td {
        text-align: left;
        padding: 8px 6px;
        border-bottom: 1px solid var(--fl-stroke);
      }
      th {
        color: var(--fl-muted);
        font-weight: 500;
      }
      tr.over td:nth-child(2) {
        color: var(--fl-orange);
      }
      .md h3 {
        margin: 16px 0 8px;
        font-size: 18px;
      }
      .md p,
      .md li {
        margin: 0 0 6px;
        line-height: 1.45;
      }
      .md li {
        margin-left: 18px;
      }
      .md-gap {
        height: 8px;
      }
      @media (max-width: 760px) {
        .metrics,
        .charts {
          grid-template-columns: 1fr;
        }
        h1 {
          font-size: 26px;
        }
        .weight {
          font-size: 32px;
        }
      }
    `]}customElements.define("fitness-progress-card",Mt);var X=window;X.customCards=X.customCards??[];X.customCards.push({type:"fitness-progress-card",name:"Fitness Progress",description:"Daniel's fitness progress page inside Home Assistant."});
