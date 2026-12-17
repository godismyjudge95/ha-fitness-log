var q=globalThis,V=q.ShadowRoot&&(q.ShadyCSS===void 0||q.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,tt=Symbol(),ht=new WeakMap;class Y{constructor(t,e,s){if(this._$cssResult$=!0,s!==tt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(V&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=ht.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&ht.set(e,t))}return t}toString(){return this.cssText}}var pt=(t)=>new Y(typeof t=="string"?t:t+"",void 0,tt),R=(t,...e)=>{let s=t.length===1?t[0]:e.reduce((i,r,n)=>i+((a)=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+t[n+1],t[0]);return new Y(s,t,tt)},ut=(t,e)=>{if(V)t.adoptedStyleSheets=e.map((s)=>s instanceof CSSStyleSheet?s:s.styleSheet);else for(let s of e){let i=document.createElement("style"),r=q.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=s.cssText,t.appendChild(i)}},et=V?(t)=>t:(t)=>t instanceof CSSStyleSheet?((e)=>{let s="";for(let i of e.cssRules)s+=i.cssText;return pt(s)})(t):t;var{is:Qt,defineProperty:Xt,getOwnPropertyDescriptor:Zt,getOwnPropertyNames:te,getOwnPropertySymbols:ee,getPrototypeOf:se}=Object,K=globalThis,gt=K.trustedTypes,ie=gt?gt.emptyScript:"",re=K.reactiveElementPolyfillSupport,L=(t,e)=>t,st={toAttribute(t,e){switch(e){case Boolean:t=t?ie:null;break;case Object:case Array:t=t==null?t:JSON.stringify(t)}return t},fromAttribute(t,e){let s=t;switch(e){case Boolean:s=t!==null;break;case Number:s=t===null?null:Number(t);break;case Object:case Array:try{s=JSON.parse(t)}catch(i){s=null}}return s}},mt=(t,e)=>!Qt(t,e),ft={attribute:!0,type:String,converter:st,reflect:!1,useDefault:!1,hasChanged:mt};Symbol.metadata??=Symbol("metadata"),K.litPropertyMetadata??=new WeakMap;class y extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=ft){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Xt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:r}=Zt(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:i,set(n){let a=i?.call(this);r?.call(this,n),this.requestUpdate(t,a,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??ft}static _$Ei(){if(this.hasOwnProperty(L("elementProperties")))return;let t=se(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(L("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(L("properties"))){let e=this.properties,s=[...te(e),...ee(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(et(i))}else t!==void 0&&e.push(et(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((t)=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((t)=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ut(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((t)=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach((t)=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:st).toAttribute(e,s.type);this._$Em=t,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let r=s.getPropertyOptions(i),n=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:st;this._$Em=i;let a=n.fromAttribute(e,r.type);this[i]=a??this._$Ej?.get(i)??a,this._$Em=null}}requestUpdate(t,e,s,i=!1,r){if(t!==void 0){let n=this.constructor;if(i===!1&&(r=this[t]),s??=n.getPropertyOptions(t),!((s.hasChanged??mt)(r,e)||s.useDefault&&s.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:r},n){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),r!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,r]of s){let{wrapped:n}=r,a=this[i];n!==!0||this._$AL.has(i)||a===void 0||this.C(i,void 0,r,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach((s)=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach((e)=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach((e)=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}}y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[L("elementProperties")]=new Map,y[L("finalized")]=new Map,re?.({ReactiveElement:y}),(K.reactiveElementVersions??=[]).push("2.1.2");var it=globalThis,bt=(t)=>t,G=it.trustedTypes,$t=G?G.createPolicy("lit-html",{createHTML:(t)=>t}):void 0;var w=`lit$${Math.random().toFixed(9).slice(2)}$`,kt="?"+w,ne=`<${kt}>`,C=document,H=()=>C.createComment(""),z=(t)=>t===null||typeof t!="object"&&typeof t!="function",rt=Array.isArray,ae=(t)=>rt(t)||typeof t?.[Symbol.iterator]=="function";var U=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,xt=/-->/g,vt=/>/g,A=RegExp(`>|[ 	
\f\r](?:([^\\s"'>=/]+)([ 	
\f\r]*=[ 	
\f\r]*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),_t=/'/g,yt=/"/g,At=/^(?:script|style|textarea|title)$/i,nt=(t)=>(e,...s)=>({_$litType$:t,strings:e,values:s}),l=nt(1),m=nt(2),be=nt(3),E=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),wt=new WeakMap,S=C.createTreeWalker(C,129);function St(t,e){if(!rt(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return $t!==void 0?$t.createHTML(e):e}var oe=(t,e)=>{let s=t.length-1,i=[],r,n=e===2?"<svg>":e===3?"<math>":"",a=U;for(let o=0;o<s;o++){let p=t[o],g,c,d=-1,f=0;for(;f<p.length&&(a.lastIndex=f,c=a.exec(p),c!==null);)f=a.lastIndex,a===U?c[1]==="!--"?a=xt:c[1]!==void 0?a=vt:c[2]!==void 0?(At.test(c[2])&&(r=RegExp("</"+c[2],"g")),a=A):c[3]!==void 0&&(a=A):a===A?c[0]===">"?(a=r??U,d=-1):c[1]===void 0?d=-2:(d=a.lastIndex-c[2].length,g=c[1],a=c[3]===void 0?A:c[3]==='"'?yt:_t):a===yt||a===_t?a=A:a===xt||a===vt?a=U:(a=A,r=void 0);let b=a===A&&t[o+1].startsWith("/>")?" ":"";n+=a===U?p+ne:d>=0?(i.push(g),p.slice(0,d)+"$lit$"+p.slice(d)+w+b):p+w+(d===-2?o:b)}return[St(t,n+(t[s]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]};class N{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let r=0,n=0,a=t.length-1,o=this.parts,[p,g]=oe(t,e);if(this.el=N.createElement(p,s),S.currentNode=this.el.content,e===2||e===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=S.nextNode())!==null&&o.length<a;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith("$lit$")){let d=g[n++],f=i.getAttribute(c).split(w),b=/([.?@])?(.*)/.exec(d);o.push({type:1,index:r,name:b[2],strings:f,ctor:b[1]==="."?Et:b[1]==="?"?Pt:b[1]==="@"?Mt:D}),i.removeAttribute(c)}else c.startsWith(w)&&(o.push({type:6,index:r}),i.removeAttribute(c));if(At.test(i.tagName)){let c=i.textContent.split(w),d=c.length-1;if(d>0){i.textContent=G?G.emptyScript:"";for(let f=0;f<d;f++)i.append(c[f],H()),S.nextNode(),o.push({type:2,index:++r});i.append(c[d],H())}}}else if(i.nodeType===8)if(i.data===kt)o.push({type:2,index:r});else{let c=-1;for(;(c=i.data.indexOf(w,c+1))!==-1;)o.push({type:7,index:r}),c+=w.length-1}r++}}static createElement(t,e){let s=C.createElement("template");return s.innerHTML=t,s}}function T(t,e,s=t,i){if(e===E)return e;let r=i!==void 0?s._$Co?.[i]:s._$Cl,n=z(e)?void 0:e._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),n===void 0?r=void 0:(r=new n(t),r._$AT(t,s,i)),i!==void 0?(s._$Co??=[])[i]=r:s._$Cl=r),r!==void 0&&(e=T(t,r._$AS(t,e.values),r,i)),e}class Ct{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??C).importNode(e,!0);S.currentNode=i;let r=S.nextNode(),n=0,a=0,o=s[0];for(;o!==void 0;){if(n===o.index){let p;o.type===2?p=new B(r,r.nextSibling,this,t):o.type===1?p=new o.ctor(r,o.name,o.strings,this,t):o.type===6&&(p=new Tt(r,this,t)),this._$AV.push(p),o=s[++a]}n!==o?.index&&(r=S.nextNode(),n++)}return S.currentNode=C,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class B{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=T(this,t,e),z(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==E&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ae(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&z(this._$AH)?this._$AA.nextSibling.data=t:this.T(C.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=N.createElement(St(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let r=new Ct(i,this),n=r.u(this.options);r.p(e),this.T(n),this._$AH=r}}_$AC(t){let e=wt.get(t.strings);return e===void 0&&wt.set(t.strings,e=new N(t)),e}k(t){rt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let r of t)i===e.length?e.push(s=new B(this.O(H()),this.O(H()),this,this.options)):s=e[i],s._$AI(r),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=bt(t).nextSibling;bt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class D{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,r){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=h}_$AI(t,e=this,s,i){let r=this.strings,n=!1;if(r===void 0)t=T(this,t,e,0),n=!z(t)||t!==this._$AH&&t!==E,n&&(this._$AH=t);else{let a=t,o,p;for(t=r[0],o=0;o<r.length-1;o++)p=T(this,a[s+o],e,o),p===E&&(p=this._$AH[o]),n||=!z(p)||p!==this._$AH[o],p===h?t=h:t!==h&&(t+=(p??"")+r[o+1]),this._$AH[o]=p}n&&!i&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class Et extends D{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}}class Pt extends D{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}}class Mt extends D{constructor(t,e,s,i,r){super(t,e,s,i,r),this.type=5}_$AI(t,e=this){if((t=T(this,t,e,0)??h)===E)return;let s=this._$AH,i=t===h&&s!==h||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,r=t!==h&&(s===h||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class Tt{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){T(this,t)}}var le=it.litHtmlPolyfillSupport;le?.(N,B),(it.litHtmlVersions??=[]).push("3.3.3");var Rt=(t,e,s)=>{let i=s?.renderBefore??e,r=i._$litPart$;if(r===void 0){let n=s?.renderBefore??null;i._$litPart$=r=new B(e.insertBefore(H(),n),n,void 0,s??{})}return r._$AI(t),r};var at=globalThis;class P extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Rt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return E}}P._$litElement$=!0,P.finalized=!0,at.litElementHydrateSupport?.({LitElement:P});var ce=at.litElementPolyfillSupport;ce?.({LitElement:P});(at.litElementVersions??=[]).push("4.2.2");var O="#f59e0b",k="#3b82f6";var W="#94a3b8";function Lt(t){if(t===!0)return"#f59e0b";if(t===!1)return"#3b82f6";return"#2a2a2a"}function Ut(t,e=1){let s=Math.abs(t).toFixed(e);if(t>0)return`+${s}`;if(t<0)return`−${s}`;return s}function F(t){return new Date(`${t}T12:00:00`)}function x(t){return F(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}function v(t){return F(t).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}function ot(t,e){let s=F(t);if(s.getFullYear()===e)return x(t);return s.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}function de(t){return F(t).toLocaleDateString("en-US",{month:"short"})}function Q(t){return t?t.slice(11,16):"—"}function Ht(t){if(t===null)return"—";let e=Math.round(t*60);return`${Math.floor(e/60)}h ${String(e%60).padStart(2,"0")}m`}function zt(t,e){if(t===null||e<=0)return 0;return t/e}function Nt(t){if(!t||t.goal_weight===null)return 0;let e=t.start-t.goal_weight;if(e===0)return 0;return(t.start-t.current)/e}var Bt={l:64,r:52,t:12,b:28};function J(t){return F(t).getTime()}class Dt{constructor(t,e,s,i,r,n,a=Bt){this.width=t;this.height=e;this.x0=s;this.x1=i;this.yMin=r;this.yMax=n;this.box=a}x(t){let e=this.width-this.box.l-this.box.r,s=this.x1-this.x0||1;return this.box.l+(J(t)-this.x0)/s*e}y(t){let e=this.height-this.box.t-this.box.b,s=this.yMax-this.yMin||1;return this.box.t+(this.yMax-t)/s*e}path(t){return t.map((e,s)=>`${s===0?"M":"L"}${this.x(e.date).toFixed(1)},${this.y(e.weight).toFixed(1)}`).join(" ")}}function X(t,e,s=3){let i=(e-t)/Math.max(s-1,1);if(!(i>0))return[t];let r=10**Math.floor(Math.log10(i)),n=[1,2,2.5,5,10].map((o)=>o*r).find((o)=>o>=i)??i,a=[];for(let o=Math.ceil(t/n)*n;o<=e+0.000000001;o+=n)a.push(o);return a}function Ot(t,e,s=5){let i=J(t),r=J(e);if(r<=i)return[t];return Array.from({length:s},(n,a)=>{let o=new Date(i+(r-i)*a/(s-1));return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`})}function Wt(t,e,s){let i=[...t.actual,...t.formula,...t.burn],r=i.map((g)=>J(g.date)),n=i.map((g)=>g.weight),a=Math.min(...n),o=Math.max(...n),p=Math.max((o-a)*0.08,2);return new Dt(e,s,Math.min(...r),Math.max(...r),a-p,o+p)}function Ft(t,e,s,i,r=Bt){let n=e-r.l-r.r,a=s-r.t-r.b,o=n/Math.max(t.length,1),p=Math.min(o*0.25,6);return t.map((g,c)=>{let d=g.calories===null?0:g.calories/i*a;return{x:r.l+c*o+p/2,y:r.t+a-d,w:Math.max(o-p,1),h:d,over:g.over}})}function jt(t,e){let s=Math.max(e*1.4,...t.map((n)=>n.calories??0)),i=X(0,s,3),r=i.length>1?i[1]-i[0]:s;return Math.ceil(s/r)*r}function It(t){if(!t||t.predicted_loss===null)return null;return t.actual_loss>=t.predicted_loss}function qt(t){let e=[],s="";for(let i=0;i<t.length;i+=7){let r=t.slice(i,i+7);while(r.length<7)r.push(null);let n=de(t[i].date);e.push({month:n===s?"":n,days:r}),s=n}return e}function Vt(t){if(t.days<7)return{text:`${t.days}/7 days`,tone:""};let e=t.calories-t.calorie_budget;if(e>0)return{text:`${e.toLocaleString()} over`,tone:"amber"};return{text:`${(-e).toLocaleString()} under`,tone:"good"}}function Yt(t){if(t.days<7)return{text:`${Math.round(t.protein_g)} / ${t.protein_goal}`,tone:""};let e=Math.round(t.protein_goal-t.protein_g);if(e>0)return{text:`${e} g short`,tone:"amber"};return{text:"Met",tone:"good"}}var Kt=R`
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
    --fl-raised: #1a1a1a;
    --fl-formula: #94a3b8;
    --fl-heat-progress: #2e5c45;
    --fl-heat-tracked: #4f9a72;
    --fl-heat-under: #6fdc9f;
    --fl-blue-soft: rgba(59, 130, 246, 0.18);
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
    --fl-raised: #f2f2f2;
    --fl-heat-progress: #b9e4cb;
    --fl-heat-tracked: #6cc596;
    --fl-heat-under: #1f9d5c;
    --fl-blue-soft: rgba(59, 130, 246, 0.12);
  }
`;var he=[{id:"food",label:"Food"},{id:"weekly",label:"Weekly"},{id:"weigh-ins",label:"Weigh-ins"},{id:"activity",label:"Activity"},{id:"sleep",label:"Sleep"},{id:"workouts",label:"Workouts"}],Z={favorite:{label:"Favorite",hint:"2+ days in log"},had_once:{label:"Had once",hint:"1 day in log"},new:{label:"New",hint:"never logged"}},_=560,M=240;class Gt extends P{constructor(){super(...arguments);this._config={type:"custom:fitness-progress-card"};this._data=null;this._error=null;this._page="progress";this._log="food";this._weight="";this._busy=!1;this._note=null}static version="0.7.1";static get properties(){return{_data:{state:!0},_error:{state:!0},_page:{state:!0},_log:{state:!0},_weight:{state:!0},_busy:{state:!0},_note:{state:!0}}}set hass(t){this._hass=t,this.toggleAttribute("light",t.themes?.darkMode===!1),this._subscribe()}get hass(){return this._hass}setConfig(t){this._config=t}getConfig(){return this._config}getCardSize(){return 16}static getStubConfig(){return{type:"custom:fitness-progress-card"}}connectedCallback(){super.connectedCallback(),this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe?.then((t)=>t()).catch(()=>{return}),this._unsubscribe=void 0}_subscribe(){if(!this._hass||!this.isConnected||this._unsubscribe)return;this._unsubscribe=this._hass.connection.subscribeMessage((t)=>{if(t===null){this._error="Fitness Log is not set up. Add it in Settings → Devices & services.";return}if(this._data=t,this._error=null,!this._weight&&t.projection)this._weight=t.projection.current.toFixed(1)},{type:"fitness_log/subscribe"}),this._unsubscribe.catch((t)=>{this._error=ct(t,"Could not load Fitness Log. Restart Home Assistant after an update.")})}render(){if(this._error)return l`<div class="page"><div class="msg">${this._error}</div></div>`;let t=this._data;if(!t)return l`<div class="page"><div class="msg">Loading…</div></div>`;return l`
      <div class="page">
        <header>
          <h1>Fitness</h1>
          <a class="chat" href="https://grok.bot" target="_blank" rel="noreferrer">Chat with Fitness Bot</a>
        </header>
        <nav class="tabs" role="tablist">
          ${["progress","ideas"].map((e)=>l`<button
              role="tab"
              aria-selected=${this._page===e}
              class=${this._page===e?"on":""}
              @click=${()=>this._page=e}
            >
              ${e==="progress"?"Progress":"Food Ideas"}
            </button>`)}
        </nav>
        ${this._page==="progress"?this._progress(t):this._ideas(t.ideas,t)}
      </div>
    `}_progress(t){let e=t.calories!==null&&t.calories>t.calorie_budget;return l`
      ${this._hero(t.projection)}
      <h2>Latest · ${v(t.date)}</h2>
      <div class="grid">
        ${this._metric("Calories",t.calories,t.calorie_budget,"",t.calories===null?"Nothing logged yet":e?`${(t.calories-t.calorie_budget).toLocaleString()} over`:`${(t.calorie_budget-t.calories).toLocaleString()} left`,e?O:k)}
        ${this._metric("Protein",t.protein_g,t.protein_goal," g",[t.protein_g===null?"":`${Math.max(Math.round(t.protein_goal-t.protein_g),0)} g to go`,t.fiber_g===null?"":`${t.fiber_g} g fiber`].filter(Boolean).join(" · "),k)}
      </div>
      ${this._today(t)}
      <div class="grid charts">
        ${this._weightChart(t.projection)} ${this._calorieChart(t)} ${this._heatmap(t)}
        ${this._last7(t)}
      </div>
      <h2>Logs</h2>
      <nav class="pills" aria-label="Logs">
        ${he.map((s)=>l`<button class=${this._log===s.id?"on":""} @click=${()=>this._log=s.id}>
              ${s.label}
            </button>`)}
      </nav>
      ${this._logTable(t)}
    `}_hero(t){if(!t)return l`<section class="card hero">
        ${this._ring(0,k,"",!0)}
        <div>
          <div class="kicker">Current weight</div>
          <div class="weight">— <span>lbs</span></div>
          <div class="sub">No weigh-ins yet. Save a weight under Today.</div>
        </div>
      </section>`;let e=[`From ${t.start.toFixed(1)}`];if(t.goal_weight!==null)e.push(`goal ${t.goal_weight}`);if(t.remaining!==null)e.push(`${t.remaining.toFixed(1)} to go`);let s=Nt(t);return l`
      <section class="card hero">
        ${this._ring(s,k,"",!0)}
        <div>
          <div class="kicker">Current weight · ${x(t.current_date)}</div>
          <div class="weight-row">
            <div class="weight">${t.current.toFixed(1)} <span>lbs</span></div>
            <span class="pill ${t.change<=0?"good":""}"><i></i>${Ut(t.change)} lbs</span>
          </div>
          <div class="sub">${e.join(" · ")}</div>
          ${t.goal_weight!==null?this._goalBar(s):h}
        </div>
      </section>
    `}_goalBar(t){let e=Math.round(Math.max(0,Math.min(1,t))*100);return l`<div class="goal">
      <div
        class="goal-track"
        role="progressbar"
        aria-label="Progress to goal weight"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${e}
      >
        <div class="goal-fill" style="width:${e}%"></div>
      </div>
      <span class="goal-pct">${e}%</span>
    </div>`}_metric(t,e,s,i,r,n){let a=zt(e,s);return l`
      <section class="card metric">
        ${this._ring(a,n,e===null?"":`${Math.round(a*100)}%`)}
        <div>
          <div class="kicker">${t}</div>
          <div class="num">
            ${e===null?"—":Math.round(e).toLocaleString()}
            <span>/ ${s.toLocaleString()}${i}</span>
          </div>
          ${r?l`<div class="sub">${r}</div>`:h}
        </div>
      </section>
    `}_ring(t,e,s,i=!1){let n=2*Math.PI*15.5,a=Math.max(0,Math.min(1,t));return l`
      <svg class="ring ${i?"large":""}" viewBox="0 0 36 36" aria-hidden="true">
        <circle class="track" cx="18" cy="18" r=${15.5}></circle>
        ${a>0?m`<circle class="value" cx="18" cy="18" r=${15.5} stroke=${e}
              stroke-dasharray=${`${(a*n).toFixed(2)} ${n.toFixed(2)}`}
              transform="rotate(-90 18 18)"></circle>`:h}
        ${s?m`<text x="18" y="20.4" text-anchor="middle">${s}</text>`:h}
      </svg>
    `}_today(t){let e=(s,i,r)=>l`
      <button class=${r?"done":""} ?disabled=${this._busy} @click=${()=>this._tap(s)}>
        ${i}${r?l`<span>${r}</span>`:h}
      </button>
    `;return l`
      <section class="card today">
        <div class="title">Today</div>
        <div class="today-row">
          <div class="actions">
            ${e("sleep","Sleep",t.wake?`up ${Q(t.wake)}`:"")}
            ${e("water","Water",t.water?"done":"")}
            ${e("quiet","Quiet time",t.quiet_min?`${t.quiet_min} min`:"")}
          </div>
          <form class="weigh" @submit=${this._saveWeight}>
            <input
              type="number"
              inputmode="decimal"
              step="0.1"
              min="80"
              max="500"
              aria-label="Weight in pounds"
              .value=${this._weight}
              @input=${(s)=>this._weight=s.target.value}
            />
            <span class="unit">lbs</span>
            <button class="primary" type="submit" ?disabled=${this._busy}>Save weight</button>
          </form>
        </div>
        ${this._note?l`<div class="sub ${this._note.tone}">${this._note.text}</div>`:h}
      </section>
    `}_weightChart(t){if(!t||t.actual.length===0)return l`<section class="card">
        <div class="title">Weight projection</div>
        <div class="empty">Save a weigh-in to draw the line.</div>
      </section>`;let e=Wt(t,_,M),i=[t.formula.at(-1),t.burn.at(-1),t.actual.at(-1)].filter((d)=>d!==void 0).reduce((d,f)=>d.date>=f.date?d:f),r=Ot(t.actual[0].date,i.date,4),n=[{pt:t.formula.at(-1),color:W},{pt:t.burn.at(-1),color:O}].filter((d)=>d.pt!==void 0),a=It(t),{predicted_loss:o,actual_loss:p}=t,g=Math.max(o??0,p,0.1),c=[t.goal_date_burn?`${ot(t.goal_date_burn,0)} (your burn)`:"",t.goal_date_formula?`${ot(t.goal_date_formula,0)} (formula)`:""].filter(Boolean);return l`
      <section class="card">
        <div class="title">Weight projection</div>
        <div class="legend">
          <span><i style="background:${k}"></i>Weight</span>
          ${t.burn.length?l`<span><i style="background:${O}"></i>Your actual burn</span>`:h}
          ${t.formula.length?l`<span><i class="dash"></i>Formula burn</span>`:h}
        </div>
        <svg viewBox="0 0 ${_} ${M}" role="img" aria-label="Weight projection">
          ${X(e.yMin,e.yMax,3).map((d)=>m`
              <line class="grid-line" x1=${e.box.l} x2=${_-e.box.r} y1=${e.y(d)} y2=${e.y(d)}></line>
              <text class="axis" x=${e.box.l-8} y=${e.y(d)+4} text-anchor="end">${Math.round(d)} lbs</text>`)}
          ${r.map((d,f)=>m`<text class="axis" x=${e.x(d)} y=${M-6}
              text-anchor=${f===0?"start":f===r.length-1?"end":"middle"}>${x(d)}</text>`)}
          ${t.formula.length?m`<path d=${e.path(t.formula)} fill="none" stroke=${W} stroke-dasharray="4 4" stroke-width="1.6"></path>`:h}
          ${t.burn.length?m`<path d=${e.path(t.burn)} fill="none" stroke=${O} stroke-width="2"></path>`:h}
          <path d=${e.path(t.actual)} fill="none" stroke=${k} stroke-width="2.2" stroke-linejoin="round"></path>
          ${n.map(({pt:d,color:f})=>m`<circle cx=${e.x(d.date)} cy=${e.y(d.weight)} r="3.5" fill=${f}></circle>`)}
        </svg>
        ${c.length?l`<div class="sub">Goal ${c.join(" · ")}</div>`:h}
        ${o===null?h:l`<div class="versus">
              <div class="versus-head">
                <span class="kicker">Loss vs prediction</span>
                <span class="pill ${a?"good":"warn"}"><i></i>${a?"Ahead":"Behind"}</span>
              </div>
              ${this._lossBar("Predicted",o,g,"predicted")}
              ${this._lossBar("Actual",p,g,"actual")}
            </div>`}
      </section>
    `}_lossBar(t,e,s,i){let r=`${Math.max(0,Math.min(1,e/s))*100}%`;return l`<div class="loss">
      <span>${t}</span>
      <div class="loss-track"><div class="loss-fill ${i}" style="width:${r}"></div></div>
      <span class="loss-value">${e.toFixed(1)} lbs</span>
    </div>`}_calorieChart(t){let e=t.calories_series;if(e.every((c)=>c.calories===null))return l`<section class="card">
        <div class="title">Net calories</div>
        <div class="empty">No food totals yet.</div>
      </section>`;let s=t.calorie_budget,i=jt(e,s),r={l:64,r:52,t:12,b:28},n=M-r.t-r.b,a=(c)=>r.t+n-c/i*n,o=Ft(e,_,M,i,r),p=(_-r.l-r.r)/e.length,g=Math.max(1,Math.ceil(e.length/6));return l`
      <section class="card">
        <div class="title">Net calories</div>
        <svg viewBox="0 0 ${_} ${M}" role="img" aria-label="Net calories">
          ${X(0,i,3).map((c)=>m`
              <line class="grid-line" x1=${r.l} x2=${_-r.r} y1=${a(c)} y2=${a(c)}></line>
              <text class="axis" x=${r.l-8} y=${a(c)+4} text-anchor="end">${c.toLocaleString()} cal</text>`)}
          ${o.map((c)=>m`<rect x=${c.x.toFixed(1)} y=${c.y.toFixed(1)} width=${c.w.toFixed(1)}
              height=${c.h.toFixed(1)} fill=${k} rx="1.5"></rect>`)}
          <line x1=${r.l} x2=${_-r.r} y1=${a(s)} y2=${a(s)} stroke=${W} stroke-dasharray="3 4"></line>
          <text class="axis" x=${_-r.r+8} y=${a(s)+4}>${s.toLocaleString()}</text>
          ${e.map((c,d)=>d%g===0||d===e.length-1?m`<text class="axis" x=${r.l+p*(d+0.5)} y=${M-6} text-anchor="middle">${x(c.date)}</text>`:h)}
        </svg>
      </section>
    `}_heatmap(t){let e=t.meals,s=qt(t.heatmap),i=["Sun","","Tue","","Thu","","Sat"];return l`
      <section class="card">
        <div class="title">Meal tracking</div>
        <div class="heat" style="--weeks:${s.length}">
          <span></span>
          ${s.map((r)=>l`<span class="month">${r.month}</span>`)}
          ${i.map((r,n)=>l`
              <span class="weekday">${r}</span>
              ${s.map((a)=>{let o=a.days[n];return o?l`<span
                      class="cell s-${o.status}"
                      title=${`${v(o.date)}${o.calories===null?"":` · ${o.calories.toLocaleString()} cal`}`}
                    ></span>`:l`<span></span>`})}
            `)}
        </div>
        <div class="heat-legend">
          <span><i class="cell s-empty"></i>Not tracked</span>
          <span><i class="cell s-in_progress"></i>In progress</span>
          <span><i class="cell s-tracked"></i>Tracked</span>
          <span><i class="cell s-under"></i>At or under ${t.calorie_budget.toLocaleString()}</span>
        </div>
        <div class="sub">
          ${e.total===0?"No meal days yet":`${e.tracked} of ${e.total} days · ${e.streak}-day streak · best ${e.best}`}
        </div>
      </section>
    `}_last7(t){let e=t.last7,s=e.filter((u)=>u.calories!==null),i=t.calorie_budget,r=Math.max(i*1.25,...s.map((u)=>u.calories??0)),n=340,a=150,o=128,p=48.57142857142857,g=(u)=>128-u/r*122,c=(u)=>u.length?Math.round(u.reduce((j,I)=>j+I,0)/u.length):null,d=c(s.map((u)=>u.calories??0)),f=e.map((u)=>u.protein_g).filter((u)=>typeof u==="number"),b=c(f),Jt=s.filter((u)=>u.over===!1).length;return l`
      <section class="card">
        <div class="title">Last 7 days</div>
        <div class="last7">
          <svg viewBox="0 0 ${340} ${150}" role="img" aria-label="Calories, last 7 days">
            ${e.map((u,j)=>{let I=u.calories===null?128:g(u.calories);return m`
                ${u.calories===null?h:m`<rect x=${j*48.57142857142857+4} y=${I} width=${40.57142857142857} height=${128-I} rx="4" fill=${Lt(u.over)}></rect>`}
                <text class="axis" x=${j*48.57142857142857+24.285714285714285} y=${146} text-anchor="middle">${new Date(`${u.date}T12:00:00`).toLocaleDateString("en-US",{weekday:"short"}).slice(0,2)}</text>`})}
            <line x1="0" x2=${340} y1=${g(i)} y2=${g(i)} stroke=${W} stroke-dasharray="3 4" stroke-width="1"></line>
          </svg>
          <div class="stats">
            <div><b>${d===null?"—":d.toLocaleString()}</b><span>Avg cal</span></div>
            <div><b>${b===null?"—":`${b} g`}</b><span>Avg protein</span></div>
            <div><b>${Jt}/${s.length}</b><span>Under budget</span></div>
          </div>
        </div>
        <div class="sub">
          ${x(e[0].date)} – ${x(e[6].date)} · dashed = ${i.toLocaleString()} budget
        </div>
      </section>
    `}_logTable(t){switch(this._log){case"food":return this._table([{label:"Day"},{label:"Cal",num:!0},{label:"Protein",num:!0},{label:"Fiber",num:!0},{label:"Status"}],t.food.map((e)=>{let s=e.calories===null?null:e.calories-e.calorie_budget;return[{text:v(e.date)},{text:lt(e.calories)},{text:lt(e.protein_g)},{text:lt(e.fiber_g)},s===null?{text:"—"}:s>0?{text:`+${s.toLocaleString()}`,tone:"amber"}:{text:"On target",tone:"good"}]}));case"weekly":return this._table([{label:"Week"},{label:"Cal",num:!0},{label:"Protein",num:!0},{label:"Fiber",num:!0},{label:"vs cal"},{label:"vs protein"}],t.weekly.map((e)=>[{text:`${x(e.start)} – ${x(e.end)}${e.current?" · now":""}`},{text:e.calories.toLocaleString()},{text:`${e.protein_g} g`},{text:`${e.fiber_g} g`},Vt(e),Yt(e)]));case"weigh-ins":return this._table([{label:"Day"},{label:"Weight",num:!0},{label:"Notes"}],t.weigh_ins.map((e)=>[{text:v(e.date)},{text:e.weight_lbs.toFixed(1)},{text:e.notes}]));case"activity":return this._table([{label:"Day"},{label:"Steps",num:!0}],t.activity.map((e)=>[{text:v(e.date)},{text:e.steps.toLocaleString()}]));case"sleep":return this._table([{label:"Night"},{label:"Bed",num:!0},{label:"Up",num:!0},{label:"Sleep"}],t.sleep.map((e)=>[{text:v(e.date)},{text:Q(e.bedtime)},{text:Q(e.wake)},{text:Ht(e.hours),tone:e.band==="green"?"good":e.band==="amber"?"amber":""}]));case"workouts":if(t.workouts.length===0)return l`<section class="card table"><div class="empty">Nothing here yet.</div></section>`;return l`<section class="card table">
          <ul class="workouts">
            ${t.workouts.map((e)=>l`<li class=${e.done?"done":""}>
                <span class="check" aria-label=${e.done?"Done":"Not done"}>${e.done?"✓":""}</span>
                <span>${e.date?v(e.date):"—"}</span>
                <span class="note">${e.note??""}</span>
              </li>`)}
          </ul>
        </section>`}}_table(t,e){if(e.length===0)return l`<section class="card table"><div class="empty">Nothing here yet.</div></section>`;return l`
      <section class="card table">
        <table>
          <thead>
            <tr>
              ${t.map((s)=>l`<th class=${s.num?"n":""}>${s.label}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${e.map((s)=>l`<tr>
                ${s.map((i,r)=>l`<td class="${t[r].num?"n":""} ${i.tone??""}">${i.text}</td>`)}
              </tr>`)}
          </tbody>
        </table>
      </section>
    `}_ideas(t,e){if(!t)return l`<section class="card"><div class="empty">Fitness Bot has not sent ideas yet.</div></section>`;let s=t.meals??[],i=s.some((r)=>r.items.some((n)=>n.tag));return l`
      <h2>Ideas${t.title?` · ${t.title}`:""}</h2>
      ${i?l`<div class="tag-legend">
            ${Object.keys(Z).map((r)=>l`<span><b class="chip ${r}">${Z[r].label}</b>${Z[r].hint}</span>`)}
          </div>`:h}
      <div class="sub">
        ${t.note??`Budget ${e.calorie_budget.toLocaleString()} cal · ${e.protein_goal} g protein`}
      </div>
      ${s.length?l`<div class="grid meals">
            ${s.map((r)=>l`<section class="card meal">
                <div class="meal-head"><span>${r.name}</span><span>${r.items.length}</span></div>
                ${r.items.map((n)=>this._idea(n))}
              </section>`)}
          </div>`:h}
      ${t.markdown?.trim()?l`<section class="card">${pe(t.markdown)}</section>`:h}
    `}_idea(t){return l`<div class="idea">
      <div>${t.text}</div>
      <div class="chips">
        ${t.tag?l`<b class="chip ${t.tag}">${Z[t.tag].label}</b>`:h}
        ${t.calories!==void 0?l`<b class="chip">${t.calories.toLocaleString()} cal</b>`:h}
        ${t.protein_g!==void 0?l`<b class="chip protein">${t.protein_g} g protein</b>`:h}
      </div>
    </div>`}async _tap(t){if(!this._hass)return;this._busy=!0;try{let e=await this._hass.callWS({type:"call_service",domain:"fitness_log",service:"tap",service_data:{event:t},return_response:!0});this._note={text:e.response.message,tone:e.response.accepted?"good":""}}catch(e){this._note={text:ct(e,"The tap did not save"),tone:"amber"}}finally{this._busy=!1}}async _saveWeight(t){if(t.preventDefault(),!this._hass||!this._data)return;let e=Number(this._weight);if(!Number.isFinite(e)||e<80||e>500){this._note={text:"Enter a weight from 80 to 500 lbs",tone:"amber"};return}this._busy=!0;try{await this._hass.callService("fitness_log","set_day",{date:this._data.date,weight_lbs:e}),this._note={text:`Saved ${e.toFixed(1)} lbs for ${v(this._data.date)}`,tone:"good"}}catch(s){this._note={text:ct(s,"The weight did not save"),tone:"amber"}}finally{this._busy=!1}}static styles=[Kt,R`
      .page {
        box-sizing: border-box;
        min-height: 100%;
        max-width: 1160px;
        margin: 0 auto;
        padding: 24px 24px 56px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }
      h1 {
        margin: 0;
        font-size: 30px;
        font-weight: 700;
        letter-spacing: -0.03em;
      }
      h2 {
        margin: 32px 0 12px;
        font-size: 22px;
        font-weight: 650;
        letter-spacing: -0.02em;
      }
      button,
      input,
      .chat {
        font: inherit;
      }
      button {
        cursor: pointer;
      }
      button:disabled {
        cursor: default;
        opacity: 0.6;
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
        gap: 18px;
        margin-bottom: 24px;
      }
      .tabs button {
        padding: 6px 0;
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
        min-width: 0;
        border: 1px solid var(--fl-stroke);
        border-radius: var(--fl-radius);
        background: var(--fl-card);
        padding: 20px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .charts {
        margin-top: 12px;
      }
      .title {
        font-size: 16px;
        font-weight: 650;
        margin-bottom: 12px;
      }
      .kicker {
        font-size: 12px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--fl-muted);
      }
      .sub {
        margin-top: 6px;
        color: var(--fl-muted);
        font-size: 13px;
      }
      .good {
        color: var(--fl-green);
      }
      .amber {
        color: var(--fl-orange);
      }
      .empty,
      .msg {
        color: var(--fl-muted);
        padding: 8px 0;
        font-size: 14px;
      }
      .hero,
      .metric {
        display: flex;
        align-items: center;
        gap: 20px;
      }
      .hero {
        padding: 20px 24px;
      }
      .hero > div:last-child {
        flex: 1;
        min-width: 0;
      }
      .goal {
        display: grid;
        grid-template-columns: 1fr auto;
        align-items: center;
        gap: 12px;
        margin-top: 10px;
      }
      .goal-track {
        height: 8px;
        border-radius: 4px;
        background: var(--fl-track);
        overflow: hidden;
      }
      .goal-fill {
        height: 100%;
        border-radius: 4px;
        background: var(--fl-blue);
      }
      .goal-pct {
        font-size: 13px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .weight-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin: 4px 0;
      }
      .weight {
        font-size: 40px;
        font-weight: 700;
        letter-spacing: -0.04em;
        line-height: 1.05;
      }
      .weight span,
      .num span {
        font-size: 15px;
        font-weight: 400;
        color: var(--fl-muted);
        letter-spacing: 0;
      }
      .num {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.03em;
        margin-top: 2px;
      }
      .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 22px;
        padding: 0 9px;
        border-radius: 999px;
        background: var(--fl-hover);
        color: var(--fl-muted);
        font-size: 12px;
        font-weight: 600;
      }
      .pill i {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
      }
      .pill.good {
        background: var(--fl-pill);
        color: var(--fl-green);
      }
      .pill.warn {
        color: var(--fl-orange);
      }
      .ring {
        width: 72px;
        height: 72px;
        flex: 0 0 auto;
      }
      .ring.large {
        width: 104px;
        height: 104px;
      }
      .ring .track,
      .ring .value {
        fill: none;
        stroke-width: 3.2;
      }
      .ring .track {
        stroke: var(--fl-track);
      }
      .ring .value {
        stroke-linecap: round;
      }
      .ring text {
        fill: var(--fl-fg);
        font-size: 7.5px;
        font-weight: 700;
      }
      .today {
        margin-top: 12px;
      }
      .today .title {
        margin-bottom: 10px;
      }
      .today-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 12px;
      }
      .actions,
      .weigh,
      .pills {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .actions button,
      .pills button,
      .primary {
        height: 38px;
        padding: 0 16px;
        border: 0;
        border-radius: 999px;
        background: var(--fl-raised);
        color: var(--fl-fg);
        font-size: 14px;
      }
      .actions button span {
        margin-left: 6px;
        color: var(--fl-green);
        font-size: 13px;
      }
      .actions button:hover:not(:disabled),
      .pills button:hover {
        background: var(--fl-hover);
      }
      .pills button {
        color: var(--fl-muted);
      }
      .pills button.on,
      .primary {
        background: var(--fl-fg);
        color: var(--fl-bg);
      }
      .weigh input {
        width: 88px;
        height: 38px;
        box-sizing: border-box;
        padding: 0 12px;
        border: 1px solid var(--fl-stroke);
        border-radius: 999px;
        background: transparent;
        color: var(--fl-fg);
        text-align: right;
      }
      .unit {
        color: var(--fl-muted);
        font-size: 13px;
      }
      .legend,
      .heat-legend,
      .tag-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 16px;
        font-size: 12px;
        color: var(--fl-muted);
      }
      .legend {
        margin-bottom: 8px;
      }
      .legend i {
        display: inline-block;
        width: 12px;
        height: 2px;
        margin-right: 6px;
        vertical-align: middle;
      }
      .legend i.dash {
        background: repeating-linear-gradient(90deg, var(--fl-formula) 0 3px, transparent 3px 5px);
      }
      svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
      }
      .axis {
        fill: var(--fl-faint);
        font-size: 12px;
      }
      .grid-line {
        stroke: var(--fl-stroke);
        stroke-width: 1;
      }
      .versus {
        margin-top: 18px;
        padding-top: 16px;
        border-top: 1px solid var(--fl-stroke);
      }
      .versus-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .loss {
        display: grid;
        grid-template-columns: 72px 1fr auto;
        align-items: center;
        gap: 12px;
        font-size: 13px;
        margin-top: 6px;
      }
      .loss-track {
        height: 6px;
        border-radius: 3px;
        background: var(--fl-track);
        overflow: hidden;
      }
      .loss-fill {
        height: 100%;
        border-radius: 3px;
      }
      .loss-fill.predicted {
        background: var(--fl-formula);
      }
      .loss-fill.actual {
        background: var(--fl-blue);
      }
      .loss-value {
        font-variant-numeric: tabular-nums;
      }
      .heat {
        display: grid;
        grid-template-columns: 30px repeat(var(--weeks), minmax(6px, 16px));
        gap: 4px;
        align-items: center;
        margin-bottom: 12px;
      }
      .month,
      .weekday {
        font-size: 11px;
        color: var(--fl-faint);
        white-space: nowrap;
        overflow: visible;
      }
      .cell {
        display: inline-block;
        aspect-ratio: 1;
        width: 100%;
        border-radius: 4px;
        background: var(--fl-empty);
      }
      .cell.s-in_progress {
        background: var(--fl-heat-progress);
      }
      .cell.s-tracked {
        background: var(--fl-heat-tracked);
      }
      .cell.s-under {
        background: var(--fl-heat-under);
      }
      .heat-legend i.cell {
        width: 11px;
        margin-right: 6px;
        vertical-align: -1px;
        border-radius: 3px;
      }
      .last7 {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 20px;
        align-items: start;
      }
      .stats {
        display: grid;
        grid-template-columns: auto auto;
        gap: 14px 20px;
      }
      .stats b {
        display: block;
        font-size: 20px;
        letter-spacing: -0.02em;
      }
      .stats span {
        font-size: 12px;
        color: var(--fl-muted);
      }
      .table {
        margin-top: 16px;
        padding: 0;
        max-height: 460px;
        overflow: auto;
      }
      .table .empty {
        padding: 16px 20px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
      }
      th,
      td {
        padding: 10px 12px;
        text-align: left;
        border-bottom: 1px solid var(--fl-stroke);
      }
      th {
        position: sticky;
        top: 0;
        background: var(--fl-raised);
        font-weight: 500;
        font-size: 13px;
      }
      td {
        background: var(--fl-card);
      }
      tr:last-child td {
        border-bottom: 0;
      }
      th.n,
      td.n {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .workouts {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .workouts li {
        display: grid;
        grid-template-columns: 22px auto 1fr;
        gap: 10px;
        align-items: center;
        padding: 10px 16px;
        border-bottom: 1px solid var(--fl-stroke);
        font-size: 14px;
      }
      .workouts li:last-child {
        border-bottom: 0;
      }
      .workouts .check {
        width: 16px;
        height: 16px;
        border: 1px solid var(--fl-stroke);
        border-radius: 4px;
        font-size: 12px;
        line-height: 16px;
        text-align: center;
      }
      .workouts li.done .check {
        background: var(--fl-fg);
        color: var(--fl-bg);
      }
      .workouts .note {
        text-align: right;
        color: var(--fl-muted);
        font-size: 13px;
      }
      .tag-legend {
        margin-bottom: 8px;
        align-items: center;
      }
      .tag-legend span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .meals {
        margin-top: 20px;
      }
      .meal {
        padding: 0;
        overflow: hidden;
      }
      .meal-head {
        display: flex;
        justify-content: space-between;
        padding: 12px 16px;
        background: var(--fl-raised);
        font-size: 13px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .meal-head span:last-child {
        color: var(--fl-faint);
        font-weight: 400;
      }
      .idea {
        padding: 12px 16px;
        border-top: 1px solid var(--fl-stroke);
        font-size: 14px;
        line-height: 1.4;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        height: 22px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid transparent;
        background: var(--fl-hover);
        color: var(--fl-muted);
        font-size: 12px;
        font-weight: 500;
      }
      .chip.favorite {
        border-color: var(--fl-green);
        color: var(--fl-green);
        background: var(--fl-pill);
      }
      .chip.new {
        border-color: var(--fl-blue);
        color: var(--fl-blue);
        background: var(--fl-blue-soft);
      }
      .chip.protein {
        color: var(--fl-blue);
        background: var(--fl-blue-soft);
      }
      .md h3 {
        margin: 12px 0 8px;
        font-size: 17px;
      }
      .md p,
      .md li {
        margin: 0 0 6px;
        line-height: 1.45;
        font-size: 14px;
      }
      .md li {
        margin-left: 18px;
      }
      @media (max-width: 820px) {
        .page {
          padding: 16px 12px 40px;
        }
        .grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .weight {
          font-size: 34px;
        }
        .ring.large {
          width: 84px;
          height: 84px;
        }
        .charts .axis {
          font-size: 18px;
        }
        .last7 {
          grid-template-columns: minmax(0, 1fr);
        }
        .stats {
          grid-template-columns: repeat(3, auto);
          justify-content: start;
        }
      }
    `]}function lt(t){return t===null?"—":t.toLocaleString()}function ct(t,e){if(typeof t==="object"&&t!==null&&"message"in t){let s=t.message;if(typeof s==="string"&&s)return s}return e}function pe(t){return l`<div class="md">
    ${t.split(`
`).map((e)=>{if(e.startsWith("## "))return l`<h3>${e.slice(3)}</h3>`;if(e.startsWith("# "))return l`<h3>${e.slice(2)}</h3>`;if(e.startsWith("- "))return l`<li>${e.slice(2)}</li>`;if(!e.trim())return h;return l`<p>${e}</p>`})}
  </div>`}customElements.define("fitness-progress-card",Gt);var dt=window;dt.customCards=dt.customCards??[];dt.customCards.push({type:"fitness-progress-card",name:"Fitness Progress",description:"Daniel's fitness progress page inside Home Assistant."});
