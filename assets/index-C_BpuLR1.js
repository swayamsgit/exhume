(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))n(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function t(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(a){if(a.ep)return;a.ep=!0;const o=t(a);fetch(a.href,o)}})();function nt(e){var s=0,t=e.children,n=t&&t.length;if(!n)s=1;else for(;--n>=0;)s+=t[n].value;e.value=s}function st(){return this.eachAfter(nt)}function at(e,s){let t=-1;for(const n of this)e.call(s,n,++t,this);return this}function ot(e,s){for(var t=this,n=[t],a,o,r=-1;t=n.pop();)if(e.call(s,t,++r,this),a=t.children)for(o=a.length-1;o>=0;--o)n.push(a[o]);return this}function it(e,s){for(var t=this,n=[t],a=[],o,r,i,u=-1;t=n.pop();)if(a.push(t),o=t.children)for(r=0,i=o.length;r<i;++r)n.push(o[r]);for(;t=a.pop();)e.call(s,t,++u,this);return this}function rt(e,s){let t=-1;for(const n of this)if(e.call(s,n,++t,this))return n}function ct(e){return this.eachAfter(function(s){for(var t=+e(s.data)||0,n=s.children,a=n&&n.length;--a>=0;)t+=n[a].value;s.value=t})}function lt(e){return this.eachBefore(function(s){s.children&&s.children.sort(e)})}function dt(e){for(var s=this,t=ut(s,e),n=[s];s!==t;)s=s.parent,n.push(s);for(var a=n.length;e!==t;)n.splice(a,0,e),e=e.parent;return n}function ut(e,s){if(e===s)return e;var t=e.ancestors(),n=s.ancestors(),a=null;for(e=t.pop(),s=n.pop();e===s;)a=e,e=t.pop(),s=n.pop();return a}function ht(){for(var e=this,s=[e];e=e.parent;)s.push(e);return s}function pt(){return Array.from(this)}function mt(){var e=[];return this.eachBefore(function(s){s.children||e.push(s)}),e}function ft(){var e=this,s=[];return e.each(function(t){t!==e&&s.push({source:t.parent,target:t})}),s}function*gt(){var e=this,s,t=[e],n,a,o;do for(s=t.reverse(),t=[];e=s.pop();)if(yield e,n=e.children)for(a=0,o=n.length;a<o;++a)t.push(n[a]);while(t.length)}function he(e,s){e instanceof Map?(e=[void 0,e],s===void 0&&(s=$t)):s===void 0&&(s=vt);for(var t=new Z(e),n,a=[t],o,r,i,u;n=a.pop();)if((r=s(n.data))&&(u=(r=Array.from(r)).length))for(n.children=r,i=u-1;i>=0;--i)a.push(o=r[i]=new Z(r[i])),o.parent=n,o.depth=n.depth+1;return t.eachBefore(wt)}function bt(){return he(this).eachBefore(yt)}function vt(e){return e.children}function $t(e){return Array.isArray(e)?e[1]:null}function yt(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function wt(e){var s=0;do e.height=s;while((e=e.parent)&&e.height<++s)}function Z(e){this.data=e,this.depth=this.height=0,this.parent=null}Z.prototype=he.prototype={constructor:Z,count:st,each:at,eachAfter:it,eachBefore:ot,find:rt,sum:ct,sort:lt,path:dt,ancestors:ht,descendants:pt,leaves:mt,links:ft,copy:bt,[Symbol.iterator]:gt};function xt(e){if(typeof e!="function")throw new Error;return e}function V(){return 0}function X(e){return function(){return e}}function kt(e){e.x0=Math.round(e.x0),e.y0=Math.round(e.y0),e.x1=Math.round(e.x1),e.y1=Math.round(e.y1)}function Te(e,s,t,n,a){for(var o=e.children,r,i=-1,u=o.length,d=e.value&&(n-s)/e.value;++i<u;)r=o[i],r.y0=t,r.y1=a,r.x0=s,r.x1=s+=r.value*d}Object.create(Z.prototype);function Me(e,s,t,n,a){for(var o=e.children,r,i=-1,u=o.length,d=e.value&&(a-t)/e.value;++i<u;)r=o[i],r.x0=s,r.x1=n,r.y0=t,r.y1=t+=r.value*d}var Re=(1+Math.sqrt(5))/2;function je(e,s,t,n,a,o){for(var r=[],i=s.children,u,d,h=0,f=0,c=i.length,m,p,g=s.value,b,v,w,x,T,N,O;h<c;){m=a-t,p=o-n;do b=i[f++].value;while(!b&&f<c);for(v=w=b,N=Math.max(p/m,m/p)/(g*e),O=b*b*N,T=Math.max(w/O,O/v);f<c;++f){if(b+=d=i[f].value,d<v&&(v=d),d>w&&(w=d),O=b*b*N,x=Math.max(w/O,O/v),x>T){b-=d;break}T=x}r.push(u={value:b,dice:m<p,children:i.slice(h,f)}),u.dice?Te(u,t,n,a,g?n+=p*b/g:o):Me(u,t,n,g?t+=m*b/g:a,o),g-=b,h=f}return r}var Ae=function e(s){function t(n,a,o,r,i){je(s,n,a,o,r,i)}return t.ratio=function(n){return e((n=+n)>1?n:1)},t}(Re);function St(){var e=Ae,s=!1,t=1,n=1,a=[0],o=V,r=V,i=V,u=V,d=V;function h(c){return c.x0=c.y0=0,c.x1=t,c.y1=n,c.eachBefore(f),a=[0],s&&c.eachBefore(kt),c}function f(c){var m=a[c.depth],p=c.x0+m,g=c.y0+m,b=c.x1-m,v=c.y1-m;b<p&&(p=b=(p+b)/2),v<g&&(g=v=(g+v)/2),c.x0=p,c.y0=g,c.x1=b,c.y1=v,c.children&&(m=a[c.depth+1]=o(c)/2,p+=d(c)-m,g+=r(c)-m,b-=i(c)-m,v-=u(c)-m,b<p&&(p=b=(p+b)/2),v<g&&(g=v=(g+v)/2),e(c,p,g,b,v))}return h.round=function(c){return arguments.length?(s=!!c,h):s},h.size=function(c){return arguments.length?(t=+c[0],n=+c[1],h):[t,n]},h.tile=function(c){return arguments.length?(e=xt(c),h):e},h.padding=function(c){return arguments.length?h.paddingInner(c).paddingOuter(c):h.paddingInner()},h.paddingInner=function(c){return arguments.length?(o=typeof c=="function"?c:X(+c),h):o},h.paddingOuter=function(c){return arguments.length?h.paddingTop(c).paddingRight(c).paddingBottom(c).paddingLeft(c):h.paddingTop()},h.paddingTop=function(c){return arguments.length?(r=typeof c=="function"?c:X(+c),h):r},h.paddingRight=function(c){return arguments.length?(i=typeof c=="function"?c:X(+c),h):i},h.paddingBottom=function(c){return arguments.length?(u=typeof c=="function"?c:X(+c),h):u},h.paddingLeft=function(c){return arguments.length?(d=typeof c=="function"?c:X(+c),h):d},h}(function e(s){function t(n,a,o,r,i){if((u=n._squarify)&&u.ratio===s)for(var u,d,h,f,c=-1,m,p=u.length,g=n.value;++c<p;){for(d=u[c],h=d.children,f=d.value=0,m=h.length;f<m;++f)d.value+=h[f].value;d.dice?Te(d,a,o,r,g?o+=(i-o)*d.value/g:i):Me(d,a,o,g?a+=(r-a)*d.value/g:r,i),g-=d.value}else n._squarify=u=je(s,n,a,o,r,i),u.ratio=s}return t.ratio=function(n){return e((n=+n)>1?n:1)},t})(Re);const Et=864e5;function oe(e,s){return Math.max(0,Math.floor((Date.parse(s)-Date.parse(e))/Et))}function S(e){return[...e].sort((s,t)=>Date.parse(s.date)-Date.parse(t.date))}function C(e){const s=new Map;for(const t of S(e))for(const n of t.changes){let a=n.kind==="R"&&n.from?s.get(n.from):s.get(n.path);n.kind==="R"&&n.from&&a&&(s.delete(n.from),a.path=n.path,s.set(n.path,a)),a||(a={path:n.path,alive:!0,firstTouched:t.date,lastTouched:t.date,commits:0,authors:{},shas:[]},s.set(n.path,a)),a.alive=n.kind!=="D",a.lastTouched=t.date,a.commits+=1,a.authors[t.author]=(a.authors[t.author]??0)+1,a.shas.push(t.sha)}return s}function I(e,s,t=365){const n=new Map;for(const o of S(e)){const r=n.get(o.author);r?(r.lastCommit=o.date,r.commits+=1):n.set(o.author,{name:o.author,firstCommit:o.date,lastCommit:o.date,commits:1,daysSilent:0})}const a=[];for(const o of n.values())o.daysSilent=oe(o.lastCommit,s),o.daysSilent>=t&&a.push(o);return a.sort((o,r)=>r.commits-o.commits)}function D(e){const s=Object.values(e).sort((a,o)=>o-a),t=s.reduce((a,o)=>a+o,0);if(t===0)return 0;let n=0;for(let a=0;a<s.length;a++)if(n+=s[a],n*2>=t)return a+1;return s.length}function ie(e,s,t){const n=oe(e.lastTouched,t),a=1-Math.exp(-n/540),o=Object.values(e.authors).reduce((d,h)=>d+h,0);let r=0;for(const[d,h]of Object.entries(e.authors))s.has(d)&&(r+=h);const i=o===0?0:r/o,u=.6*a+.4*i;return Math.min(1,Math.max(0,u))}function re(e,s,t){const n=e.commits>=Math.max(4,t*2);return n&&s>=.55?"haunted":n||s>=.7?"restless":"quiet"}function ee(e){const s=[...e.values()].map(t=>t.commits).sort((t,n)=>t-n);return s.length?s[Math.floor(s.length/2)]:0}const Lt=/(?:^|[^\w])#(\d{1,6})\b/g,Ct=/\(#(\d{1,6})\)\s*$/;function Ie(e){const s=[],t=Ct.exec(e.subject);t&&s.push({kind:"pr",ref:`#${t[1]}`,sha:e.sha});for(const n of e.subject.matchAll(Lt))t&&n[1]===t[1]||s.push({kind:"issue",ref:`#${n[1]}`,sha:e.sha});return/^revert\b/i.test(e.subject)&&s.push({kind:"revert",ref:e.subject,sha:e.sha}),s}function Tt(e,s){const n=C(e).get(s);if(!n)return;const a=new Map(e.map(f=>[f.sha,f])),o=n.shas.map(f=>a.get(f)).filter(Boolean),r=o[0],i=o[o.length-1],u=n.alive?void 0:i,d=o.filter((f,c)=>c>0&&(f.changes.length>=8||/^revert\b/i.test(f.subject))).slice(0,5),h=o.flatMap(Ie);return{path:s,alive:n.alive,born:r,lastTouch:i,removedBy:u,turningPoints:d,references:h,authors:n.authors}}function pe(e,s){const t=S(e).filter(r=>r.author===s);if(!t.length)return;const n=new Map;for(const r of t)for(const i of r.changes)n.set(i.path,(n.get(i.path)??0)+1);const a=[...n.entries()].sort((r,i)=>i[1]-r[1]).slice(0,5).map(([r])=>r),o=t.reduce((r,i)=>r+i.subject.length,0)/t.length;return{author:s,commits:t.length,first:t[0],last:t[t.length-1],favoriteFiles:a,lastSubjects:t.slice(-3).map(r=>r.subject),averageSubjectLength:Math.round(o)}}function me(e,s){const t=S(e),n=s??t[t.length-1]?.date??new Date().toISOString(),a=C(t),o=I(t,n),r=new Set(o.map(d=>d.name)),i=ee(a),u=[...a.values()].map(d=>{const h=ie(d,r,n);return{path:d.path,alive:d.alive,commits:d.commits,decay:h,busFactor:D(d.authors),haunting:re(d,h,i),lastTouched:d.lastTouched,firstTouched:d.firstTouched}});return{files:u,ghosts:o,deleted:u.filter(d=>!d.alive).map(d=>d.path),now:n}}const Y=e=>e.slice(0,7),Q=(e,s=100)=>e.length>s?e.slice(0,s-1).trimEnd()+"…":e,B=e=>e.slice(0,10);function Mt(e,s,t){const n=S(e),a=y=>y===s||y.startsWith(s.endsWith("/")?s:s+"/"),o=n.filter(y=>y.changes.some(E=>a(E.path)));if(!o.length)return;const r=n[n.length-1].date,u=[...C(n).values()].filter(y=>a(y.path)),d=u.filter(y=>y.alive),h=u.filter(y=>!y.alive),f=new Set(I(n,r).map(y=>y.name)),c={};for(const y of o)c[y.author]=(c[y.author]??0)+1;const m=Object.entries(c).sort((y,E)=>E[1]-y[1]).map(([y,E])=>`- ${y}: ${E} commits${f.has(y)?" (no longer active)":""}`),p=o.map(y=>({c:y,score:y.subject.length+y.changes.filter(E=>a(E.path)).length*3})).sort((y,E)=>E.score-y.score).slice(0,8).map(y=>y.c).sort((y,E)=>Date.parse(y.date)-Date.parse(E.date)),g=o.flatMap(Ie),b=o[0],v=o[o.length-1],w=D(c),x=`# Requirements: revive \`${s}\`

Generated by Exhume from git history. Every line below traces to a commit; check it before you rely on it.

## Introduction
\`${s}\` was introduced on ${B(b.date)} (${Y(b.sha)}: "${Q(b.subject)}") and last changed on ${B(v.date)} (${Y(v.sha)}: "${Q(v.subject)}"). It spans ${u.length} file(s): ${d.length} still present, ${h.length} removed.

## Requirements
${p.map((y,E)=>`### Requirement ${E+1}
**User story:** As a maintainer, I need the behaviour behind "${Q(y.subject)}" (${Y(y.sha)}, ${B(y.date)}) to keep working.

#### Acceptance criteria
1. WHEN the module is exercised THEN it SHALL still do what commit ${Y(y.sha)} introduced or fixed.
2. IF that behaviour regresses THEN a test SHALL fail.`).join(`

`)}
${g.length?`
## Linked discussions
${[...new Set(g.filter(y=>y.kind!=="revert").map(y=>y.ref))].map(y=>`- ${y}`).join(`
`)}
`:""}`,T=`# Design: revive \`${s}\`

## Who wrote it
${m.join(`
`)}

Bus factor for this module: ${w}. ${w<=1?"One person carried it. Their intent lives only in the commit messages below.":"Several people shared it."}

## Shape of the code
${u.sort((y,E)=>E.commits-y.commits).slice(0,12).map(y=>`- \`${y.path}\` ${y.alive?"":"(deleted) "}: ${y.commits} commit(s), last touched ${B(y.lastTouched)}`).join(`
`)}

## Decision trail
${p.map(y=>`- ${B(y.date)} ${Y(y.sha)} ${y.author}: ${Q(y.subject)}`).join(`
`)}
${h.length?`
## Removed pieces to reconsider
${h.slice(0,10).map(y=>`- \`${y.path}\` last touched ${B(y.lastTouched)}`).join(`
`)}
`:""}`,N=`# Tasks: revive \`${s}\`

- [ ] 1. Read the decision trail in design.md and confirm the intent still holds
- [ ] 2. Write characterization tests for the behaviour in each requirement
${h.slice(0,5).map((y,E)=>`- [ ] ${3+E}. Decide whether \`${y.path}\` should come back, and why it was removed`).join(`
`)}
- [ ] ${3+Math.min(5,h.length)}. Rebuild the module against the tests and update the docs
`,O=`---
inclusion: always
---
# History of \`${s}\` (from Exhume)

Do not rewrite this module without reading these notes first.

${p.map(y=>`- ${B(y.date)}: ${Q(y.subject)}`).join(`
`)}

${w<=1?"Only one author ever worked on this. Prefer small changes and keep their naming.":"Follow the existing conventions; several people agreed on them."}
`;return{module:s,requirements:x,design:T,tasks:N,steering:O}}function qe(e){const s=e.commits.map(([t,n,a,o,r])=>({sha:t,author:e.authors[n],email:"",date:new Date(a*1e3).toISOString(),subject:o,changes:r.map(([i,u,d])=>({kind:i,path:e.paths[u],...d!==void 0?{from:e.paths[d]}:{}}))}));return{repo:e.repo,generatedAt:e.generatedAt,head:e.head,commits:s}}function Rt(e){switch(e.status){case"added":case"copied":return{path:e.filename,kind:"A"};case"modified":case"changed":return{path:e.filename,kind:"M"};case"removed":return{path:e.filename,kind:"D"};case"renamed":return{path:e.filename,kind:"R",from:e.previous_filename};default:return null}}async function jt(e,s,t){const{perPage:n=100,maxPages:a=1,token:o,fetchFn:r}=t,i={Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};o&&(i.Authorization=`Bearer ${o}`);const u="https://api.github.com";async function d(f){const c=await r(f,{headers:i});if(!c.ok)throw new Error(`GitHub API error ${c.status} for ${f}`);return c.json()}const h=[];for(let f=1;f<=a;f++){const c=`${u}/repos/${e}/${s}/commits?per_page=${n}&page=${f}`,m=await d(c);if(!Array.isArray(m)||m.length===0)break;const p=await Promise.all(m.map(g=>d(`${u}/repos/${e}/${s}/commits/${g.sha}`)));for(const g of p){const b=g.commit.author,v=(g.files??[]).map(Rt).filter(x=>x!==null),w=g.commit.message.split(`
`)[0]??"";h.push({sha:g.sha,author:b?.name??"unknown",email:b?.email??"",date:b?.date??new Date(0).toISOString(),subject:w,changes:v})}if(m.length<n)break}return h}function te(e,s=15,t){const n=S(e),a=t??n.at(-1)?.date??new Date().toISOString(),o=C(n),r=I(n,a),i=new Set(r.map(h=>h.name)),u=ee(o),d=[];for(const h of o.values()){if(!h.alive)continue;const f=ie(h,i,a),c=re(h,f,u),m=D(h.authors),p=c==="haunted"?1:c==="restless"?.5:0,g=u>0?Math.min(1,h.commits/(2*u)):0,b=Math.round(40*p+30*f+20*(m===1?1:0)+10*g),v=[];c!=="quiet"&&v.push(c),f>=.55&&v.push(`decay ${f.toFixed(2)}`),m===1&&v.push("bus factor 1"),g>.5&&v.push(`${h.commits} rewrites`);const w=v.length?v.join(", "):`decay ${f.toFixed(2)}`;d.push({path:h.path,score:b,haunting:c,decay:f,busFactor:m,commits:h.commits,lastTouched:h.lastTouched,reason:w})}return d.sort((h,f)=>f.score-h.score||h.path.localeCompare(f.path)).slice(0,s)}function fe(e,s,t){const n=S(e),a=t??n.at(-1)?.date??new Date().toISOString(),o=pe(e,s);if(!o)return;const r=C(n),i=[];for(const u of r.values()){if(!u.alive)continue;const d=Object.keys(u.authors);d.length===1&&d[0]===s&&i.push(u.path)}return{author:o.author,firstCommit:o.first.date,lastCommit:o.last.date,commitCount:o.commits,daysSilent:oe(o.last.date,a),solelyOwned:i,lastSubjects:o.lastSubjects,favoriteFiles:o.favoriteFiles}}function De(e,s,t){const n=S(e),a=t??n.at(-1)?.date??new Date().toISOString(),r=C(n).get(s);if(!r)return[];const i=I(n,a),u=new Map(i.map(m=>[m.name,m])),d=Object.values(r.authors).reduce((m,p)=>m+p,0),h=Object.entries(r.authors).sort((m,p)=>p[1]-m[1]).map(([m,p])=>{const g=u.get(m);return{name:m,commits:p,share:d>0?p/d:0,departed:g!==void 0,daysSilent:g?g.daysSilent:oe(n.filter(b=>b.author===m).at(-1)?.date??a,a)}}),f=h.filter(m=>!m.departed),c=h.filter(m=>m.departed);return[...f,...c]}function At(e,s){const t=S(e),n=t.at(-1)?.date??new Date().toISOString(),a=me(e,s),o=te(e,15,s),r=I(t,n),i=[],u=f=>f.slice(0,10),d=a.files.filter(f=>f.haunting==="haunted").length,h=a.files.filter(f=>f.haunting==="restless").length;if(i.push("# HAUNTED.md"),i.push(""),i.push(`Generated ${u(n)}.`),i.push(""),i.push("## Summary"),i.push(""),i.push(`- ${a.files.filter(f=>f.alive).length} alive files, ${a.deleted.length} deleted`),i.push(`- ${d} haunted, ${h} restless`),i.push(`- ${r.length} departed contributor(s)`),i.push(""),i.push("## Curse List (top 15 by score)"),i.push(""),o.length===0)i.push("_No cursed files._");else{i.push("| Score | File | Haunting | Decay | Bus Factor | Reason |"),i.push("|------:|------|----------|------:|-----------:|--------|");for(const f of o)i.push(`| ${f.score} | \`${f.path}\` | ${f.haunting} | ${f.decay.toFixed(2)} | ${f.busFactor} | ${f.reason} |`)}if(i.push(""),i.push("## Obituaries"),i.push(""),r.length===0)i.push("_No departed contributors._");else for(const f of r.slice(0,5)){const c=fe(e,f.name,s);c&&(i.push(`### ${c.author}`),i.push(""),i.push(`- Active: ${u(c.firstCommit)} to ${u(c.lastCommit)}`),i.push(`- Commits: ${c.commitCount}`),i.push(`- Silent for: ${c.daysSilent} days`),c.solelyOwned.length>0&&i.push(`- Solely owns: ${c.solelyOwned.slice(0,5).map(m=>`\`${m}\``).join(", ")}`),c.lastSubjects.length>0&&i.push(`- Last words: ${c.lastSubjects.map(m=>`"${m}"`).join("; ")}`),i.push(""))}return i.join(`
`)}function $e(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function It(e,s){return e>=.5?"#7a1a1a":e>=.2?"#b5651d":"#3a5068"}function qt(e,s){const t=$e("haunted"),n=$e(`${e.files} files / ${e.departed} departed`),a=It(e.hauntedShare),o=Math.max(t.length*6.5+16,40),r=Math.max(n.length*6+16,40),i=o+r;return`<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="20" role="img" aria-label="${t}: ${n}">
  <title>${t}: ${n}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${i}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${o}" height="20" fill="#555"/>
    <rect x="${o}" width="${r}" height="20" fill="${a}"/>
    <rect width="${i}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Verdana,Geneva,sans-serif" font-size="11">
    <text x="${o/2}" y="15" fill="#010101" fill-opacity=".3" aria-hidden="true">${t}</text>
    <text x="${o/2}" y="14">${t}</text>
    <text x="${o+r/2}" y="15" fill="#010101" fill-opacity=".3" aria-hidden="true">${n}</text>
    <text x="${o+r/2}" y="14">${n}</text>
  </g>
</svg>`}function Dt(e,s,t="haunted"){return`![${`${t}: ${s.files} files / ${s.departed} departed`}](${e})`}function ye(e,s){const t=S(e),n=s??t.at(-1)?.date??new Date().toISOString(),a=me(e,n),o=C(t),r=I(t,n),i=a.files.filter(p=>p.alive),u=i.filter(p=>p.haunting==="haunted").length,d=i.length>0?u/i.length:0,h=i.length>0?i.reduce((p,g)=>p+g.decay,0)/i.length:0;let f=0;for(const p of o.values())p.alive&&D(p.authors)===1&&(f+=1);const c=i.length>0?f/i.length:0;ee(o);const m=te(e,3,n);return{commits:e.length,files:i.length,hauntedShare:d,avgDecay:h,departed:r.length,busFactorOneShare:c,topCursed:m}}function Oe(e,s,t){const n=[...S(e).slice(-1),...S(s).slice(-1)].map(i=>i.date).sort().at(-1)??new Date().toISOString(),a=ye(e,n),o=ye(s,n);let r;return a.hauntedShare>o.hauntedShare?r=`Repo A is more haunted (${(a.hauntedShare*100).toFixed(0)} % haunted files vs ${(o.hauntedShare*100).toFixed(0)} %).`:o.hauntedShare>a.hauntedShare?r=`Repo B is more haunted (${(o.hauntedShare*100).toFixed(0)} % haunted files vs ${(a.hauntedShare*100).toFixed(0)} %).`:a.avgDecay>o.avgDecay?r=`Repos are tied on haunted share; Repo A has higher average decay (${a.avgDecay.toFixed(2)} vs ${o.avgDecay.toFixed(2)}).`:o.avgDecay>a.avgDecay?r=`Repos are tied on haunted share; Repo B has higher average decay (${o.avgDecay.toFixed(2)} vs ${a.avgDecay.toFixed(2)}).`:r="Both repos are equally haunted.",{a,b:o,verdict:r}}const F=e=>e.slice(0,10),M=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");function He(e,s=20,t){const n=S(e),a=t??n.at(-1)?.date??new Date().toISOString(),o=I(n,a),r=new Map(e.map(u=>[u.sha,u])),i=[];for(const u of o){const d=pe(e,u.name);if(!d)continue;const f=(r.get(d.last.sha)??d.last).changes[0]?.path??"";i.push({author:u.name,lastCommit:d.last.date,daysSilent:u.daysSilent,message:d.last.subject,file:f})}return i.sort((u,d)=>u.daysSilent-d.daysSilent).slice(0,s)}function Be(e,s,t){const n=S(e);t??n.at(-1)?.date??new Date().toISOString();const a=C(n),o=[],r=[];for(const i of a.values()){if(!i.alive||!(s in i.authors))continue;const u={};for(const[c,m]of Object.entries(i.authors))c!==s&&(u[c]=m);if(!(Object.keys(u).length>0)){o.push(i.path);continue}const h=D(i.authors),f=D(u);h>1&&f===1&&r.push(i.path)}return{author:s,orphaned:o,dropsToOne:r,summary:{orphanedCount:o.length,dropsToOneCount:r.length,totalAffected:o.length+r.length}}}function Fe(e,s=12){const t=S(e);if(t.length===0)return[];const n=Date.parse(t[0].date),a=Date.parse(t.at(-1).date),o=Math.max(2,s),r=a===n?0:(a-n)/(o-1),i=[];for(let u=0;u<o;u++){const d=a===n?a:n+Math.round(r*u),h=new Date(d).toISOString(),f=t.filter(x=>Date.parse(x.date)<=d);if(f.length===0){i.push({date:h,hauntedShare:0,departedCount:0,busFactorOneShare:0});continue}const c=C(f),m=I(f,h),p=new Set(m.map(x=>x.name)),g=ee(c),b=[...c.values()].filter(x=>x.alive);if(b.length===0){i.push({date:h,hauntedShare:0,departedCount:m.length,busFactorOneShare:0});continue}let v=0,w=0;for(const x of b){const T=ie(x,p,h);re(x,T,g)==="haunted"&&v++,D(x.authors)===1&&w++}i.push({date:h,hauntedShare:v/b.length,departedCount:m.length,busFactorOneShare:w/b.length})}return i}function Ot(e,s,t){const n=S(e),a=n.at(-1)?.date??new Date().toISOString(),o=s.toLowerCase(),r=C(n),i=[...r.keys()],u=new Set;for(const c of e)u.add(c.author);function d(){let c,m=0;for(const p of i)o.includes(p.toLowerCase())&&p.length>m&&(c=p,m=p.length);if(c)return c;for(const p of i){const g=p.split("/").at(-1).toLowerCase();if(o.includes(g))return p}}function h(){for(const c of u)if(o.includes(c.toLowerCase()))return c}if(/if .*(leaves|quits|goes|left|departed)/.test(o)){const c=h();if(c){const m=Be(e,c,a),p=[c,...m.orphaned.slice(0,5),...m.dropsToOne.slice(0,5)],g=m.orphaned.slice(0,5).map(w=>`  - ${w}`).join(`
`),b=m.dropsToOne.slice(0,5).map(w=>`  - ${w}`).join(`
`);return{intent:"ifLeaves",answer:[`If ${c} leaves:`,`  ${m.summary.orphanedCount} file(s) would become orphaned (no other owner):`,g||"    (none)",`  ${m.summary.dropsToOneCount} file(s) would drop to bus factor 1:`,b||"    (none)"].join(`
`),citations:p}}}if(/last words|final commit|goodbye|farewell|last message/.test(o)){const c=h();if(c){const b=pe(e,c);if(!b)return{intent:"lastWords",answer:`No commits found by "${c}".`,citations:[]};const v=[b.last.sha,...b.favoriteFiles.slice(0,3)];return{intent:"lastWords",answer:`${b.author}'s last commit was on ${F(b.last.date)}: "${b.last.subject}"
Favourite files: ${b.favoriteFiles.join(", ")}`,citations:v}}const m=He(e,5,a);if(!m.length)return{intent:"lastWords",answer:"No departed authors found.",citations:[]};const p=m.map(b=>b.author);return{intent:"lastWords",answer:`Last words from departed authors:
`+m.map(b=>`  ${b.author} (${F(b.lastCommit)}): "${b.message}"`).join(`
`),citations:p}}if(/who (owns|wrote|should (i |we )?ask|knows|is responsible)/.test(o)){const c=d();if(c){const m=De(e,c,a),p=[c,...m.slice(0,3).map(v=>v.name)],g=m.slice(0,5).map(v=>`  ${v.departed?"[departed] ":""}${v.name}: ${Math.round(v.share*100)}%`);return{intent:"whoToAsk",answer:`Who to ask about ${c}:
${g.join(`
`)}`,citations:p}}}if(/\bwhy\b/.test(o)){const c=d();if(c){const m=r.get(c),p=new Map(e.map(w=>[w.sha,w])),g=m?p.get(m.shas[0]):void 0,b=[c];return g&&b.push(g.sha),{intent:"whyExists",answer:m?[`${c} was first touched on ${F(m.firstTouched)}${g?` in ${g.sha.slice(0,7)}: "${g.subject}"`:""}.`,`Last touched ${F(m.lastTouched)}.`,`Authors: ${Object.keys(m.authors).join(", ")}.`].join(" "):`No history found for "${c}".`,citations:b}}}if(/cursed|haunted|risky|worst|most problematic/.test(o)){const c=te(e,5,a),m=c.map(g=>g.path);return{intent:"curseList",answer:`Top cursed files:
`+c.map(g=>`  [${g.score}] ${g.path} – ${g.reason}`).join(`
`),citations:m}}if(/\b(left|departed|gone|quit|no longer active|ghosts?|who left)\b/.test(o)){const c=I(n,a),m=c.slice(0,10).map(g=>g.name);return{intent:"departed",answer:c.length?`${c.length} departed contributor(s):
`+c.slice(0,10).map(g=>`  ${g.name}: silent ${g.daysSilent} days`).join(`
`):"No departed contributors found.",citations:m}}if(/bus factor/.test(o)){const c=d();if(c){const g=r.get(c),b=g?D(g.authors):0,v=[c];return{intent:"busFactor",answer:`Bus factor for ${c}: ${b}.`,citations:v}}let m=0,p=0;for(const g of r.values())g.alive&&(p++,D(g.authors)===1&&m++);return{intent:"busFactor",answer:`${m} of ${p} alive files have bus factor 1.`,citations:[]}}return{intent:"unknown",answer:["I don't recognise that question. Here are questions I can answer:","  - Why does <file> exist?","  - Who owns / should I ask about <file>?","  - What is most cursed or haunted?","  - Who has left or is departed?","  - What happens if <author> leaves?","  - What are the last words of departed contributors?","  - What is the bus factor for <file>?"].join(`
`),citations:[]}}function Ht(e,s,t){const n=S(e),a=n.at(-1)?.date??new Date().toISOString(),o=te(e,15,a),r=I(n,a),i=C(n),u=[...i.values()].filter(b=>b.alive),d=new Set(r.map(b=>b.name)),h=ee(i);let f=0,c=0;for(const b of u){const v=ie(b,d,a),w=re(b,v,h);w==="haunted"?f++:w==="restless"&&c++}const m=[...i.values()].filter(b=>!b.alive),p=[];for(const b of r.slice(0,5)){const v=fe(e,b.name,a);if(!v)continue;const w=v.solelyOwned.slice(0,5).map(T=>`<li><code>${M(T)}</code></li>`).join(""),x=v.lastSubjects.map(T=>`<li>&ldquo;${M(T)}&rdquo;</li>`).join("");p.push(`
      <section class="obit">
        <h3>${M(v.author)}</h3>
        <ul>
          <li>Active: ${M(F(v.firstCommit))} to ${M(F(v.lastCommit))}</li>
          <li>Commits: ${v.commitCount}</li>
          <li>Silent for ${v.daysSilent} days</li>
          ${v.solelyOwned.length?`<li>Solely owns: <ul>${w}</ul></li>`:""}
          ${v.lastSubjects.length?`<li>Last words: <ul>${x}</ul></li>`:""}
        </ul>
      </section>`)}const g=o.map(b=>`
    <tr>
      <td class="score">${b.score}</td>
      <td><code>${M(b.path)}</code></td>
      <td class="haunting haunting--${b.haunting}">${M(b.haunting)}</td>
      <td class="num">${b.decay.toFixed(2)}</td>
      <td class="num">${b.busFactor}</td>
      <td>${M(b.reason)}</td>
    </tr>`).join("");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HAUNTED – ${M(s)}</title>
<style>
  /* Thermal palette from design-language.md */
  :root {
    --bg:       #07041c;
    --text:     #ffe9b8;
    --hot:      #fff6c8;
    --amber:    #ffb12e;
    --crimson:  #e2335b;
    --magenta:  #6b1a8f;
    --cold:     #140b4a;
    --accent:   #ff3d6e;
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'Share Tech Mono', 'Courier New', monospace;
    padding: 2rem;
    line-height: 1.6;
  }
  h1 { color: var(--amber); font-size: 1.8rem; letter-spacing: .15em; text-transform: uppercase; margin-bottom: .25rem; }
  h2 { color: var(--amber); font-size: 1rem; letter-spacing: .12em; text-transform: uppercase; margin: 2rem 0 .75rem; border-bottom: 1px solid var(--magenta); padding-bottom: .25rem; }
  h3 { color: var(--accent); font-size: .9rem; letter-spacing: .1em; text-transform: uppercase; margin-bottom: .5rem; }
  code { color: var(--hot); font-size: .85em; }
  .meta { color: var(--amber); font-size: .8rem; letter-spacing: .1em; text-transform: uppercase; margin-bottom: 2rem; }
  .summary { display: flex; gap: 2rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
  .stat { display: flex; flex-direction: column; }
  .stat__label { font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: var(--amber); }
  .stat__value { font-size: 2rem; color: var(--hot); }
  table { border-collapse: collapse; width: 100%; font-size: .85rem; }
  thead { color: var(--amber); font-size: .7rem; letter-spacing: .1em; text-transform: uppercase; }
  td, th { padding: .4rem .6rem; text-align: left; border-bottom: 1px solid #1e1a40; }
  .score { color: var(--crimson); font-weight: bold; }
  .num { text-align: right; }
  .haunting--haunted { color: var(--accent); }
  .haunting--restless { color: var(--amber); }
  .haunting--quiet { color: var(--text); }
  .obit { margin-bottom: 1.5rem; }
  ul { margin-left: 1.5rem; }
  li { margin-bottom: .2rem; }
</style>
</head>
<body>
<h1>HAUNTED</h1>
<p class="meta">${M(s)} &middot; Generated ${M(F(a))}</p>

<h2>Summary</h2>
<div class="summary">
  <div class="stat"><span class="stat__label">Alive files</span><span class="stat__value">${u.length}</span></div>
  <div class="stat"><span class="stat__label">Deleted</span><span class="stat__value">${m.length}</span></div>
  <div class="stat"><span class="stat__label">Haunted</span><span class="stat__value">${f}</span></div>
  <div class="stat"><span class="stat__label">Restless</span><span class="stat__value">${c}</span></div>
  <div class="stat"><span class="stat__label">Departed</span><span class="stat__value">${r.length}</span></div>
</div>

<h2>Curse List (top 15 by score)</h2>
${o.length===0?"<p><em>No cursed files.</em></p>":`<table>
  <thead><tr><th>Score</th><th>File</th><th>Haunting</th><th class="num">Decay</th><th class="num">Bus&nbsp;Factor</th><th>Reason</th></tr></thead>
  <tbody>${g}</tbody>
</table>`}

<h2>Obituaries</h2>
${r.length===0?"<p><em>No departed contributors.</em></p>":p.join(`
`)}

</body>
</html>`}const we=6e3;function Bt(e,s,t){const n=e.replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,""),a=`Revive \`${s}\``,o=`

_(Body truncated — see resurrect bundle for full spec.)_`;let r=t.requirements;const i=`https://github.com/${n}/issues/new`,u=encodeURIComponent(a),d=g=>`${i}?title=${u}&body=${encodeURIComponent(g)}`,h=d(r);if(h.length<=we)return h;const f=o;let c=0,m=r.length;for(;c<m;){const g=Math.floor((c+m+1)/2),b=r.slice(0,g)+f;d(b).length<=we?c=g:m=g-1}const p=r.slice(0,c)+f;return d(p)}function Pe(e){const{err:s,status:t,resetAt:n,repo:a}=e;return t===404?{kind:"notFound",headline:a?`"${a}" was not found on GitHub.`:"Repository not found.",detail:"Check the owner/repo spelling. Private repos require a token.",status:t}:t===403||t===429?{kind:"rateLimit",headline:"GitHub rate limit reached.",detail:"You have hit the anonymous API limit (60 requests/hour).",status:t,resetAt:n}:!t||t===0?{kind:"network",headline:"Network request failed.",detail:s instanceof Error?s.message:"Check your connection and try again."}:{kind:"network",headline:`Unexpected error (HTTP ${t}).`,detail:s instanceof Error?s.message:String(s??"Unknown error"),status:t}}function _e(e){return{kind:"invalid",headline:`"${e}" is not a valid owner/repo.`,detail:'Use the format "owner/repo", e.g. "request/request".'}}function Ne(e){return{kind:"empty",headline:`No commits found in "${e}".`,detail:"The repository may be empty or its history may be unavailable."}}function Ft(e){return{kind:"noHistory",headline:`No history found for "${e}".`,detail:"The file may have been renamed or added in an untracked commit."}}function W(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function J(e,s={}){const t=Pt(e.kind),{actionLabel:n,actionData:a="action",actionValue:o="",showTokenAction:r}=s,i=e.detail?`<p class="meta state-detail">${W(e.detail)}</p>`:"",u=e.kind==="rateLimit"&&e.resetAt?`<p class="meta state-reset">Rate limit resets at ${W(_t(e.resetAt))}.</p>`:"",d=r||e.kind==="rateLimit"?'<button class="btn2" data-state-token="1">Set GitHub token →</button>':"",h=n?`<button class="btn1" data-${W(a)}="${W(o)}">${W(n)}</button>`:"",f=e.kind==="network"?'<button class="btn2" data-state-retry="1">Retry</button>':"";return`<div class="state-panel">
  <div class="state-icon">${t}</div>
  <p class="state-headline">${W(e.headline)}</p>
  ${i}
  ${u}
  <div class="actions">${h}${f}${d}</div>
</div>`}function Pt(e){switch(e){case"invalid":return"⊘";case"notFound":return"∅";case"rateLimit":return"◎";case"network":return"⚡";case"empty":return"□";case"noHistory":return"?";case"emptySearch":return"○"}}function _t(e){const s=new Date(e*1e3),t=s.getHours().toString().padStart(2,"0"),n=s.getMinutes().toString().padStart(2,"0");return`${t}:${n}`}function ne(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function xe(e){return e.slice(0,4)}function Nt(e){const s=`${xe(e.first)}–${xe(e.last)}`,[t,n]=e.repo.split("/");return`<button class="landing-card" data-repo="${ne(e.repo)}" aria-label="${ne(e.repo)}">
    <span class="lc-owner">${ne(t)}/</span><span class="lc-name">${ne(n)}</span>
    <span class="lc-meta">${e.commits.toLocaleString()} commits &middot; ${s}</span>
  </button>`}function We(e,s,t){e.innerHTML=`
<div class="landing">
  <header class="landing-header">
    <div class="landing-mark">EXHUME</div>
    <p class="landing-tagline">Ask the dead why any file is still here.</p>
    <p class="landing-sub">Reads git history. No model, no guessing. Every answer cites a commit.</p>
  </header>

  <section class="landing-crypt">
    <h2 class="landing-section-label">The Crypt</h2>
    <div class="landing-grid">
      ${s.map(Nt).join("")}
    </div>
  </section>

  <section class="landing-raise">
    <h2 class="landing-section-label">Raise any public repo</h2>
    <form class="landing-form" id="landing-summon">
      <input id="landing-repoq" class="landing-input" placeholder="owner/repo"
             autocomplete="off" spellcheck="false" aria-label="owner/repo" />
      <button type="submit" class="btn1">Raise</button>
    </form>
    <p class="landing-hint">GitHub API &middot; first 25 commits &middot; set a token for 100</p>
  </section>
</div>`,e.querySelectorAll(".landing-card").forEach(a=>{a.addEventListener("click",()=>t(a.dataset.repo))}),document.getElementById("landing-summon").addEventListener("submit",a=>{a.preventDefault();const o=document.getElementById("landing-repoq").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,"");/^[\w.-]+\/[\w.-]+$/.test(o)&&t(o)})}function A(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}const Ue=["Why does <file> exist?","Who owns / should I ask about <file>?","What is most cursed or haunted?","Who has left or is departed?","What happens if <author> leaves?","What are the last words of departed contributors?","What is the bus factor for <file>?"];function Wt(e){const s=new Set,t=new Set;for(const r of e){s.add(r.author);for(const i of r.changes)i.kind!=="D"&&t.add(i.path)}const n=[...s].slice(0,4),a=[...t].filter(r=>r.includes(".")).sort((r,i)=>r.length-i.length).slice(0,6),o=[];for(a[0]&&o.push(`Why does ${a[0]} exist?`),a[1]&&o.push(`Who owns ${a[1]}?`),n[0]&&o.push(`What happens if ${n[0]} leaves?`),n[1]?o.push(`What are the last words of ${n[1]}?`):o.push("Who has left?");o.length<4;)o.push(Ue[o.length]??"What is most haunted?");return o.slice(0,4)}function Ut(e,s,t,n){return e.length?`<div class="seance-citations">${e.map(o=>/^[0-9a-f]{7,40}$/i.test(o)?`<span class="seance-sha">${A(o.slice(0,7))}</span>`:n.has(o)?`<button class="seance-file-link" data-path="${A(o)}">${A(o)}</button>`:`<span class="seance-author">${A(o)}</span>`).join(" · ")}</div>`:""}function zt(e){return{ifLeaves:"If leaves",lastWords:"Last words",whoToAsk:"Who to ask",whyExists:"Why exists",curseList:"Curse list",departed:"Departed",busFactor:"Bus factor",unknown:"Unknown"}[e]??e}function Gt(e,s="",t=null){const a=Wt(e.commits).map(i=>`<button class="seance-example" data-q="${A(i)}">${A(i)}</button>`).join(""),o=t?`<div class="seance-answer">
        <div class="seance-intent-label">${A(zt(t.intent))}</div>
        <pre class="seance-text">${A(t.answer)}</pre>
        ${t.intent==="unknown"?`<ul class="seance-supported">${Ue.map(i=>`<li>${A(i)}</li>`).join("")}</ul>`:""}
      </div>`:"",r=t?Ut(t.citations,e.onFilePick,e.onLoad,e.knownPaths):"";return`<p class="eyebrow">Seance</p>
<p class="verdict">Ask the history a question.</p>
<div class="seance-input-row">
  <input id="seance-q" class="seance-input" placeholder="Why does src/index.ts exist?" autocomplete="off" spellcheck="false" value="${A(s)}" aria-label="Question for the seance" />
  <button class="btn1" id="seance-ask">Ask</button>
</div>
<div class="seance-examples">${a}</div>
${o}
${r}
<p class="seance-provenance">Answered from git history. No AI, no network.</p>`}function Vt(e,s,t){const n=o=>{if(!o.trim())return;const r=Ot(s.commits,o);t(o,r)},a=e.querySelector("#seance-q");e.querySelector("#seance-ask")?.addEventListener("click",()=>{n(a?.value.trim()??"")}),a?.addEventListener("keydown",o=>{o.key==="Enter"&&n(a.value.trim())}),e.querySelectorAll(".seance-example").forEach(o=>{o.addEventListener("click",()=>{const r=o.dataset.q??"";a&&(a.value=r),n(r)})}),e.querySelectorAll(".seance-file-link").forEach(o=>{o.addEventListener("click",()=>s.onFilePick(o.dataset.path))})}function R(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function Xt(e){return e.slice(0,4)}function Yt(e){return e>=730?`${Math.floor(e/365)} years`:e>=60?`${Math.floor(e/30)} months`:`${e} days`}function Qt(e){return e.length?`<div class="lw-list">${e.map(t=>{const n=t.file?`<span class="lw-file">${R(t.file)}</span>`:"";return`<div class="lw-row">
      <button class="lw-author btn" data-obit="${R(t.author)}">
        <span class="n">${R(t.author)}</span>
        <span class="s">silent ${R(Yt(t.daysSilent))}</span>
      </button>
      <p class="quote lw-msg">"${R(t.message)}"</p>
      ${n?`<p class="meta lw-file-line">last touched ${n}</p>`:""}
    </div>`}).join("")}</div>`:'<p class="meta">No departed authors found.</p>'}function Jt(e){if(!e.summary.totalAffected)return'<section><h3>If they leave</h3><p class="meta">No files would be orphaned or drop to bus factor 1.</p></section>';const s=e.orphaned.slice(0,10).map(o=>`<div class="spirit btn" data-pick="${R(o)}"><span class="n">${R(o)}</span><span class="s">orphaned</span></div>`).join(""),t=e.dropsToOne.slice(0,10).map(o=>`<div class="spirit btn" data-pick="${R(o)}"><span class="n">${R(o)}</span><span class="s">bus factor → 1</span></div>`).join(""),n=e.orphaned.length?`<div class="ifl-group">
        <p class="ifl-label">${e.orphaned.length} file${e.orphaned.length!==1?"s":""} orphaned (no other owner)</p>
        ${s}
      </div>`:"",a=e.dropsToOne.length?`<div class="ifl-group">
        <p class="ifl-label">${e.dropsToOne.length} file${e.dropsToOne.length!==1?"s":""} drop to bus factor 1</p>
        ${t}
      </div>`:"";return`<section class="ifl-section">
    <h3>If they leave</h3>
    <p class="meta">${e.summary.totalAffected} file${e.summary.totalAffected!==1?"s":""} at risk.</p>
    ${n}
    ${a}
  </section>`}function Kt(e,s){const t=He(e,30);return`
    <p class="eyebrow">The departed</p>
    ${ze(s)}
    ${Qt(t)}`}function Zt(e,s,t){const n=t.slice(0,40).map(a=>`<div class="spirit btn gone" data-obit="${R(a.name)}"><span class="n">${R(a.name)}</span><span class="s">${a.commits} commits · ${Xt(a.lastCommit)}</span></div>`).join("");return`
    <p class="eyebrow">The departed</p>
    ${ze(s)}
    <section style="margin-top:0"><h3>${t.length} authors who never came back</h3>
      ${n||'<p class="meta">Everyone is still around.</p>'}
    </section>`}function ze(e){return`<div class="departed-toggle">
    <button class="dep-toggle-btn${e==="obituaries"?" active":""}" data-dep-view="obituaries">Obituaries</button>
    <span class="dep-toggle-sep">|</span>
    <button class="dep-toggle-btn${e==="lastwords"?" active":""}" data-dep-view="lastwords">Last words</button>
  </div>`}function ue(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function en(e){return e.slice(0,10)}function tn(e){return e.slice(0,4)}const Ge="#ff3d6e",Ve="#ffb12e",Xe="#7a54a8",k={top:18,right:40,bottom:36,left:44};function le(e){return e.length?e.map((s,t)=>`${t===0?"M":"L"}${s[0].toFixed(1)},${s[1].toFixed(1)}`).join(" "):""}const nn=[0,.25,.5,.75,1];function sn(e){return`${Math.round(e*100)}%`}function an(e,s,t){if(!e.length)return`<text x="${s/2}" y="${t/2}" text-anchor="middle" fill="#7a54a8" font-size="13">No data</text>`;const n=s-k.left-k.right,a=t-k.top-k.bottom,o=v=>k.left+(e.length>1?v/(e.length-1)*n:n/2),r=v=>k.top+(1-v)*a,i=Math.max(...e.map(v=>v.departedCount),1),u=v=>r(v/i),d=le(e.map((v,w)=>[o(w),r(v.hauntedShare)])),h=le(e.map((v,w)=>[o(w),r(v.busFactorOneShare)])),f=le(e.map((v,w)=>[o(w),u(v.departedCount)])),c=[0,Math.floor((e.length-1)/2),e.length-1].filter((v,w,x)=>x.indexOf(v)===w).map(v=>`<text x="${o(v).toFixed(1)}" y="${k.top+a+20}" text-anchor="middle" font-size="10" fill="#7a54a8">${ue(tn(e[v].date))}</text>`),m=nn.map(v=>{const w=r(v).toFixed(1);return`<line x1="${k.left-4}" x2="${k.left}" y1="${w}" y2="${w}" stroke="#2a1a6e"/>
    <text x="${k.left-6}" y="${parseFloat(w)+4}" text-anchor="end" font-size="9" fill="#7a54a8">${sn(v)}</text>`}).join(""),g=[0,Math.round(i/2),i].map(v=>{const w=u(v).toFixed(1),x=k.left+n;return`<line x1="${x}" x2="${x+4}" y1="${w}" y2="${w}" stroke="#2a1a6e"/>
    <text x="${x+6}" y="${parseFloat(w)+4}" text-anchor="start" font-size="9" fill="#7a54a8">${v}</text>`}).join(""),b=e.map((v,w)=>`<circle class="trend-dot" cx="${o(w).toFixed(1)}" cy="${r(v.hauntedShare).toFixed(1)}" r="5" fill="transparent" stroke="transparent" data-idx="${w}" data-date="${ue(v.date)}" data-haunted="${v.hauntedShare.toFixed(3)}" data-bf1="${v.busFactorOneShare.toFixed(3)}" data-dep="${v.departedCount}"/>`).join("");return`
<line x1="${k.left}" x2="${k.left+n}" y1="${k.top+a}" y2="${k.top+a}" stroke="#2a1a6e"/>
<line x1="${k.left}" x2="${k.left}" y1="${k.top}" y2="${k.top+a}" stroke="#2a1a6e"/>
${m}
${g}
${c.join("")}
<path d="${d}" fill="none" stroke="${Ge}" stroke-width="2" class="trend-line"/>
<path d="${h}" fill="none" stroke="${Ve}" stroke-width="2" class="trend-line"/>
<path d="${f}" fill="none" stroke="${Xe}" stroke-width="1.5" stroke-dasharray="4 2" class="trend-line"/>
${b}`}function on(){return`<div class="trend-legend">
    <span class="trend-leg" style="--lc:${Ge}">Haunted share</span>
    <span class="trend-leg" style="--lc:${Ve}">Bus-factor-1 share</span>
    <span class="trend-leg trend-leg--dash" style="--lc:${Xe}">Departed authors (right axis)</span>
  </div>`}function rn(e,s=380,t=220){if(e.length<40)return`<p class="eyebrow">Trend</p>
<p class="verdict">Not enough history.</p>
<p class="meta">The trend chart needs at least <em>40 commits</em> to show meaningful patterns. This repo has ${e.length}.</p>`;const n=Fe(e,16),a=an(n,s,t);return`<p class="eyebrow">Trend</p>
<p class="verdict">How the haunting grew.</p>
<div class="trend-wrap">
  <svg id="trend-svg" class="trend-svg" viewBox="0 0 ${s} ${t}" preserveAspectRatio="xMidYMid meet" width="100%" style="height:${t}px">
    ${a}
  </svg>
  <div id="trend-tooltip" class="trend-tip" hidden></div>
</div>
${on()}
<p class="meta trend-hint">Click a point to jump the timeline to that date.</p>`}function cn(e,s,t){const n=e.querySelector("#trend-svg"),a=e.querySelector("#trend-tooltip");!n||!a||n.querySelectorAll(".trend-dot").forEach(o=>{o.addEventListener("mouseenter",r=>{const i=parseInt(o.dataset.idx??"0",10),u=s[i];if(!u)return;a.innerHTML=`<span class="trend-tip-date">${ue(en(u.date))}</span>
        <span>Haunted: ${(u.hauntedShare*100).toFixed(0)}%</span>
        <span>BF1: ${(u.busFactorOneShare*100).toFixed(0)}%</span>
        <span>Departed: ${u.departedCount}</span>`,a.hidden=!1;const d=n.getBoundingClientRect(),h=r.clientX-d.left+10,f=r.clientY-d.top+10;a.style.left=`${Math.min(h,d.width-160)}px`,a.style.top=`${f}px`}),o.addEventListener("mouseleave",()=>{a.hidden=!0}),o.addEventListener("click",()=>{t(o.dataset.date??"")})})}const se=[[255,246,200],[255,177,46],[226,51,91],[107,26,143],[30,16,70]];function ln(e){const s=Math.max(0,Math.min(1,e))*(se.length-1),t=Math.min(Math.floor(s),se.length-2),n=s-t,a=se[t].map((o,r)=>Math.round(o+(se[t+1][r]-o)*n));return`rgb(${a[0]},${a[1]},${a[2]})`}function dn(e,s){const t=s.map(a=>a.date).sort(),n=Oe(s,s).a;return{repo:e,from:(t[0]??"").slice(0,4),to:(t[t.length-1]??"").slice(0,4),commits:n.commits,hauntedPct:Math.round(n.hauntedShare*100),departed:n.departed}}function un(e){const n=document.createElement("canvas");n.width=1200,n.height=630;const a=n.getContext("2d"),o='"Share Tech Mono", "DejaVu Sans Mono", ui-monospace, monospace';a.fillStyle="#07041c",a.fillRect(0,0,1200,630),a.strokeStyle="#ffb12e",a.lineWidth=4;for(const[i,u,d,h]of[[40,40,1,1],[1160,40,-1,1],[40,590,1,-1],[1160,590,-1,-1]])a.beginPath(),a.moveTo(i+d*60,u),a.lineTo(i,u),a.lineTo(i,u+h*60),a.stroke();a.textBaseline="alphabetic",a.fillStyle="#ffb12e",a.font=`bold 30px ${o}`,a.fillText("EXHUME",90,110),a.fillStyle="#d08ab4",a.font=`20px ${o}`,a.fillText("ask the dead why",260,110),a.fillStyle="#ffe9b8",a.font=`bold ${e.repo.length<22?64:48}px ${o}`,a.fillText(e.repo,90,235),a.fillStyle="#d08ab4",a.font=`26px ${o}`,a.fillText(`${e.from} to ${e.to}  |  from git history`,90,295),[[e.commits.toLocaleString("en-US"),"commits"],[`${e.hauntedPct}%`,"files haunted"],[e.departed.toLocaleString("en-US"),"authors departed"]].forEach(([i,u],d)=>{a.fillStyle="#ffb12e",a.font=`bold 52px ${o}`,a.fillText(i,90+d*280,400),a.fillStyle="#ffe9b8",a.font=`20px ${o}`,a.fillText(u,90+d*280,435)});for(let i=0;i<600;i++)a.fillStyle=ln(i/600),a.fillRect(90+i,520,1,16);return a.fillStyle="#d08ab4",a.font=`18px ${o}`,a.textAlign="left",a.fillText("alive and tended",90,566),a.textAlign="right",a.fillText("orphaned, long untouched",690,566),a.fillText("swayamsgit.github.io/exhume",1110,570),n}function hn(e){un(e).toBlob(s=>{if(!s)return;const t=document.createElement("a");t.href=URL.createObjectURL(s),t.download=`exhume-${e.repo.replace("/","-")}.png`,t.click()},"image/png")}const P=document.getElementById("app"),l={entries:[],repo:"",snap:null,report:null,commits:[],bySha:new Map,rows:new Map,sel:null,showDead:!1,tab:"dossier",ghost:"",obituaryAuthor:"",departedView:"obituaries",timelineIdx:0,viewCommits:[],viewReport:null,viewRows:new Map,compareRepo:"",compareCommits:null,compareLoading:!1,compareError:"",seanceQuestion:"",seanceAnswer:null,loadError:null,retryRepo:""},pn=["thermal"],ke={crypt:["#d8cfb8","#a89c7a","#7a6249","#4a362e","#261d19"],lantern:["#f0d79c","#c19a55","#7c5a34","#3a3326","#121c15"],ledger:["#efe6cd","#b9a883","#7b6a4c","#3b3024","#15100c"],phosphor:["#b6ffd9","#4fe39c","#1f9467","#0c4a36","#04150f"],thermal:["#fff6c8","#ffb12e","#e2335b","#6b1a8f","#140b4a"],xray:["#f1faff","#9fd2f0","#4f86ad","#1f4260","#0b1826"],specimen:["#f8e6b4","#dca445","#9a5420","#552a12","#22110a"]};function mn(){return document.documentElement.dataset.theme||"crypt"}function fn(e){document.documentElement.dataset.theme=e;const s=new URL(location.href);s.searchParams.set("theme",e),history.replaceState(null,"",s),document.querySelectorAll(".themes button").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.t===e))),l.viewReport&&_()}const $=e=>e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]),j=e=>e.slice(0,10),q=e=>e.slice(0,4),U=(e,s)=>e.length>s?e.slice(0,s-1)+"…":e,K=e=>e>=730?`${Math.floor(e/365)} years`:e>=60?`${Math.floor(e/30)} months`:`${e} days`,gn=()=>new Set(l.viewReport.ghosts.map(e=>e.name));function bn(e){const s=ke[mn()]??ke.crypt,t=Math.min(.9999,Math.max(0,e))*(s.length-1),n=Math.floor(t),a=t-n,o=s[n],r=s[n+1],i=(d,h)=>parseInt(d.slice(1+h*2,3+h*2),16),u=d=>Math.round(i(o,d)+(i(r,d)-i(o,d))*a);return`rgb(${u(0)},${u(1)},${u(2)})`}function ge(){const e=l.commits,s=l.timelineIdx,t=s===0||s>=e.length?e:e.slice(0,s+1);l.viewCommits=t,l.viewReport=me(t),l.viewRows=new Map(l.viewReport.files.map(n=>[n.path,n]))}function ce(){const e=l.viewCommits;return e.length?e[e.length-1].date:""}function Ye(){const e=document.getElementById("scrubber"),s=document.getElementById("scrubber-label");if(!e||!s)return;e.max=String(l.commits.length-1),e.value=String(l.timelineIdx===0?l.commits.length-1:l.timelineIdx);const t=ce();s.textContent=t?j(t):""}function be(){return sessionStorage.getItem("exhume:token")??""}function Se(e){e?sessionStorage.setItem("exhume:token",e):sessionStorage.removeItem("exhume:token")}async function ae(){const e=new URLSearchParams(location.search).get("theme");document.documentElement.dataset.theme=e&&pn.includes(e)?e:"thermal",P.innerHTML='<div class="loading">Opening the crypt…</div>',l.entries=await(await fetch("./data/index.json")).json(),l.entries.sort((t,n)=>t.repo.localeCompare(n.repo));const s=new URLSearchParams(location.search).get("repo");if(!s){We(P,l.entries,t=>H(t));return}await H(s)}async function Qe(e,s){const[t,n]=e.split("/"),a=`exhume:${e}`,o=sessionStorage.getItem(a);if(o)return JSON.parse(o);const r=s?100:25;let i=0,u;const d=await jt(t,n,{perPage:r,maxPages:1,fetchFn:async(h,f)=>{const c={};s&&(c.Authorization=`Bearer ${s}`);const m=await fetch(h,{...f,headers:{...f?.headers,...c}});i=m.status;const p=m.headers.get("x-ratelimit-reset");return p&&(u=parseInt(p,10)),m}}).catch(h=>{throw Pe({err:h,status:i||0,resetAt:u,repo:e})});if(!d.length)throw Ne(e);try{sessionStorage.setItem(a,JSON.stringify(d))}catch{}return d}async function H(e){const s=l.entries.find(d=>d.repo===e);l.repo=e,l.sel=null,l.ghost="",l.obituaryAuthor="",l.departedView="obituaries",l.timelineIdx=0,l.loadError=null,l.retryRepo=e,l.seanceQuestion="",l.seanceAnswer=null,vn();const t=document.querySelector(".canvas");if(!/^[\w.-]+\/[\w.-]+$/.test(e)){t.insertAdjacentHTML("beforeend",'<div class="loading" id="ld"></div>');const d=document.getElementById("ld");d.innerHTML=J(_e(e),{actionLabel:"Back to landing",actionData:"go-landing",actionValue:"1"}),d.querySelector("[data-go-landing]")?.addEventListener("click",()=>ae());return}t.insertAdjacentHTML("beforeend",`<div class="loading" id="ld">Raising ${$(e)}…</div>`);let n;if(s){const d=await(await fetch(`./data/${s.file}`)).json(),h=qe(d);if(l.snap=h,n=h.commits,!n.length){const f=document.getElementById("ld");f&&(f.innerHTML=J(Ne(e),{actionLabel:"Back to landing",actionData:"go-landing",actionValue:"1"}),f.querySelector("[data-go-landing]")?.addEventListener("click",()=>ae()));return}}else try{n=await Qe(e,be())}catch(d){const h=d&&typeof d=="object"&&"kind"in d?d:Pe({err:d,status:0});l.loadError=h;const f=document.getElementById("ld");f&&(f.innerHTML=J(h,{actionLabel:"Back to landing",actionData:"go-landing",actionValue:"1",showTokenAction:h.kind==="rateLimit"}),f.querySelector("[data-go-landing]")?.addEventListener("click",()=>ae()),f.querySelector("[data-state-retry]")?.addEventListener("click",()=>H(l.retryRepo)),f.querySelector("[data-state-token]")?.addEventListener("click",()=>{const c=document.getElementById("token-row");c&&(c.hidden=!1,document.getElementById("token-input")?.focus())}));return}l.commits=S(n),l.bySha=new Map(l.commits.map(d=>[d.sha,d]));const a=new URLSearchParams(location.search),o=a.get("at");if(o){const d=Date.parse(o);if(!isNaN(d)){let h=l.commits.length-1;for(let f=l.commits.length-1;f>=0;f--){if(Date.parse(l.commits[f].date)<=d){h=f;break}h=0}l.timelineIdx=h}}ge(),l.report=l.viewReport,l.rows=l.viewRows,document.getElementById("ld")?.remove(),z(),ve(),Ye();const r=a.get("file"),i=a.get("dir");r&&l.viewRows.has(r)?l.sel={kind:"file",path:r}:i&&(l.sel={kind:"dir",path:i});const u=a.get("tab");u==="departed"?l.tab="departed":u==="curse"?l.tab="curse":u==="compare"?l.tab="compare":u==="seance"?l.tab="seance":u==="trend"?l.tab="trend":l.tab="dossier",_(),L(),a.get("resurrect")&&l.sel&&tt(l.sel.path)}function z(){const e=new URL(location.href);e.searchParams.set("repo",l.repo),l.sel?.kind==="file"?(e.searchParams.set("file",l.sel.path),e.searchParams.delete("dir")):l.sel?.kind==="dir"?(e.searchParams.set("dir",l.sel.path),e.searchParams.delete("file")):(e.searchParams.delete("file"),e.searchParams.delete("dir")),l.tab!=="dossier"?e.searchParams.set("tab",l.tab):e.searchParams.delete("tab"),l.timelineIdx>0&&l.timelineIdx<l.commits.length-1?e.searchParams.set("at",j(ce())):e.searchParams.delete("at"),history.replaceState(null,"",e)}function vn(){P.innerHTML=`
  <div class="bar">
    <button class="mark" id="mark-home" aria-label="Return to landing">Exhume <i>ask the dead why</i></button>
    <nav class="crypt">${l.entries.map(t=>`<button data-repo="${$(t.repo)}" aria-current="${t.repo===l.repo}">${$(t.repo)}</button>`).join("")}</nav>
    <form class="summon" id="live"><input id="repoq" placeholder="owner/repo" aria-label="Summon any public GitHub repo" autocomplete="off" spellcheck="false" /><button type="submit">Raise</button></form>
    <div class="search"><input id="q" placeholder="Jump to a file…" autocomplete="off" spellcheck="false" /><ul id="res" hidden></ul></div>
    <button class="btn-token-toggle" id="token-toggle" aria-expanded="false" title="Set GitHub token for higher rate limits">Token</button>
  </div>
  <div class="token-row" id="token-row" hidden>
    <label class="token-label">GitHub token (stays in this browser tab only):</label>
    <input class="token-input" id="token-input" type="password" placeholder="ghp_…" autocomplete="off" spellcheck="false" value="${$(be())}" />
    <button class="btn2 token-save" id="token-save">Save</button>
    <button class="btn2 token-clear" id="token-clear">Clear</button>
    <span class="token-hint" id="token-hint"></span>
  </div>
  <div class="stage">
    <div class="map">
      <div class="strip" id="strip"></div>
      <div class="scrubber-row" id="scrubber-row">
        <span class="scrubber-label-left" id="scrubber-start"></span>
        <input type="range" id="scrubber" class="scrubber" min="0" max="100" step="1" value="100" aria-label="Timeline" />
        <span class="scrubber-date" id="scrubber-label"></span>
        <span class="scrubber-label-right" id="scrubber-end"></span>
      </div>
      <div class="canvas" id="canvas"><svg id="svg"></svg><div class="fx lantern" id="lantern"></div><div class="tip" id="tip"></div></div>
      <div class="legend"><span>alive and tended</span><span class="ramp"></span><span>orphaned, long untouched</span><span style="margin-left:18px"><i class="sw"></i>deleted</span><span style="margin-left:auto">size is how many times a file was rewritten</span></div>
    </div>
    <aside class="board">
      <div class="tabs" role="tablist">
        <button role="tab" data-tab="dossier">Summon</button>
        <button role="tab" data-tab="departed">Departed</button>
        <button role="tab" data-tab="curse">Curse</button>
        <button role="tab" data-tab="seance">Seance</button>
        <button role="tab" data-tab="trend">Trend</button>
        <button role="tab" data-tab="compare">Compare</button>
      </div>
      <div class="pane" id="pane"></div>
    </aside>
  </div>`,document.getElementById("mark-home").addEventListener("click",()=>{const t=new URL(location.href);t.searchParams.delete("repo"),t.searchParams.delete("file"),t.searchParams.delete("dir"),t.searchParams.delete("tab"),t.searchParams.delete("at"),history.replaceState(null,"",t),We(P,l.entries,n=>H(n))}),P.querySelectorAll(".crypt button").forEach(t=>t.addEventListener("click",()=>H(t.dataset.repo))),P.querySelectorAll(".tabs button").forEach(t=>t.addEventListener("click",()=>{l.tab=t.dataset.tab,z(),L()})),Ln(),document.getElementById("live").addEventListener("submit",t=>{t.preventDefault();const n=document.getElementById("repoq").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,"");if(/^[\w.-]+\/[\w.-]+$/.test(n))H(n);else if(n){const a=document.getElementById("pane");a&&(l.tab="dossier",a.innerHTML=J(_e(n),{actionLabel:"Clear",actionData:"action",actionValue:"clear"}),a.querySelector("[data-action='clear']")?.addEventListener("click",()=>{document.getElementById("repoq").value="",L()}))}}),document.getElementById("token-toggle").addEventListener("click",()=>{const t=document.getElementById("token-row"),n=document.getElementById("token-toggle"),a=t.hidden;t.hidden=!a,n.setAttribute("aria-expanded",String(a)),a&&document.getElementById("token-input").focus()}),document.getElementById("token-save").addEventListener("click",()=>{const t=document.getElementById("token-input").value.trim();Se(t);const n=document.getElementById("token-hint");n.textContent=t?"Saved. Live repos will fetch 100 commits.":"Cleared.",setTimeout(()=>{n.textContent=""},2500)}),document.getElementById("token-clear").addEventListener("click",()=>{Se(""),document.getElementById("token-input").value="";const t=document.getElementById("token-hint");t.textContent="Cleared.",setTimeout(()=>{t.textContent=""},2e3)}),document.querySelectorAll("body > .fx, body > .themes").forEach(t=>t.remove()),document.body.insertAdjacentHTML("beforeend",'<div class="fx paper"></div><div class="fx crt"></div>'),document.querySelectorAll(".themes button").forEach(t=>t.addEventListener("click",()=>fn(t.dataset.t)));const e=document.getElementById("canvas");e.addEventListener("mousemove",t=>{const n=e.getBoundingClientRect(),a=document.getElementById("lantern");a.style.setProperty("--mx",t.clientX-n.left+"px"),a.style.setProperty("--my",t.clientY-n.top+"px")}),window.addEventListener("resize",Ee(()=>l.viewReport&&_(),150));const s=Ee(t=>{l.timelineIdx=t>=l.commits.length-1?0:t,ge(),l.report=l.viewReport,l.rows=l.viewRows,z();const n=document.getElementById("scrubber-label");n&&(n.textContent=j(ce())),ve(),_(),L()},120);document.getElementById("scrubber")?.addEventListener("input",t=>{const n=parseInt(t.target.value,10),a=document.getElementById("scrubber-label");if(a&&l.commits.length){const o=l.commits[Math.min(n,l.commits.length-1)];o&&(a.textContent=j(o.date))}s(n)})}function Ee(e,s){let t;return(...n)=>{clearTimeout(t),t=window.setTimeout(()=>e(...n),s)}}function ve(){const e=l.viewReport,t=e.files.filter(d=>d.alive).filter(d=>d.haunting==="haunted").length,n=l.viewCommits,a=l.commits[0].date,o=l.commits[l.commits.length-1].date,r=l.timelineIdx>0&&l.timelineIdx<l.commits.length-1;document.getElementById("strip").innerHTML=`
    <h1>${$(l.repo)}</h1>
    <span><b>${n.length.toLocaleString()}</b>${r?`<span class="scrubber-filtered"> of ${l.commits.length.toLocaleString()}</span>`:""} commits, ${q(a)} to ${q(o)}</span>
    <span><b>${e.ghosts.length}</b> departed authors</span>
    <span><b>${t}</b> haunted files</span>
    <span><b>${e.deleted.length.toLocaleString()}</b> buried</span>
    <label><input type="checkbox" id="dead" ${l.showDead?"checked":""}/> show the dead</label>
    <button class="btn-copy-link" id="copy-link" title="Copy shareable link">Copy link</button>`,document.getElementById("dead").addEventListener("change",d=>{l.showDead=d.target.checked,_()}),document.getElementById("copy-link").addEventListener("click",async d=>{z();const h=location.href,f=d.currentTarget;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(h);else{const m=document.createElement("input");m.value=h,m.style.position="fixed",m.style.opacity="0",document.body.appendChild(m),m.select(),document.execCommand("copy"),m.remove()}const c=f.textContent;f.textContent="Copied!",setTimeout(()=>{f.textContent=c},1500)}catch{}});const i=document.getElementById("scrubber-start"),u=document.getElementById("scrubber-end");i&&(i.textContent=q(a)),u&&(u.textContent=q(o))}function $n(){const e={name:"",path:"",children:[]};for(const s of l.viewReport.files){if(!s.alive&&!l.showDead)continue;const t=s.path.split("/");let n=e;for(let a=0;a<t.length-1;a++){const o=t.slice(0,a+1).join("/");let r=n.children.find(i=>i.path===o&&i.children);r||(r={name:t[a],path:o,children:[]},n.children.push(r)),n=r}n.children.push({name:t[t.length-1],path:s.path,row:s,value:Math.max(1,s.commits)})}return e}function _(){const e=document.getElementById("canvas"),s=document.getElementById("svg"),t=e.clientWidth,n=e.clientHeight;if(!t||!n)return;const a=he($n()).sum(p=>p.value??0).sort((p,g)=>(g.value??0)-(p.value??0)),o=St().size([t,n]).tile(Ae.ratio(1.2)).paddingInner(1).paddingOuter(2).paddingTop(p=>p.depth===0?0:p.children?15:0)(a),r=o.leaves(),i=o.descendants().filter(p=>p.children&&p.depth>0&&p.x1-p.x0>40&&p.y1-p.y0>22),u=l.sel,d=l.viewReport.files.filter(p=>p.alive).map(p=>p.decay).sort((p,g)=>p-g),h=p=>{let g=0,b=d.length;for(;g<b;){const v=g+b>>1;d[v]<p?g=v+1:b=v}return d.length?g/d.length:0},f=new Set(l.viewReport.files.filter(p=>p.alive&&p.haunting==="haunted").sort((p,g)=>g.commits*g.decay-p.commits*p.decay).slice(0,25).map(p=>p.path));let c="";for(const p of i){const g=u?.kind==="dir"&&u.path===p.data.path;c+=`<rect class="dirbox" x="${p.x0}" y="${p.y0}" width="${p.x1-p.x0}" height="${p.y1-p.y0}"/>`,c+=`<text class="dirlabel ${g?"sel":""}" data-dir="${$(p.data.path)}" x="${p.x0+5}" y="${p.y0+11}">${$(U(p.data.name,Math.max(3,Math.floor((p.x1-p.x0-10)/7))))}</text>`}for(const p of r){const g=p.data.row,b=p.x1-p.x0,v=p.y1-p.y0;if(b<.6||v<.6)continue;const w=["cell",g.alive?"":"dead",g.alive&&f.has(g.path)?"haunted":"",u?.kind==="file"&&u.path===g.path?"sel":""].join(" "),x=g.alive?` fill="${bn(.12+h(g.decay)*.8)}"`:"";c+=`<rect class="${w}" data-path="${$(g.path)}" x="${p.x0}" y="${p.y0}" width="${b}" height="${v}"${x}/>`,b>64&&v>16&&g.alive&&(c+=`<text class="cell-label" x="${p.x0+4}" y="${p.y0+11}" style="fill:${h(g.decay)>.5?"var(--label-light)":"var(--label-dark)"}">${$(U(p.data.name,Math.floor((b-8)/6.2)))}</text>`)}s.setAttribute("viewBox",`0 0 ${t} ${n}`),s.innerHTML=c;const m=document.getElementById("tip");s.querySelectorAll("rect.cell").forEach(p=>{p.addEventListener("mousemove",g=>{const b=l.viewRows.get(p.dataset.path);m.innerHTML=`<div class="p">${$(b.path)}</div><div class="m">${b.alive?`${b.commits} rewrites · last touched ${j(b.lastTouched)}`:`buried · last touched ${j(b.lastTouched)}`}</div>`,m.classList.add("on");const v=e.getBoundingClientRect(),w=Math.min(g.clientX-v.left+14,t-330);m.style.left=Math.max(0,w)+"px",m.style.top=Math.min(g.clientY-v.top+16,n-60)+"px"}),p.addEventListener("mouseleave",()=>m.classList.remove("on")),p.addEventListener("click",()=>G({kind:"file",path:p.dataset.path}))}),s.querySelectorAll("text.dirlabel").forEach(p=>p.addEventListener("click",()=>G({kind:"dir",path:p.dataset.dir})))}function G(e){l.sel=e,l.tab="dossier",l.obituaryAuthor="",z(),_(),L()}function L(){document.querySelectorAll(".tabs button").forEach(s=>s.setAttribute("aria-selected",String(s.dataset.tab===l.tab)));const e=document.getElementById("pane");if(e.scrollTop=0,l.tab==="curse")e.innerHTML=kn();else if(l.tab==="departed")e.innerHTML=et();else if(l.tab==="compare")e.innerHTML=Sn();else if(l.tab==="seance"){const s=new Set([...l.viewRows.keys()]);e.innerHTML=Gt({commits:l.viewCommits,knownPaths:s,onFilePick:t=>G({kind:"file",path:t}),onLoad:H},l.seanceQuestion,l.seanceAnswer),Vt(e,{commits:l.viewCommits,knownPaths:s,onFilePick:t=>G({kind:"file",path:t}),onLoad:H},(t,n)=>{l.seanceQuestion=t,l.seanceAnswer=n,L()}),de(e);return}else if(l.tab==="trend"){const s=l.viewCommits.length>=40?Fe(l.viewCommits,16):[];e.innerHTML=rn(l.viewCommits),cn(e,s,t=>{const n=Date.parse(t);if(isNaN(n))return;let a=l.commits.length-1;for(let r=l.commits.length-1;r>=0;r--){if(Date.parse(l.commits[r].date)<=n){a=r;break}a=0}l.timelineIdx=a,ge(),l.report=l.viewReport,l.rows=l.viewRows,z();const o=document.getElementById("scrubber-label");o&&(o.textContent=j(ce())),Ye(),ve(),_(),L()}),de(e);return}else e.innerHTML=l.sel?l.sel.kind==="file"?wn(l.sel.path):xn(l.sel.path):Je();de(e)}function Je(){const s=l.viewReport.files.filter(t=>t.alive).sort((t,n)=>n.commits*n.decay-t.commits*t.decay)[0];return`<div class="empty">
    <p class="eyebrow">The board is quiet</p>
    <p class="verdict">Pick a file on the map and ask it <em>why</em> it is still here.</p>
    <p class="meta">Dark cells are files whose authors left and nobody has touched in years. Cells that breathe red are haunted: rewritten again and again by people who are gone.</p>
    ${s?`<div class="actions"><button class="btn1" data-pick="${$(s.path)}">Summon the most haunted file</button></div><p class="hint">${$(s.path)}</p>`:""}
    <div class="glyphs"><span>A B C D E F G H I J K L M</span><span>N O P Q R S T U V W X Y Z</span></div>
  </div>`}function Ke(e,s=7){const t=new Map(l.viewReport.ghosts.map(a=>[a.name,a])),n=Object.values(e).reduce((a,o)=>a+o,0)||1;return Object.entries(e).sort((a,o)=>o[1]-a[1]).slice(0,s).map(([a,o])=>{const r=t.get(a);return`<div class="spirit btn ${r?"gone":""}" data-ghost="${$(a)}"><span class="n">${$(a)}</span><span class="s">${r?`gone ${K(r.daysSilent)}`:"still around"}</span><span class="bar2"><i style="width:${Math.round(o/n*100)}%"></i></span></div>`}).join("")}function Ze(e){const s=e.map(d=>l.bySha.get(d)?.date).filter(Boolean);if(!s.length)return"";const t=Date.parse(l.commits[0].date),n=Date.parse(l.commits[l.commits.length-1].date),a=48,o=new Array(a).fill(0);for(const d of s)o[Math.min(a-1,Math.floor((Date.parse(d)-t)/(n-t||1)*a))]++;const r=Math.max(...o),i=300/a;return`<svg class="spark" viewBox="0 0 300 56" preserveAspectRatio="none"><line x1="0" x2="300" y1="50.5" y2="50.5" stroke="#2a2721"/>${o.map((d,h)=>`<rect x="${h*i+.5}" y="${50-d/r*46}" width="${i-1}" height="${Math.max(d?1.5:0,d/r*46)}" fill="#a39b86"/>`).join("")}</svg>
  <div class="meta" style="display:flex;justify-content:space-between"><span>${q(l.commits[0].date)}</span><span>${q(l.commits[l.commits.length-1].date)}</span></div>`}function yn(e){const s=[...new Set(e.filter(t=>t.kind!=="revert").map(t=>t.ref))].slice(0,10);return s.length?`<section><h3>Linked discussions</h3><div class="refs">${s.map(t=>`<a href="https://github.com/${$(l.repo)}/issues/${$(t.slice(1))}" target="_blank" rel="noopener">${$(t)}</a>`).join("")}</div></section>`:""}function wn(e){const s=l.viewRows.get(e),t=Tt(l.viewCommits,e);if(!s||!t)return J(Ft(e),{actionLabel:"Back to map",actionData:"action",actionValue:"clear"});const n=gn(),a=Object.values(t.authors).reduce((d,h)=>d+h,0),o=Object.entries(t.authors).filter(([d])=>n.has(d)).reduce((d,[,h])=>d+h,0)/(a||1),r=C(l.viewCommits).get(e),i=Math.floor((Date.parse(l.viewReport.now)-Date.parse(s.lastTouched))/864e5),u=s.alive?s.haunting==="haunted"?`Rewritten <em>${s.commits} times</em>, ${Math.round(o*100)}% of it by people who left.`:o>.5?`Mostly written by <em>people who are gone</em>. Untouched for ${K(i)}.`:`Still tended. Last touched ${K(i)} ago.`:`Buried in <em>${q(s.lastTouched)}</em>. It lived ${K(Math.floor((Date.parse(s.lastTouched)-Date.parse(s.firstTouched))/864e5))}.`;return`
    <p class="eyebrow">Summoned</p>
    <p class="path">${$(e)}<span class="badge ${s.alive?s.haunting:"dead"}">${s.alive?s.haunting:"buried"}</span></p>
    <p class="verdict">${u}</p>
    ${t.born?`<section><h3>Born ${j(t.born.date)}</h3><p class="quote">"${$(U(t.born.subject,140))}"</p><div class="meta">${$(t.born.author)} · ${$(t.born.sha.slice(0,7))}</div></section>`:""}
    ${t.lastTouch&&t.lastTouch!==t.born?`<section><h3>${s.alive?"Last touched":"Last breath"} ${j(t.lastTouch.date)}</h3><p class="quote">"${$(U(t.lastTouch.subject,140))}"</p><div class="meta">${$(t.lastTouch.author)} · ${$(t.lastTouch.sha.slice(0,7))}</div></section>`:""}
    <section><h3>Spirits · bus factor ${s.busFactor}</h3>${Ke(t.authors)}</section>
    ${t.turningPoints.length?`<section><h3>Turning points</h3>${t.turningPoints.map(d=>`<div class="tp"><span class="d">${j(d.date)}</span> ${$(d.author)}<br/>${$(U(d.subject,120))}</div>`).join("")}</section>`:""}
    ${yn(t.references)}
    ${r?`<section><h3>Rewrites over time</h3>${Ze(r.shas)}</section>`:""}
    <div class="actions">
      <button class="btn1" data-resurrect="${$(e)}">Resurrect</button>
      <button class="btn2" data-copy="Use the exhume MCP server: run why_exists on ${$(e)} and tell me whether it is safe to change.">Copy Kiro prompt</button>
    </div>`}function xn(e){const s=l.viewReport.files.filter(d=>d.path.startsWith(e+"/"));if(!s.length)return Je();const t=s.filter(d=>d.alive),n=C(l.viewCommits),a={},o=[];for(const d of s){const h=n.get(d.path);if(h){o.push(...h.shas);for(const[f,c]of Object.entries(h.authors))a[f]=(a[f]??0)+c}}const r=t.length?t.reduce((d,h)=>d+h.decay,0)/t.length:1,i=[...t].sort((d,h)=>h.decay*h.commits-d.decay*d.commits).slice(0,5),u=s.map(d=>d.lastTouched).sort().pop();return`
    <p class="eyebrow">Summoned folder</p>
    <p class="path">${$(e)}/</p>
    <p class="verdict">${t.length} files standing, <em>${s.length-t.length} buried</em>. Last touched ${j(u)}.</p>
    <section><h3>Average decay</h3><div class="ramp" style="width:100%;height:6px;position:relative"><i style="position:absolute;left:${Math.round(r*100)}%;top:-4px;width:2px;height:14px;background:#e6dfcd"></i></div></section>
    <section><h3>Spirits</h3>${Ke(a)}</section>
    ${i.length?`<section><h3>Most haunted inside</h3>${i.map(d=>`<div class="spirit btn" data-pick="${$(d.path)}"><span class="n">${$(d.path.slice(e.length+1))}</span><span class="s">${d.commits} rewrites</span></div>`).join("")}</section>`:""}
    <section><h3>Rewrites over time</h3>${Ze(o)}</section>
    <div class="actions">
      <button class="btn1" data-resurrect="${$(e)}">Resurrect this folder</button>
      <button class="btn2" data-copy="Use the exhume MCP server: run resurrect_bundle on ${$(e)} and draft a plan to revive it.">Copy Kiro prompt</button>
    </div>`}function Le(){const e=l.viewReport,s=e.files.filter(n=>n.alive),t=s.filter(n=>n.haunting==="haunted").length;return{files:s.length,departed:e.ghosts.length,hauntedShare:s.length>0?t/s.length:0}}function kn(){const e=te(l.viewCommits,15),s=e.length?e[0].score:100,t=e.map(n=>{const a=Math.round(n.score/Math.max(1,s)*100);return`<div class="curse-row btn" data-pick="${$(n.path)}">
      <div class="curse-path">${$(n.path)}<span class="badge ${n.haunting}">${n.haunting}</span></div>
      <div class="curse-bar-wrap"><div class="curse-bar" style="width:${a}%"></div><span class="curse-score">${n.score}</span></div>
      <div class="curse-reason">${$(n.reason)}</div>
    </div>`}).join("");return`
    <p class="eyebrow">Curse list</p>
    <p class="verdict">Top <em>${e.length} files</em> ranked by risk score.</p>
    <div class="curse-list">${t||'<p class="meta">No cursed files in this slice.</p>'}</div>
    <div class="actions">
      <button class="btn1" id="dl-badge">Download SVG badge</button>
      <button class="btn2" id="copy-markdown">Copy README snippet</button>
      <button class="btn2" id="export-haunted">Export HAUNTED.md</button>
      <button class="btn2" id="export-haunted-html">Download HTML report</button>
      <button class="btn2" id="dl-card">Download share card</button>
    </div>
    <p class="meta">Download the badge, commit it as haunted-badge.svg next to your README, then paste the snippet.</p>`}function Sn(){const s=l.entries.filter(c=>c.repo!==l.repo).map(c=>`<option value="${$(c.repo)}" ${l.compareRepo===c.repo?"selected":""}>${$(c.repo)}</option>`).join("");if(l.compareLoading)return`
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px">Raising <em>${$(l.compareRepo)}</em>…</p>`;if(l.compareError)return`
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px; color:var(--rust)">Could not raise repo.</p>
      <p class="meta">${$(l.compareError)}</p>
      <div class="compare-picker">
        <select class="compare-select" id="cmp-select">${s}</select>
        <form class="compare-live" id="cmp-live"><input id="cmp-repoq" class="compare-input" placeholder="owner/repo" autocomplete="off" spellcheck="false"/><button class="btn2" type="submit">Raise</button></form>
      </div>`;const t=l.compareCommits?Oe(l.viewCommits,l.compareCommits):null,n=`
    <div class="compare-picker">
      <select class="compare-select" id="cmp-select">
        <option value="">— pick a repo from the crypt —</option>
        ${s}
      </select>
      <form class="compare-live" id="cmp-live">
        <input id="cmp-repoq" class="compare-input" placeholder="owner/repo" autocomplete="off" spellcheck="false"/>
        <button class="btn2" type="submit">Raise</button>
      </form>
    </div>`;if(!t)return`
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px">Pick a second repo to compare.</p>
      ${n}`;const{a,b:o,verdict:r}=t,i=(c,m)=>m>0?Math.round(c/m*100):0,u=[{label:"Commits",av:a.commits,bv:o.commits,fmt:c=>c.toLocaleString(),max:Math.max(a.commits,o.commits)},{label:"Alive files",av:a.files,bv:o.files,fmt:c=>c.toLocaleString(),max:Math.max(a.files,o.files)},{label:"Haunted share",av:a.hauntedShare,bv:o.hauntedShare,fmt:c=>`${(c*100).toFixed(0)}%`,max:1},{label:"Avg decay",av:a.avgDecay,bv:o.avgDecay,fmt:c=>c.toFixed(2),max:1},{label:"Departed authors",av:a.departed,bv:o.departed,fmt:c=>c.toLocaleString(),max:Math.max(a.departed,o.departed)},{label:"Bus-factor-one share",av:a.busFactorOneShare,bv:o.busFactorOneShare,fmt:c=>`${(c*100).toFixed(0)}%`,max:1}],d=`
    <table class="cmp-table">
      <thead><tr><th>Metric</th><th>${$(l.repo)}</th><th>${$(l.compareRepo)}</th></tr></thead>
      <tbody>
        ${u.map(c=>`
          <tr>
            <td class="cmp-metric">${$(c.label)}</td>
            <td class="cmp-cell">
              <span class="cmp-val">${c.fmt(c.av)}</span>
              <div class="cmp-bar-wrap"><div class="cmp-bar cmp-bar-a" style="width:${i(c.av,c.max)}%"></div></div>
            </td>
            <td class="cmp-cell">
              <span class="cmp-val">${c.fmt(c.bv)}</span>
              <div class="cmp-bar-wrap"><div class="cmp-bar cmp-bar-b" style="width:${i(c.bv,c.max)}%"></div></div>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>`,h=a.topCursed.length?`<section><h3>${$(l.repo)} — most cursed</h3>${a.topCursed.map(c=>`<div class="curse-row"><div class="curse-path">${$(c.path)}<span class="badge ${c.haunting}">${c.haunting}</span></div><div class="curse-reason">${$(c.reason)}</div></div>`).join("")}</section>`:"",f=o.topCursed.length?`<section><h3>${$(l.compareRepo)} — most cursed</h3>${o.topCursed.map(c=>`<div class="curse-row"><div class="curse-path">${$(c.path)}<span class="badge ${c.haunting}">${c.haunting}</span></div><div class="curse-reason">${$(c.reason)}</div></div>`).join("")}</section>`:"";return`
    <p class="eyebrow">Compare</p>
    <p class="verdict">${$(r)}</p>
    ${n}
    ${d}
    ${h}
    ${f}`}async function Ce(e){if(e){l.compareRepo=e,l.compareLoading=!0,l.compareError="",l.compareCommits=null,L();try{const s=l.entries.find(n=>n.repo===e);let t;if(s){const n=await(await fetch(`./data/${s.file}`)).json();t=qe(n).commits}else t=await Qe(e,be());l.compareCommits=S(t)}catch(s){l.compareError=s instanceof Error?s.message:String(s)}l.compareLoading=!1,L()}}function En(e){const s=fe(l.viewCommits,e);if(!s)return et();const t=s.solelyOwned.length?`<section><h3>Solely owns</h3>${s.solelyOwned.slice(0,8).map(a=>`<div class="spirit btn" data-pick="${$(a)}"><span class="n">${$(a)}</span></div>`).join("")}</section>`:"";let n="";if(s.solelyOwned.length){const a=s.solelyOwned[0],o=De(l.viewCommits,a);if(o.length>1){const r=o.filter(i=>!i.departed).slice(0,3);r.length&&(n=`<section><h3>Who to ask now — ${$(a)}</h3><p class="meta">${r.map(i=>`${$(i.name)} (${Math.round(i.share*100)}%)`).join(", ")}</p></section>`)}}return`
    <button class="btn-back" data-obit-back="1">← All departed</button>
    <p class="eyebrow" style="margin-top:14px">Obituary</p>
    <p class="path">${$(s.author)}<span class="badge dead">departed</span></p>
    <p class="verdict">Gone <em>${K(s.daysSilent)}</em>. ${s.commitCount} commits, ${q(s.firstCommit)} to ${q(s.lastCommit)}.</p>
    <section>
      <h3>Last words</h3>
      ${s.lastSubjects.map(a=>`<p class="quote">"${$(U(a,120))}"</p>`).join("")}
    </section>
    <section>
      <h3>Favourite haunts</h3>
      ${s.favoriteFiles.map(a=>`<div class="spirit btn" data-pick="${$(a)}"><span class="n">${$(a)}</span></div>`).join("")}
    </section>
    ${t}
    ${n}
    ${Jt(Be(l.viewCommits,e))}`}function et(){if(l.obituaryAuthor)return En(l.obituaryAuthor);const e=l.viewReport;return l.departedView==="lastwords"?Kt(l.viewCommits,"lastwords"):Zt(l.viewCommits,"obituaries",e.ghosts)}function de(e){e.querySelectorAll("[data-pick]").forEach(n=>n.addEventListener("click",()=>G({kind:"file",path:n.dataset.pick}))),e.querySelectorAll("[data-ghost]").forEach(n=>n.addEventListener("click",()=>{l.ghost=n.dataset.ghost,l.tab="departed",l.obituaryAuthor="",L()})),e.querySelectorAll("[data-obit]").forEach(n=>n.addEventListener("click",()=>{l.obituaryAuthor=n.dataset.obit,l.tab="departed",L()})),e.querySelectorAll("[data-obit-back]").forEach(n=>n.addEventListener("click",()=>{l.obituaryAuthor="",L()})),e.querySelectorAll("[data-dep-view]").forEach(n=>n.addEventListener("click",()=>{l.departedView=n.dataset.depView,l.obituaryAuthor="",L()})),e.querySelectorAll("[data-resurrect]").forEach(n=>n.addEventListener("click",()=>tt(n.dataset.resurrect))),e.querySelectorAll("[data-copy]").forEach(n=>n.addEventListener("click",async()=>{await navigator.clipboard?.writeText(n.dataset.copy);const a=n.textContent;n.textContent="Copied",setTimeout(()=>n.textContent=a,1200)})),e.querySelector("#dl-badge")?.addEventListener("click",()=>{const n=Le(),a=qt(n),o=document.createElement("a");o.href=URL.createObjectURL(new Blob([a],{type:"image/svg+xml"})),o.download="haunted-badge.svg",o.click()}),e.querySelector("#copy-markdown")?.addEventListener("click",async n=>{const a=n.currentTarget,o=Le(),r=Dt("./haunted-badge.svg",o);await navigator.clipboard?.writeText(r);const i=a.textContent;a.textContent="Copied!",setTimeout(()=>{a.textContent=i},1500)}),e.querySelector("#export-haunted")?.addEventListener("click",()=>{const n=At(l.viewCommits),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([n],{type:"text/markdown"})),a.download="HAUNTED.md",a.click()}),e.querySelector("#dl-card")?.addEventListener("click",()=>hn(dn(l.repo,l.viewCommits))),e.querySelector("#export-haunted-html")?.addEventListener("click",()=>{const n=Ht(l.viewCommits,l.repo),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([n],{type:"text/html"})),a.download="HAUNTED.html",a.click()});const s=e.querySelector("#cmp-select");s?.addEventListener("change",()=>{const n=s.value;n&&Ce(n)}),e.querySelector("#cmp-live")?.addEventListener("submit",n=>{n.preventDefault();const a=e.querySelector("#cmp-repoq").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,"");/^[\w.-]+\/[\w.-]+$/.test(a)&&Ce(a)})}function tt(e){const s=Mt(l.viewCommits,e);if(!s)return;const t=e.replace(/[^\w.-]+/g,"-").replace(/^-+|-+$/g,"")||"module",n=[{id:"requirements",label:"requirements.md",dest:`.kiro/specs/revive-${t}/requirements.md`,body:s.requirements},{id:"design",label:"design.md",dest:`.kiro/specs/revive-${t}/design.md`,body:s.design},{id:"tasks",label:"tasks.md",dest:`.kiro/specs/revive-${t}/tasks.md`,body:s.tasks},{id:"steering",label:"steering",dest:`.kiro/steering/history-${t}.md`,body:s.steering}];let a=0;const o=document.createElement("div");o.className="veil";const r=()=>{o.innerHTML=`<div class="sheet" role="dialog" aria-label="Resurrection bundle">
      <header><h2>Resurrect <span style="color:var(--brass)">${$(e)}</span></h2><button class="x" aria-label="Close">×</button></header>
      <div class="tabs">${n.map((i,u)=>`<button data-i="${u}" aria-selected="${u===a}">${i.label}</button>`).join("")}</div>
      <pre>${$(n[a].body)}</pre>
      <footer><button class="btn1" data-act="copy">Copy</button><button class="btn2" data-act="dl">Download</button><button class="btn2" data-act="all">Copy all four</button>${/^[\w.-]+\/[\w.-]+$/.test(l.repo)?'<button class="btn2" data-act="issue">Open as GitHub issue</button>':""}<span>save as ${$(n[a].dest)}</span></footer></div>`,o.querySelector(".x").addEventListener("click",()=>o.remove()),o.querySelectorAll(".tabs button").forEach(i=>i.addEventListener("click",()=>{a=+i.dataset.i,r()})),o.querySelector('[data-act="copy"]').addEventListener("click",async i=>{await navigator.clipboard?.writeText(n[a].body),i.target.textContent="Copied"}),o.querySelector('[data-act="all"]').addEventListener("click",async i=>{await navigator.clipboard?.writeText(n.map(u=>`<!-- ${u.dest} -->
${u.body}`).join(`

`)),i.target.textContent="Copied"}),o.querySelector('[data-act="issue"]')?.addEventListener("click",()=>{window.open(Bt(l.repo,e,s),"_blank","noopener")}),o.querySelector('[data-act="dl"]').addEventListener("click",()=>{const i=document.createElement("a");i.href=URL.createObjectURL(new Blob([n[a].body],{type:"text/markdown"})),i.download=n[a].dest.split("/").pop(),i.click()})};o.addEventListener("click",i=>{i.target===o&&o.remove()}),document.addEventListener("keydown",function i(u){u.key==="Escape"&&(o.remove(),document.removeEventListener("keydown",i))}),r(),document.body.appendChild(o)}function Ln(){const e=document.getElementById("q"),s=document.getElementById("res");let t=[],n=0;const a=()=>{s.hidden=!t.length,s.innerHTML=t.map((r,i)=>`<li data-p="${$(r)}" aria-selected="${i===n}">${$(r)}</li>`).join(""),s.querySelectorAll("li").forEach(r=>r.addEventListener("mousedown",()=>{o(r.dataset.p)}))},o=r=>{e.value="",t=[],a(),G({kind:"file",path:r})};e.addEventListener("input",()=>{const r=e.value.trim().toLowerCase();t=r&&l.viewReport?l.viewReport.files.filter(i=>i.path.toLowerCase().includes(r)).sort((i,u)=>i.path.length-u.path.length).slice(0,8).map(i=>i.path):[],n=0,a()}),e.addEventListener("keydown",r=>{r.key==="ArrowDown"?(n=Math.min(t.length-1,n+1),a(),r.preventDefault()):r.key==="ArrowUp"?(n=Math.max(0,n-1),a(),r.preventDefault()):r.key==="Enter"&&t[n]?o(t[n]):r.key==="Escape"&&(t=[],a())}),e.addEventListener("blur",()=>setTimeout(()=>{t=[],a()},120))}ae().catch(e=>{P.innerHTML=`<div class="loading">The crypt would not open. ${$(String(e))}</div>`});
