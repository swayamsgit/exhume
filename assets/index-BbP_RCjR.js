(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))t(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&t(i)}).observe(document,{childList:!0,subtree:!0});function n(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function t(a){if(a.ep)return;a.ep=!0;const o=n(a);fetch(a.href,o)}})();function dt(e){var s=0,n=e.children,t=n&&n.length;if(!t)s=1;else for(;--t>=0;)s+=n[t].value;e.value=s}function ut(){return this.eachAfter(dt)}function ht(e,s){let n=-1;for(const t of this)e.call(s,t,++n,this);return this}function pt(e,s){for(var n=this,t=[n],a,o,i=-1;n=t.pop();)if(e.call(s,n,++i,this),a=n.children)for(o=a.length-1;o>=0;--o)t.push(a[o]);return this}function mt(e,s){for(var n=this,t=[n],a=[],o,i,r,u=-1;n=t.pop();)if(a.push(n),o=n.children)for(i=0,r=o.length;i<r;++i)t.push(o[i]);for(;n=a.pop();)e.call(s,n,++u,this);return this}function ft(e,s){let n=-1;for(const t of this)if(e.call(s,t,++n,this))return t}function gt(e){return this.eachAfter(function(s){for(var n=+e(s.data)||0,t=s.children,a=t&&t.length;--a>=0;)n+=t[a].value;s.value=n})}function bt(e){return this.eachBefore(function(s){s.children&&s.children.sort(e)})}function vt(e){for(var s=this,n=$t(s,e),t=[s];s!==n;)s=s.parent,t.push(s);for(var a=t.length;e!==n;)t.splice(a,0,e),e=e.parent;return t}function $t(e,s){if(e===s)return e;var n=e.ancestors(),t=s.ancestors(),a=null;for(e=n.pop(),s=t.pop();e===s;)a=e,e=n.pop(),s=t.pop();return a}function yt(){for(var e=this,s=[e];e=e.parent;)s.push(e);return s}function wt(){return Array.from(this)}function xt(){var e=[];return this.eachBefore(function(s){s.children||e.push(s)}),e}function kt(){var e=this,s=[];return e.each(function(n){n!==e&&s.push({source:n.parent,target:n})}),s}function*St(){var e=this,s,n=[e],t,a,o;do for(s=n.reverse(),n=[];e=s.pop();)if(yield e,t=e.children)for(a=0,o=t.length;a<o;++a)n.push(t[a]);while(n.length)}function ve(e,s){e instanceof Map?(e=[void 0,e],s===void 0&&(s=Ct)):s===void 0&&(s=Lt);for(var n=new te(e),t,a=[n],o,i,r,u;t=a.pop();)if((i=s(t.data))&&(u=(i=Array.from(i)).length))for(t.children=i,r=u-1;r>=0;--r)a.push(o=i[r]=new te(i[r])),o.parent=t,o.depth=t.depth+1;return n.eachBefore(Mt)}function Et(){return ve(this).eachBefore(Tt)}function Lt(e){return e.children}function Ct(e){return Array.isArray(e)?e[1]:null}function Tt(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function Mt(e){var s=0;do e.height=s;while((e=e.parent)&&e.height<++s)}function te(e){this.data=e,this.depth=this.height=0,this.parent=null}te.prototype=ve.prototype={constructor:te,count:ut,each:ht,eachAfter:mt,eachBefore:pt,find:ft,sum:gt,sort:bt,path:vt,ancestors:yt,descendants:wt,leaves:xt,links:kt,copy:Et,[Symbol.iterator]:St};function Rt(e){if(typeof e!="function")throw new Error;return e}function Y(){return 0}function J(e){return function(){return e}}function jt(e){e.x0=Math.round(e.x0),e.y0=Math.round(e.y0),e.x1=Math.round(e.x1),e.y1=Math.round(e.y1)}function qe(e,s,n,t,a){for(var o=e.children,i,r=-1,u=o.length,d=e.value&&(t-s)/e.value;++r<u;)i=o[r],i.y0=n,i.y1=a,i.x0=s,i.x1=s+=i.value*d}Object.create(te.prototype);function He(e,s,n,t,a){for(var o=e.children,i,r=-1,u=o.length,d=e.value&&(a-n)/e.value;++r<u;)i=o[r],i.x0=s,i.x1=t,i.y0=n,i.y1=n+=i.value*d}var Be=(1+Math.sqrt(5))/2;function Fe(e,s,n,t,a,o){for(var i=[],r=s.children,u,d,p=0,f=0,c=r.length,m,h,b=s.value,g,v,w,S,R,x,k;p<c;){m=a-n,h=o-t;do g=r[f++].value;while(!g&&f<c);for(v=w=g,x=Math.max(h/m,m/h)/(b*e),k=g*g*x,R=Math.max(w/k,k/v);f<c;++f){if(g+=d=r[f].value,d<v&&(v=d),d>w&&(w=d),k=g*g*x,S=Math.max(w/k,k/v),S>R){g-=d;break}R=S}i.push(u={value:g,dice:m<h,children:r.slice(p,f)}),u.dice?qe(u,n,t,a,b?t+=h*g/b:o):He(u,n,t,b?n+=m*g/b:a,o),b-=g,p=f}return i}var Pe=function e(s){function n(t,a,o,i,r){Fe(s,t,a,o,i,r)}return n.ratio=function(t){return e((t=+t)>1?t:1)},n}(Be);function At(){var e=Pe,s=!1,n=1,t=1,a=[0],o=Y,i=Y,r=Y,u=Y,d=Y;function p(c){return c.x0=c.y0=0,c.x1=n,c.y1=t,c.eachBefore(f),a=[0],s&&c.eachBefore(jt),c}function f(c){var m=a[c.depth],h=c.x0+m,b=c.y0+m,g=c.x1-m,v=c.y1-m;g<h&&(h=g=(h+g)/2),v<b&&(b=v=(b+v)/2),c.x0=h,c.y0=b,c.x1=g,c.y1=v,c.children&&(m=a[c.depth+1]=o(c)/2,h+=d(c)-m,b+=i(c)-m,g-=r(c)-m,v-=u(c)-m,g<h&&(h=g=(h+g)/2),v<b&&(b=v=(b+v)/2),e(c,h,b,g,v))}return p.round=function(c){return arguments.length?(s=!!c,p):s},p.size=function(c){return arguments.length?(n=+c[0],t=+c[1],p):[n,t]},p.tile=function(c){return arguments.length?(e=Rt(c),p):e},p.padding=function(c){return arguments.length?p.paddingInner(c).paddingOuter(c):p.paddingInner()},p.paddingInner=function(c){return arguments.length?(o=typeof c=="function"?c:J(+c),p):o},p.paddingOuter=function(c){return arguments.length?p.paddingTop(c).paddingRight(c).paddingBottom(c).paddingLeft(c):p.paddingTop()},p.paddingTop=function(c){return arguments.length?(i=typeof c=="function"?c:J(+c),p):i},p.paddingRight=function(c){return arguments.length?(r=typeof c=="function"?c:J(+c),p):r},p.paddingBottom=function(c){return arguments.length?(u=typeof c=="function"?c:J(+c),p):u},p.paddingLeft=function(c){return arguments.length?(d=typeof c=="function"?c:J(+c),p):d},p}(function e(s){function n(t,a,o,i,r){if((u=t._squarify)&&u.ratio===s)for(var u,d,p,f,c=-1,m,h=u.length,b=t.value;++c<h;){for(d=u[c],p=d.children,f=d.value=0,m=p.length;f<m;++f)d.value+=p[f].value;d.dice?qe(d,a,o,i,b?o+=(r-o)*d.value/b:r):He(d,a,o,b?a+=(i-a)*d.value/b:i,r),b-=d.value}else t._squarify=u=Fe(s,t,a,o,i,r),u.ratio=s}return n.ratio=function(t){return e((t=+t)>1?t:1)},n})(Be);const It=864e5;function de(e,s){return Math.max(0,Math.floor((Date.parse(s)-Date.parse(e))/It))}function C(e){return[...e].sort((s,n)=>Date.parse(s.date)-Date.parse(n.date))}function M(e){const s=new Map;for(const n of C(e))for(const t of n.changes){let a=t.kind==="R"&&t.from?s.get(t.from):s.get(t.path);t.kind==="R"&&t.from&&a&&(s.delete(t.from),a.path=t.path,s.set(t.path,a)),a||(a={path:t.path,alive:!0,firstTouched:n.date,lastTouched:n.date,commits:0,authors:{},shas:[]},s.set(t.path,a)),a.alive=t.kind!=="D",a.lastTouched=n.date,a.commits+=1,a.authors[n.author]=(a.authors[n.author]??0)+1,a.shas.push(n.sha)}return s}function q(e,s,n=365){const t=new Map;for(const o of C(e)){const i=t.get(o.author);i?(i.lastCommit=o.date,i.commits+=1):t.set(o.author,{name:o.author,firstCommit:o.date,lastCommit:o.date,commits:1,daysSilent:0})}const a=[];for(const o of t.values())o.daysSilent=de(o.lastCommit,s),o.daysSilent>=n&&a.push(o);return a.sort((o,i)=>i.commits-o.commits)}function F(e){const s=Object.values(e).sort((a,o)=>o-a),n=s.reduce((a,o)=>a+o,0);if(n===0)return 0;let t=0;for(let a=0;a<s.length;a++)if(t+=s[a],t*2>=n)return a+1;return s.length}function ue(e,s,n){const t=de(e.lastTouched,n),a=1-Math.exp(-t/540),o=Object.values(e.authors).reduce((d,p)=>d+p,0);let i=0;for(const[d,p]of Object.entries(e.authors))s.has(d)&&(i+=p);const r=o===0?0:i/o,u=.6*a+.4*r;return Math.min(1,Math.max(0,u))}function he(e,s,n){const t=e.commits>=Math.max(4,n*2);return t&&s>=.55?"haunted":t||s>=.7?"restless":"quiet"}function ne(e){const s=[...e.values()].map(n=>n.commits).sort((n,t)=>n-t);return s.length?s[Math.floor(s.length/2)]:0}const Dt=/(?:^|[^\w])#(\d{1,6})\b/g,Ot=/\(#(\d{1,6})\)\s*$/;function _e(e){const s=[],n=Ot.exec(e.subject);n&&s.push({kind:"pr",ref:`#${n[1]}`,sha:e.sha});for(const t of e.subject.matchAll(Dt))n&&t[1]===n[1]||s.push({kind:"issue",ref:`#${t[1]}`,sha:e.sha});return/^revert\b/i.test(e.subject)&&s.push({kind:"revert",ref:e.subject,sha:e.sha}),s}function qt(e,s){const t=M(e).get(s);if(!t)return;const a=new Map(e.map(f=>[f.sha,f])),o=t.shas.map(f=>a.get(f)).filter(Boolean),i=o[0],r=o[o.length-1],u=t.alive?void 0:r,d=o.filter((f,c)=>c>0&&(f.changes.length>=8||/^revert\b/i.test(f.subject))).slice(0,5),p=o.flatMap(_e);return{path:s,alive:t.alive,born:i,lastTouch:r,removedBy:u,turningPoints:d,references:p,authors:t.authors}}function $e(e,s){const n=C(e).filter(i=>i.author===s);if(!n.length)return;const t=new Map;for(const i of n)for(const r of i.changes)t.set(r.path,(t.get(r.path)??0)+1);const a=[...t.entries()].sort((i,r)=>r[1]-i[1]).slice(0,5).map(([i])=>i),o=n.reduce((i,r)=>i+r.subject.length,0)/n.length;return{author:s,commits:n.length,first:n[0],last:n[n.length-1],favoriteFiles:a,lastSubjects:n.slice(-3).map(i=>i.subject),averageSubjectLength:Math.round(o)}}function ye(e,s){const n=C(e),t=s??n[n.length-1]?.date??new Date().toISOString(),a=M(n),o=q(n,t),i=new Set(o.map(d=>d.name)),r=ne(a),u=[...a.values()].map(d=>{const p=ue(d,i,t);return{path:d.path,alive:d.alive,commits:d.commits,decay:p,busFactor:F(d.authors),haunting:he(d,p,r),lastTouched:d.lastTouched,firstTouched:d.firstTouched}});return{files:u,ghosts:o,deleted:u.filter(d=>!d.alive).map(d=>d.path),now:t}}const X=e=>e.slice(0,7),Q=(e,s=100)=>e.length>s?e.slice(0,s-1).trimEnd()+"…":e,P=e=>e.slice(0,10);function Ht(e,s,n){const t=C(e),a=$=>$===s||$.startsWith(s.endsWith("/")?s:s+"/"),o=t.filter($=>$.changes.some(L=>a(L.path)));if(!o.length)return;const i=t[t.length-1].date,u=[...M(t).values()].filter($=>a($.path)),d=u.filter($=>$.alive),p=u.filter($=>!$.alive),f=new Set(q(t,i).map($=>$.name)),c={};for(const $ of o)c[$.author]=(c[$.author]??0)+1;const m=Object.entries(c).sort(($,L)=>L[1]-$[1]).map(([$,L])=>`- ${$}: ${L} commits${f.has($)?" (no longer active)":""}`),h=o.map($=>({c:$,score:$.subject.length+$.changes.filter(L=>a(L.path)).length*3})).sort(($,L)=>L.score-$.score).slice(0,8).map($=>$.c).sort(($,L)=>Date.parse($.date)-Date.parse(L.date)),b=o.flatMap(_e),g=o[0],v=o[o.length-1],w=F(c),S=`# Requirements: revive \`${s}\`

Generated by Exhume from git history. Every line below traces to a commit; check it before you rely on it.

## Introduction
\`${s}\` was introduced on ${P(g.date)} (${X(g.sha)}: "${Q(g.subject)}") and last changed on ${P(v.date)} (${X(v.sha)}: "${Q(v.subject)}"). It spans ${u.length} file(s): ${d.length} still present, ${p.length} removed.

## Requirements
${h.map(($,L)=>`### Requirement ${L+1}
**User story:** As a maintainer, I need the behaviour behind "${Q($.subject)}" (${X($.sha)}, ${P($.date)}) to keep working.

#### Acceptance criteria
1. WHEN the module is exercised THEN it SHALL still do what commit ${X($.sha)} introduced or fixed.
2. IF that behaviour regresses THEN a test SHALL fail.`).join(`

`)}
${b.length?`
## Linked discussions
${[...new Set(b.filter($=>$.kind!=="revert").map($=>$.ref))].map($=>`- ${$}`).join(`
`)}
`:""}`,R=`# Design: revive \`${s}\`

## Who wrote it
${m.join(`
`)}

Bus factor for this module: ${w}. ${w<=1?"One person carried it. Their intent lives only in the commit messages below.":"Several people shared it."}

## Shape of the code
${u.sort(($,L)=>L.commits-$.commits).slice(0,12).map($=>`- \`${$.path}\` ${$.alive?"":"(deleted) "}: ${$.commits} commit(s), last touched ${P($.lastTouched)}`).join(`
`)}

## Decision trail
${h.map($=>`- ${P($.date)} ${X($.sha)} ${$.author}: ${Q($.subject)}`).join(`
`)}
${p.length?`
## Removed pieces to reconsider
${p.slice(0,10).map($=>`- \`${$.path}\` last touched ${P($.lastTouched)}`).join(`
`)}
`:""}`,x=`# Tasks: revive \`${s}\`

- [ ] 1. Read the decision trail in design.md and confirm the intent still holds
- [ ] 2. Write characterization tests for the behaviour in each requirement
${p.slice(0,5).map(($,L)=>`- [ ] ${3+L}. Decide whether \`${$.path}\` should come back, and why it was removed`).join(`
`)}
- [ ] ${3+Math.min(5,p.length)}. Rebuild the module against the tests and update the docs
`,k=`---
inclusion: always
---
# History of \`${s}\` (from Exhume)

Do not rewrite this module without reading these notes first.

${h.map($=>`- ${P($.date)}: ${Q($.subject)}`).join(`
`)}

${w<=1?"Only one author ever worked on this. Prefer small changes and keep their naming.":"Follow the existing conventions; several people agreed on them."}
`;return{module:s,requirements:S,design:R,tasks:x,steering:k}}function Ne(e){const s=e.commits.map(([n,t,a,o,i])=>({sha:n,author:e.authors[t],email:"",date:new Date(a*1e3).toISOString(),subject:o,changes:i.map(([r,u,d])=>({kind:r,path:e.paths[u],...d!==void 0?{from:e.paths[d]}:{}}))}));return{repo:e.repo,generatedAt:e.generatedAt,head:e.head,commits:s}}function Bt(e){switch(e.status){case"added":case"copied":return{path:e.filename,kind:"A"};case"modified":case"changed":return{path:e.filename,kind:"M"};case"removed":return{path:e.filename,kind:"D"};case"renamed":return{path:e.filename,kind:"R",from:e.previous_filename};default:return null}}async function Ft(e,s,n){const{perPage:t=100,maxPages:a=1,token:o,fetchFn:i}=n,r={Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};o&&(r.Authorization=`Bearer ${o}`);const u="https://api.github.com";async function d(f){const c=await i(f,{headers:r});if(!c.ok)throw new Error(`GitHub API error ${c.status} for ${f}`);return c.json()}const p=[];for(let f=1;f<=a;f++){const c=`${u}/repos/${e}/${s}/commits?per_page=${t}&page=${f}`,m=await d(c);if(!Array.isArray(m)||m.length===0)break;const h=await Promise.all(m.map(b=>d(`${u}/repos/${e}/${s}/commits/${b.sha}`)));for(const b of h){const g=b.commit.author,v=(b.files??[]).map(Bt).filter(S=>S!==null),w=b.commit.message.split(`
`)[0]??"";p.push({sha:b.sha,author:g?.name??"unknown",email:g?.email??"",date:g?.date??new Date(0).toISOString(),subject:w,changes:v})}if(m.length<t)break}return p}function se(e,s=15,n){const t=C(e),a=n??t.at(-1)?.date??new Date().toISOString(),o=M(t),i=q(t,a),r=new Set(i.map(p=>p.name)),u=ne(o),d=[];for(const p of o.values()){if(!p.alive)continue;const f=ue(p,r,a),c=he(p,f,u),m=F(p.authors),h=c==="haunted"?1:c==="restless"?.5:0,b=u>0?Math.min(1,p.commits/(2*u)):0,g=Math.round(40*h+30*f+20*(m===1?1:0)+10*b),v=[];c!=="quiet"&&v.push(c),f>=.55&&v.push(`decay ${f.toFixed(2)}`),m===1&&v.push("bus factor 1"),b>.5&&v.push(`${p.commits} rewrites`);const w=v.length?v.join(", "):`decay ${f.toFixed(2)}`;d.push({path:p.path,score:g,haunting:c,decay:f,busFactor:m,commits:p.commits,lastTouched:p.lastTouched,reason:w})}return d.sort((p,f)=>f.score-p.score||p.path.localeCompare(f.path)).slice(0,s)}function we(e,s,n){const t=C(e),a=n??t.at(-1)?.date??new Date().toISOString(),o=$e(e,s);if(!o)return;const i=M(t),r=[];for(const u of i.values()){if(!u.alive)continue;const d=Object.keys(u.authors);d.length===1&&d[0]===s&&r.push(u.path)}return{author:o.author,firstCommit:o.first.date,lastCommit:o.last.date,commitCount:o.commits,daysSilent:de(o.last.date,a),solelyOwned:r,lastSubjects:o.lastSubjects,favoriteFiles:o.favoriteFiles}}function We(e,s,n){const t=C(e),a=n??t.at(-1)?.date??new Date().toISOString(),i=M(t).get(s);if(!i)return[];const r=q(t,a),u=new Map(r.map(m=>[m.name,m])),d=Object.values(i.authors).reduce((m,h)=>m+h,0),p=Object.entries(i.authors).sort((m,h)=>h[1]-m[1]).map(([m,h])=>{const b=u.get(m);return{name:m,commits:h,share:d>0?h/d:0,departed:b!==void 0,daysSilent:b?b.daysSilent:de(t.filter(g=>g.author===m).at(-1)?.date??a,a)}}),f=p.filter(m=>!m.departed),c=p.filter(m=>m.departed);return[...f,...c]}function Pt(e,s){const n=C(e),t=n.at(-1)?.date??new Date().toISOString(),a=ye(e,s),o=se(e,15,s),i=q(n,t),r=[],u=f=>f.slice(0,10),d=a.files.filter(f=>f.haunting==="haunted").length,p=a.files.filter(f=>f.haunting==="restless").length;if(r.push("# HAUNTED.md"),r.push(""),r.push(`Generated ${u(t)}.`),r.push(""),r.push("## Summary"),r.push(""),r.push(`- ${a.files.filter(f=>f.alive).length} alive files, ${a.deleted.length} deleted`),r.push(`- ${d} haunted, ${p} restless`),r.push(`- ${i.length} departed contributor(s)`),r.push(""),r.push("## Curse List (top 15 by score)"),r.push(""),o.length===0)r.push("_No cursed files._");else{r.push("| Score | File | Haunting | Decay | Bus Factor | Reason |"),r.push("|------:|------|----------|------:|-----------:|--------|");for(const f of o)r.push(`| ${f.score} | \`${f.path}\` | ${f.haunting} | ${f.decay.toFixed(2)} | ${f.busFactor} | ${f.reason} |`)}if(r.push(""),r.push("## Obituaries"),r.push(""),i.length===0)r.push("_No departed contributors._");else for(const f of i.slice(0,5)){const c=we(e,f.name,s);c&&(r.push(`### ${c.author}`),r.push(""),r.push(`- Active: ${u(c.firstCommit)} to ${u(c.lastCommit)}`),r.push(`- Commits: ${c.commitCount}`),r.push(`- Silent for: ${c.daysSilent} days`),c.solelyOwned.length>0&&r.push(`- Solely owns: ${c.solelyOwned.slice(0,5).map(m=>`\`${m}\``).join(", ")}`),c.lastSubjects.length>0&&r.push(`- Last words: ${c.lastSubjects.map(m=>`"${m}"`).join("; ")}`),r.push(""))}return r.join(`
`)}function Se(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function _t(e,s){return e>=.5?"#7a1a1a":e>=.2?"#b5651d":"#3a5068"}function Nt(e,s){const n=Se("haunted"),t=Se(`${e.files} files / ${e.departed} departed`),a=_t(e.hauntedShare),o=Math.max(n.length*6.5+16,40),i=Math.max(t.length*6+16,40),r=o+i;return`<svg xmlns="http://www.w3.org/2000/svg" width="${r}" height="20" role="img" aria-label="${n}: ${t}">
  <title>${n}: ${t}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${r}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${o}" height="20" fill="#555"/>
    <rect x="${o}" width="${i}" height="20" fill="${a}"/>
    <rect width="${r}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Verdana,Geneva,sans-serif" font-size="11">
    <text x="${o/2}" y="15" fill="#010101" fill-opacity=".3" aria-hidden="true">${n}</text>
    <text x="${o/2}" y="14">${n}</text>
    <text x="${o+i/2}" y="15" fill="#010101" fill-opacity=".3" aria-hidden="true">${t}</text>
    <text x="${o+i/2}" y="14">${t}</text>
  </g>
</svg>`}function Wt(e,s,n="haunted"){return`![${`${n}: ${s.files} files / ${s.departed} departed`}](${e})`}function Ee(e,s){const n=C(e),t=s??n.at(-1)?.date??new Date().toISOString(),a=ye(e,t),o=M(n),i=q(n,t),r=a.files.filter(h=>h.alive),u=r.filter(h=>h.haunting==="haunted").length,d=r.length>0?u/r.length:0,p=r.length>0?r.reduce((h,b)=>h+b.decay,0)/r.length:0;let f=0;for(const h of o.values())h.alive&&F(h.authors)===1&&(f+=1);const c=r.length>0?f/r.length:0;ne(o);const m=se(e,3,t);return{commits:e.length,files:r.length,hauntedShare:d,avgDecay:p,departed:i.length,busFactorOneShare:c,topCursed:m}}function Ue(e,s,n){const t=[...C(e).slice(-1),...C(s).slice(-1)].map(r=>r.date).sort().at(-1)??new Date().toISOString(),a=Ee(e,t),o=Ee(s,t);let i;return a.hauntedShare>o.hauntedShare?i=`Repo A is more haunted (${(a.hauntedShare*100).toFixed(0)} % haunted files vs ${(o.hauntedShare*100).toFixed(0)} %).`:o.hauntedShare>a.hauntedShare?i=`Repo B is more haunted (${(o.hauntedShare*100).toFixed(0)} % haunted files vs ${(a.hauntedShare*100).toFixed(0)} %).`:a.avgDecay>o.avgDecay?i=`Repos are tied on haunted share; Repo A has higher average decay (${a.avgDecay.toFixed(2)} vs ${o.avgDecay.toFixed(2)}).`:o.avgDecay>a.avgDecay?i=`Repos are tied on haunted share; Repo B has higher average decay (${o.avgDecay.toFixed(2)} vs ${a.avgDecay.toFixed(2)}).`:i="Both repos are equally haunted.",{a,b:o,verdict:i}}const _=e=>e.slice(0,10),j=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");function Ge(e,s=20,n){const t=C(e),a=n??t.at(-1)?.date??new Date().toISOString(),o=q(t,a),i=new Map(e.map(u=>[u.sha,u])),r=[];for(const u of o){const d=$e(e,u.name);if(!d)continue;const f=(i.get(d.last.sha)??d.last).changes[0]?.path??"";r.push({author:u.name,lastCommit:d.last.date,daysSilent:u.daysSilent,message:d.last.subject,file:f})}return r.sort((u,d)=>u.daysSilent-d.daysSilent).slice(0,s)}function ze(e,s,n){const t=C(e);n??t.at(-1)?.date??new Date().toISOString();const a=M(t),o=[],i=[];for(const r of a.values()){if(!r.alive||!(s in r.authors))continue;const u={};for(const[c,m]of Object.entries(r.authors))c!==s&&(u[c]=m);if(!(Object.keys(u).length>0)){o.push(r.path);continue}const p=F(r.authors),f=F(u);p>1&&f===1&&i.push(r.path)}return{author:s,orphaned:o,dropsToOne:i,summary:{orphanedCount:o.length,dropsToOneCount:i.length,totalAffected:o.length+i.length}}}function Ve(e,s=12){const n=C(e);if(n.length===0)return[];const t=Date.parse(n[0].date),a=Date.parse(n.at(-1).date),o=Math.max(2,s),i=a===t?0:(a-t)/(o-1),r=[];for(let u=0;u<o;u++){const d=a===t?a:t+Math.round(i*u),p=new Date(d).toISOString(),f=n.filter(S=>Date.parse(S.date)<=d);if(f.length===0){r.push({date:p,hauntedShare:0,departedCount:0,busFactorOneShare:0});continue}const c=M(f),m=q(f,p),h=new Set(m.map(S=>S.name)),b=ne(c),g=[...c.values()].filter(S=>S.alive);if(g.length===0){r.push({date:p,hauntedShare:0,departedCount:m.length,busFactorOneShare:0});continue}let v=0,w=0;for(const S of g){const R=ue(S,h,p);he(S,R,b)==="haunted"&&v++,F(S.authors)===1&&w++}r.push({date:p,hauntedShare:v/g.length,departedCount:m.length,busFactorOneShare:w/g.length})}return r}const me=864e5;function fe(e,s){const n=e.length;if(n<2)return 0;const t=e.reduce((r,u)=>r+u,0)/n,a=s.reduce((r,u)=>r+u,0)/n;let o=0,i=0;for(let r=0;r<n;r++)o+=(e[r]-t)*(s[r]-a),i+=(e[r]-t)*(e[r]-t);return i===0?0:o/i}const Le=e=>Math.min(1,Math.max(0,e));function Ut(e,s=4){if(e.length<4)return null;const n=Math.max(2,Math.ceil(e.length/2)),t=e.slice(-n),a=t.map(g=>Date.parse(g.date));if(a[a.length-1]===a[0])return null;const o=fe(a,t.map(g=>g.hauntedShare)),i=fe(a,t.map(g=>g.busFactorOneShare)),r=fe(a,t.map(g=>g.departedCount)),u=e.at(-1),d=Date.parse(u.date),p=d-Date.parse(e[0].date),f=Math.max(p/4,me*30),c=[];for(let g=1;g<=s;g++){const v=d+f*g/s,w=v-d;c.push({date:new Date(v).toISOString(),hauntedShare:Le(u.hauntedShare+o*w),busFactorOneShare:Le(u.busFactorOneShare+i*w),departedCount:Math.max(0,Math.round(u.departedCount+r*w))})}const m=o*me*365,h=Math.abs(m)<.02?"steady":m>0?"rising":"falling";let b;if(o>0&&u.hauntedShare<.5){const g=d+(.5-u.hauntedShare)/o;g-d<=me*365*5&&(b=new Date(g).toISOString())}return{points:c,halfHauntedAt:b,trend:h}}function Gt(e,s,n){const t=C(e),a=t.at(-1)?.date??new Date().toISOString(),o=s.toLowerCase(),i=M(t),r=[...i.keys()],u=new Set;for(const c of e)u.add(c.author);function d(){let c,m=0;for(const h of r)o.includes(h.toLowerCase())&&h.length>m&&(c=h,m=h.length);if(c)return c;for(const h of r){const b=h.split("/").at(-1).toLowerCase();if(o.includes(b))return h}}function p(){for(const c of u)if(o.includes(c.toLowerCase()))return c}if(/if .*(leaves|quits|goes|left|departed)/.test(o)){const c=p();if(c){const m=ze(e,c,a),h=[c,...m.orphaned.slice(0,5),...m.dropsToOne.slice(0,5)],b=m.orphaned.slice(0,5).map(w=>`  - ${w}`).join(`
`),g=m.dropsToOne.slice(0,5).map(w=>`  - ${w}`).join(`
`);return{intent:"ifLeaves",answer:[`If ${c} leaves:`,`  ${m.summary.orphanedCount} file(s) would become orphaned (no other owner):`,b||"    (none)",`  ${m.summary.dropsToOneCount} file(s) would drop to bus factor 1:`,g||"    (none)"].join(`
`),citations:h}}}if(/last words|final commit|goodbye|farewell|last message/.test(o)){const c=p();if(c){const g=$e(e,c);if(!g)return{intent:"lastWords",answer:`No commits found by "${c}".`,citations:[]};const v=[g.last.sha,...g.favoriteFiles.slice(0,3)];return{intent:"lastWords",answer:`${g.author}'s last commit was on ${_(g.last.date)}: "${g.last.subject}"
Favourite files: ${g.favoriteFiles.join(", ")}`,citations:v}}const m=Ge(e,5,a);if(!m.length)return{intent:"lastWords",answer:"No departed authors found.",citations:[]};const h=m.map(g=>g.author);return{intent:"lastWords",answer:`Last words from departed authors:
`+m.map(g=>`  ${g.author} (${_(g.lastCommit)}): "${g.message}"`).join(`
`),citations:h}}if(/who (owns|wrote|should (i |we )?ask|knows|is responsible)/.test(o)){const c=d();if(c){const m=We(e,c,a),h=[c,...m.slice(0,3).map(v=>v.name)],b=m.slice(0,5).map(v=>`  ${v.departed?"[departed] ":""}${v.name}: ${Math.round(v.share*100)}%`);return{intent:"whoToAsk",answer:`Who to ask about ${c}:
${b.join(`
`)}`,citations:h}}}if(/\bwhy\b/.test(o)){const c=d();if(c){const m=i.get(c),h=new Map(e.map(w=>[w.sha,w])),b=m?h.get(m.shas[0]):void 0,g=[c];return b&&g.push(b.sha),{intent:"whyExists",answer:m?[`${c} was first touched on ${_(m.firstTouched)}${b?` in ${b.sha.slice(0,7)}: "${b.subject}"`:""}.`,`Last touched ${_(m.lastTouched)}.`,`Authors: ${Object.keys(m.authors).join(", ")}.`].join(" "):`No history found for "${c}".`,citations:g}}}if(/cursed|haunted|risky|worst|most problematic/.test(o)){const c=se(e,5,a),m=c.map(b=>b.path);return{intent:"curseList",answer:`Top cursed files:
`+c.map(b=>`  [${b.score}] ${b.path} – ${b.reason}`).join(`
`),citations:m}}if(/\b(left|departed|gone|quit|no longer active|ghosts?|who left)\b/.test(o)){const c=q(t,a),m=c.slice(0,10).map(b=>b.name);return{intent:"departed",answer:c.length?`${c.length} departed contributor(s):
`+c.slice(0,10).map(b=>`  ${b.name}: silent ${b.daysSilent} days`).join(`
`):"No departed contributors found.",citations:m}}if(/bus factor/.test(o)){const c=d();if(c){const b=i.get(c),g=b?F(b.authors):0,v=[c];return{intent:"busFactor",answer:`Bus factor for ${c}: ${g}.`,citations:v}}let m=0,h=0;for(const b of i.values())b.alive&&(h++,F(b.authors)===1&&m++);return{intent:"busFactor",answer:`${m} of ${h} alive files have bus factor 1.`,citations:[]}}return{intent:"unknown",answer:["I don't recognise that question. Here are questions I can answer:","  - Why does <file> exist?","  - Who owns / should I ask about <file>?","  - What is most cursed or haunted?","  - Who has left or is departed?","  - What happens if <author> leaves?","  - What are the last words of departed contributors?","  - What is the bus factor for <file>?"].join(`
`),citations:[]}}function zt(e,s,n){const t=C(e),a=t.at(-1)?.date??new Date().toISOString(),o=se(e,15,a),i=q(t,a),r=M(t),u=[...r.values()].filter(g=>g.alive),d=new Set(i.map(g=>g.name)),p=ne(r);let f=0,c=0;for(const g of u){const v=ue(g,d,a),w=he(g,v,p);w==="haunted"?f++:w==="restless"&&c++}const m=[...r.values()].filter(g=>!g.alive),h=[];for(const g of i.slice(0,5)){const v=we(e,g.name,a);if(!v)continue;const w=v.solelyOwned.slice(0,5).map(R=>`<li><code>${j(R)}</code></li>`).join(""),S=v.lastSubjects.map(R=>`<li>&ldquo;${j(R)}&rdquo;</li>`).join("");h.push(`
      <section class="obit">
        <h3>${j(v.author)}</h3>
        <ul>
          <li>Active: ${j(_(v.firstCommit))} to ${j(_(v.lastCommit))}</li>
          <li>Commits: ${v.commitCount}</li>
          <li>Silent for ${v.daysSilent} days</li>
          ${v.solelyOwned.length?`<li>Solely owns: <ul>${w}</ul></li>`:""}
          ${v.lastSubjects.length?`<li>Last words: <ul>${S}</ul></li>`:""}
        </ul>
      </section>`)}const b=o.map(g=>`
    <tr>
      <td class="score">${g.score}</td>
      <td><code>${j(g.path)}</code></td>
      <td class="haunting haunting--${g.haunting}">${j(g.haunting)}</td>
      <td class="num">${g.decay.toFixed(2)}</td>
      <td class="num">${g.busFactor}</td>
      <td>${j(g.reason)}</td>
    </tr>`).join("");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HAUNTED – ${j(s)}</title>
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
<p class="meta">${j(s)} &middot; Generated ${j(_(a))}</p>

<h2>Summary</h2>
<div class="summary">
  <div class="stat"><span class="stat__label">Alive files</span><span class="stat__value">${u.length}</span></div>
  <div class="stat"><span class="stat__label">Deleted</span><span class="stat__value">${m.length}</span></div>
  <div class="stat"><span class="stat__label">Haunted</span><span class="stat__value">${f}</span></div>
  <div class="stat"><span class="stat__label">Restless</span><span class="stat__value">${c}</span></div>
  <div class="stat"><span class="stat__label">Departed</span><span class="stat__value">${i.length}</span></div>
</div>

<h2>Curse List (top 15 by score)</h2>
${o.length===0?"<p><em>No cursed files.</em></p>":`<table>
  <thead><tr><th>Score</th><th>File</th><th>Haunting</th><th class="num">Decay</th><th class="num">Bus&nbsp;Factor</th><th>Reason</th></tr></thead>
  <tbody>${b}</tbody>
</table>`}

<h2>Obituaries</h2>
${i.length===0?"<p><em>No departed contributors.</em></p>":h.join(`
`)}

</body>
</html>`}const Ce=6e3;function Vt(e,s,n){const t=e.replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,""),a=`Revive \`${s}\``,o=`

_(Body truncated — see resurrect bundle for full spec.)_`;let i=n.requirements;const r=`https://github.com/${t}/issues/new`,u=encodeURIComponent(a),d=b=>`${r}?title=${u}&body=${encodeURIComponent(b)}`,p=d(i);if(p.length<=Ce)return p;const f=o;let c=0,m=i.length;for(;c<m;){const b=Math.floor((c+m+1)/2),g=i.slice(0,b)+f;d(g).length<=Ce?c=b:m=b-1}const h=i.slice(0,c)+f;return d(h)}function Ye(e){const{err:s,status:n,resetAt:t,repo:a}=e;return n===404?{kind:"notFound",headline:a?`"${a}" was not found on GitHub.`:"Repository not found.",detail:"Check the owner/repo spelling. Private repos require a token.",status:n}:n===403||n===429?{kind:"rateLimit",headline:"GitHub rate limit reached.",detail:"You have hit the anonymous API limit (60 requests/hour).",status:n,resetAt:t}:!n||n===0?{kind:"network",headline:"Network request failed.",detail:s instanceof Error?s.message:"Check your connection and try again."}:{kind:"network",headline:`Unexpected error (HTTP ${n}).`,detail:s instanceof Error?s.message:String(s??"Unknown error"),status:n}}function Je(e){return{kind:"invalid",headline:`"${e}" is not a valid owner/repo.`,detail:'Use the format "owner/repo", e.g. "request/request".'}}function Xe(e){return{kind:"empty",headline:`No commits found in "${e}".`,detail:"The repository may be empty or its history may be unavailable."}}function Yt(e){return{kind:"noHistory",headline:`No history found for "${e}".`,detail:"The file may have been renamed or added in an untracked commit."}}function U(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function K(e,s={}){const n=Jt(e.kind),{actionLabel:t,actionData:a="action",actionValue:o="",showTokenAction:i}=s,r=e.detail?`<p class="meta state-detail">${U(e.detail)}</p>`:"",u=e.kind==="rateLimit"&&e.resetAt?`<p class="meta state-reset">Rate limit resets at ${U(Xt(e.resetAt))}.</p>`:"",d=i||e.kind==="rateLimit"?'<button class="btn2" data-state-token="1">Set GitHub token →</button>':"",p=t?`<button class="btn1" data-${U(a)}="${U(o)}">${U(t)}</button>`:"",f=e.kind==="network"?'<button class="btn2" data-state-retry="1">Retry</button>':"";return`<div class="state-panel">
  <div class="state-icon">${n}</div>
  <p class="state-headline">${U(e.headline)}</p>
  ${r}
  ${u}
  <div class="actions">${p}${f}${d}</div>
</div>`}function Jt(e){switch(e){case"invalid":return"⊘";case"notFound":return"∅";case"rateLimit":return"◎";case"network":return"⚡";case"empty":return"□";case"noHistory":return"?";case"emptySearch":return"○"}}function Xt(e){const s=new Date(e*1e3),n=s.getHours().toString().padStart(2,"0"),t=s.getMinutes().toString().padStart(2,"0");return`${n}:${t}`}function oe(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function Te(e){return e.slice(0,4)}function Qt(e){const s=`${Te(e.first)}–${Te(e.last)}`,[n,t]=e.repo.split("/");return`<button class="landing-card" data-repo="${oe(e.repo)}" aria-label="${oe(e.repo)}">
    <span class="lc-owner">${oe(n)}/</span><span class="lc-name">${oe(t)}</span>
    <span class="lc-meta">${e.commits.toLocaleString()} commits &middot; ${s}</span>
  </button>`}function Qe(e,s,n){e.innerHTML=`
<div class="landing">
  <header class="landing-header">
    <div class="landing-mark">EXHUME</div>
    <p class="landing-tagline">Ask the dead why any file is still here.</p>
    <p class="landing-sub">Reads git history. No model, no guessing. Every answer cites a commit.</p>
  </header>

  <section class="landing-crypt">
    <h2 class="landing-section-label">The Crypt</h2>
    <div class="landing-grid">
      ${s.map(Qt).join("")}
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
</div>`,e.querySelectorAll(".landing-card").forEach(a=>{a.addEventListener("click",()=>n(a.dataset.repo))}),document.getElementById("landing-summon").addEventListener("submit",a=>{a.preventDefault();const o=document.getElementById("landing-repoq").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,"");/^[\w.-]+\/[\w.-]+$/.test(o)&&n(o)})}function D(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}const Ke=["Why does <file> exist?","Who owns / should I ask about <file>?","What is most cursed or haunted?","Who has left or is departed?","What happens if <author> leaves?","What are the last words of departed contributors?","What is the bus factor for <file>?"];function Kt(e){const s=new Set,n=new Set;for(const r of e){s.add(r.author);for(const u of r.changes)u.kind!=="D"&&n.add(u.path)}const t=[...s].slice(0,4),o=[...M(e).keys()].filter(r=>r.includes(".")&&n.has(r)).sort((r,u)=>r.length-u.length).slice(0,6),i=[];for(o[0]&&i.push(`Why does ${o[0]} exist?`),o[1]&&i.push(`Who owns ${o[1]}?`),t[0]&&i.push(`What happens if ${t[0]} leaves?`),t[1]?i.push(`What are the last words of ${t[1]}?`):i.push("Who has left?");i.length<4;)i.push(Ke[i.length]??"What is most haunted?");return i.slice(0,4)}function Zt(e,s,n,t){return e.length?`<div class="seance-citations">${e.map(o=>/^[0-9a-f]{7,40}$/i.test(o)?`<span class="seance-sha">${D(o.slice(0,7))}</span>`:t.has(o)?`<button class="seance-file-link" data-path="${D(o)}">${D(o)}</button>`:`<span class="seance-author">${D(o)}</span>`).join(" · ")}</div>`:""}function en(e){return{ifLeaves:"If leaves",lastWords:"Last words",whoToAsk:"Who to ask",whyExists:"Why exists",curseList:"Curse list",departed:"Departed",busFactor:"Bus factor",unknown:"Unknown"}[e]??e}function tn(e,s="",n=null){const a=Kt(e.commits).map(r=>`<button class="seance-example" data-q="${D(r)}">${D(r)}</button>`).join(""),o=n?`<div class="seance-answer">
        <div class="seance-intent-label">${D(en(n.intent))}</div>
        <pre class="seance-text">${D(n.answer)}</pre>
        ${n.intent==="unknown"?`<ul class="seance-supported">${Ke.map(r=>`<li>${D(r)}</li>`).join("")}</ul>`:""}
      </div>`:"",i=n?Zt(n.citations,e.onFilePick,e.onLoad,e.knownPaths):"";return`<p class="eyebrow">Seance</p>
<p class="verdict">Ask the history a question.</p>
<div class="seance-input-row">
  <input id="seance-q" class="seance-input" placeholder="Why does src/index.ts exist?" autocomplete="off" spellcheck="false" value="${D(s)}" aria-label="Question for the seance" />
  <button class="btn1" id="seance-ask">Ask</button>
</div>
<div class="seance-examples">${a}</div>
${o}
${i}
<p class="seance-provenance">Answered from git history. No AI, no network.</p>`}function nn(e,s,n){const t=o=>{if(!o.trim())return;const i=Gt(s.commits,o);n(o,i)},a=e.querySelector("#seance-q");e.querySelector("#seance-ask")?.addEventListener("click",()=>{t(a?.value.trim()??"")}),a?.addEventListener("keydown",o=>{o.key==="Enter"&&t(a.value.trim())}),e.querySelectorAll(".seance-example").forEach(o=>{o.addEventListener("click",()=>{const i=o.dataset.q??"";a&&(a.value=i),t(i)})}),e.querySelectorAll(".seance-file-link").forEach(o=>{o.addEventListener("click",()=>s.onFilePick(o.dataset.path))})}function A(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function sn(e){return e.slice(0,4)}function an(e){return e>=730?`${Math.floor(e/365)} years`:e>=60?`${Math.floor(e/30)} months`:`${e} days`}function on(e){return e.length?`<div class="lw-list">${e.map(n=>{const t=n.file?`<span class="lw-file">${A(n.file)}</span>`:"";return`<div class="lw-row">
      <button class="lw-author btn" data-obit="${A(n.author)}">
        <span class="n">${A(n.author)}</span>
        <span class="s">silent ${A(an(n.daysSilent))}</span>
      </button>
      <p class="quote lw-msg">"${A(n.message)}"</p>
      ${t?`<p class="meta lw-file-line">last touched ${t}</p>`:""}
    </div>`}).join("")}</div>`:'<p class="meta">No departed authors found.</p>'}function rn(e){if(!e.summary.totalAffected)return'<section><h3>If they leave</h3><p class="meta">No files would be orphaned or drop to bus factor 1.</p></section>';const s=e.orphaned.slice(0,10).map(o=>`<div class="spirit btn" data-pick="${A(o)}"><span class="n">${A(o)}</span><span class="s">orphaned</span></div>`).join(""),n=e.dropsToOne.slice(0,10).map(o=>`<div class="spirit btn" data-pick="${A(o)}"><span class="n">${A(o)}</span><span class="s">bus factor → 1</span></div>`).join(""),t=e.orphaned.length?`<div class="ifl-group">
        <p class="ifl-label">${e.orphaned.length} file${e.orphaned.length!==1?"s":""} orphaned (no other owner)</p>
        ${s}
      </div>`:"",a=e.dropsToOne.length?`<div class="ifl-group">
        <p class="ifl-label">${e.dropsToOne.length} file${e.dropsToOne.length!==1?"s":""} drop to bus factor 1</p>
        ${n}
      </div>`:"";return`<section class="ifl-section">
    <h3>If they leave</h3>
    <p class="meta">${e.summary.totalAffected} file${e.summary.totalAffected!==1?"s":""} at risk.</p>
    ${t}
    ${a}
  </section>`}function cn(e,s){const n=Ge(e,30);return`
    <p class="eyebrow">The departed</p>
    ${Ze(s)}
    ${on(n)}`}function ln(e,s,n){const t=n.slice(0,40).map(a=>`<div class="spirit btn gone" data-obit="${A(a.name)}"><span class="n">${A(a.name)}</span><span class="s">${a.commits} commits · ${sn(a.lastCommit)}</span></div>`).join("");return`
    <p class="eyebrow">The departed</p>
    ${Ze(s)}
    <section style="margin-top:0"><h3>${n.length} authors who never came back</h3>
      ${t||'<p class="meta">Everyone is still around.</p>'}
    </section>`}function Ze(e){return`<div class="departed-toggle">
    <button class="dep-toggle-btn${e==="obituaries"?" active":""}" data-dep-view="obituaries">Obituaries</button>
    <span class="dep-toggle-sep">|</span>
    <button class="dep-toggle-btn${e==="lastwords"?" active":""}" data-dep-view="lastwords">Last words</button>
  </div>`}function ce(e){return e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function dn(e){return e.slice(0,10)}function Me(e){return e.slice(0,4)}const Z="#ff3d6e",et="#ffb12e",tt="#7a54a8",E={top:18,right:40,bottom:36,left:44};function re(e){return e.length?e.map((s,n)=>`${n===0?"M":"L"}${s[0].toFixed(1)},${s[1].toFixed(1)}`).join(" "):""}const un=[0,.25,.5,.75,1];function hn(e){return`${Math.round(e*100)}%`}function pn(e,s,n,t){if(!e.length)return`<text x="${s/2}" y="${n/2}" text-anchor="middle" fill="#7a54a8" font-size="13">No data</text>`;const a=s-E.left-E.right,o=n-E.top-E.bottom,i=t&&t.points.length?t.points.length:0,r=e.length+i,u=x=>E.left+(r>1?x/(r-1)*a:a/2),d=x=>E.top+(1-x)*o,p=Math.max(...e.map(x=>x.departedCount),1),f=x=>d(x/p),c=re(e.map((x,k)=>[u(k),d(x.hauntedShare)])),m=re(e.map((x,k)=>[u(k),d(x.busFactorOneShare)])),h=re(e.map((x,k)=>[u(k),f(x.departedCount)])),b=[0,Math.floor((e.length-1)/2),e.length-1].filter((x,k,$)=>$.indexOf(x)===k).map(x=>`<text x="${u(x).toFixed(1)}" y="${E.top+o+20}" text-anchor="middle" font-size="10" fill="#7a54a8">${ce(Me(e[x].date))}</text>`),g=un.map(x=>{const k=d(x).toFixed(1);return`<line x1="${E.left-4}" x2="${E.left}" y1="${k}" y2="${k}" stroke="#2a1a6e"/>
    <text x="${E.left-6}" y="${parseFloat(k)+4}" text-anchor="end" font-size="9" fill="#7a54a8">${hn(x)}</text>`}).join(""),w=[0,Math.round(p/2),p].map(x=>{const k=f(x).toFixed(1),$=E.left+a;return`<line x1="${$}" x2="${$+4}" y1="${k}" y2="${k}" stroke="#2a1a6e"/>
    <text x="${$+6}" y="${parseFloat(k)+4}" text-anchor="start" font-size="9" fill="#7a54a8">${x}</text>`}).join("");let S="";if(i&&t){const x=[u(e.length-1),d(e.at(-1).hauntedShare)],k=t.points.map(($,L)=>[u(e.length+L),d($.hauntedShare)]);S=`<line x1="${x[0].toFixed(1)}" x2="${x[0].toFixed(1)}" y1="${E.top}" y2="${E.top+o}" stroke="#2a1a6e" stroke-dasharray="2 3"/>
<text x="${x[0].toFixed(1)}" y="${E.top-6}" text-anchor="middle" font-size="9" fill="#7a54a8">now</text>
<path d="${re([x,...k])}" fill="none" stroke="${Z}" stroke-width="2" stroke-dasharray="5 3" opacity="0.85" class="trend-line"/>
${k.map($=>`<circle cx="${$[0].toFixed(1)}" cy="${$[1].toFixed(1)}" r="2" fill="${Z}" opacity="0.7"/>`).join("")}
<text x="${k.at(-1)[0].toFixed(1)}" y="${E.top+o+20}" text-anchor="middle" font-size="10" fill="#7a54a8" font-style="italic">${ce(Me(t.points.at(-1).date))}?</text>`}const R=e.map((x,k)=>`<circle class="trend-dot" cx="${u(k).toFixed(1)}" cy="${d(x.hauntedShare).toFixed(1)}" r="5" fill="transparent" stroke="transparent" data-idx="${k}" data-date="${ce(x.date)}" data-haunted="${x.hauntedShare.toFixed(3)}" data-bf1="${x.busFactorOneShare.toFixed(3)}" data-dep="${x.departedCount}"/>`).join("");return`
<line x1="${E.left}" x2="${E.left+a}" y1="${E.top+o}" y2="${E.top+o}" stroke="#2a1a6e"/>
<line x1="${E.left}" x2="${E.left}" y1="${E.top}" y2="${E.top+o}" stroke="#2a1a6e"/>
${g}
${w}
${b.join("")}
<path d="${c}" fill="none" stroke="${Z}" stroke-width="2" class="trend-line"/>
<path d="${m}" fill="none" stroke="${et}" stroke-width="2" class="trend-line"/>
<path d="${h}" fill="none" stroke="${tt}" stroke-width="1.5" stroke-dasharray="4 2" class="trend-line"/>
${S}
${R}`}function mn(e){return`<div class="trend-legend">
    <span class="trend-leg" style="--lc:${Z}">Haunted share</span>
    <span class="trend-leg" style="--lc:${et}">Bus-factor-1 share</span>
    <span class="trend-leg trend-leg--dash" style="--lc:${tt}">Departed authors (right axis)</span>
    ${e?`<span class="trend-leg trend-leg--dash" style="--lc:${Z}">Forecast</span>`:""}
  </div>`}const fn=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function gn(e){return`${fn[parseInt(e.slice(5,7),10)-1]} ${e.slice(0,4)}`}function bn(e,s){const n=e.at(-1);return s.trend==="falling"?"The haunting is <em>receding</em>.":s.trend==="steady"?"The haunting <em>holds steady</em>.":n.hauntedShare>=.5?"More than half the repo is haunted, and it is <em>still rising</em>.":s.halfHauntedAt?`If nothing changes, <em>half this repo is haunted by ${gn(s.halfHauntedAt)}</em>.`:"The haunting is <em>still growing</em>."}function vn(e,s=380,n=220){if(e.length<40)return`<p class="eyebrow">Trend</p>
<p class="verdict">Not enough history.</p>
<p class="meta">The trend chart needs at least <em>40 commits</em> to show meaningful patterns. This repo has ${e.length}.</p>`;const t=Ve(e,16),a=Ut(t),o=pn(t,s,n,a);return`<p class="eyebrow">Trend</p>
<p class="verdict">How the haunting grew.</p>
<div class="trend-wrap">
  <svg id="trend-svg" class="trend-svg" viewBox="0 0 ${s} ${n}" preserveAspectRatio="xMidYMid meet" width="100%" style="height:${n}px">
    ${o}
  </svg>
  <div id="trend-tooltip" class="trend-tip" hidden></div>
</div>
${mn(!!a)}
${a?`<p class="verdict forecast-verdict">${bn(t,a)}</p>`:""}
<p class="meta trend-hint">Click a point to jump the timeline to that date. The dashed run is a straight-line forecast from the recent half of the series.</p>`}function $n(e,s,n){const t=e.querySelector("#trend-svg"),a=e.querySelector("#trend-tooltip");!t||!a||t.querySelectorAll(".trend-dot").forEach(o=>{o.addEventListener("mouseenter",i=>{const r=parseInt(o.dataset.idx??"0",10),u=s[r];if(!u)return;a.innerHTML=`<span class="trend-tip-date">${ce(dn(u.date))}</span>
        <span>Haunted: ${(u.hauntedShare*100).toFixed(0)}%</span>
        <span>BF1: ${(u.busFactorOneShare*100).toFixed(0)}%</span>
        <span>Departed: ${u.departedCount}</span>`,a.hidden=!1;const d=t.getBoundingClientRect(),p=i.clientX-d.left+10,f=i.clientY-d.top+10;a.style.left=`${Math.min(p,d.width-160)}px`,a.style.top=`${f}px`}),o.addEventListener("mouseleave",()=>{a.hidden=!0}),o.addEventListener("click",()=>{n(o.dataset.date??"")})})}const O=e=>e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]),nt=12,yn=e=>e>=730?`${Math.floor(e/365)} years`:e>=60?`${Math.floor(e/30)} months`:`${e} days`;async function wn(e,s){const n=[`https://api.github.com/orgs/${encodeURIComponent(e)}/repos?per_page=100&type=public`,`https://api.github.com/users/${encodeURIComponent(e)}/repos?per_page=100&type=owner`];let t="";for(const a of n){let o;try{o=await s(a)}catch(r){t=r instanceof Error?r.message:String(r);continue}if(o.status===404){t="not found";continue}if(o.status===403||o.status===429)throw be(o);if(!o.ok){t=`GitHub answered ${o.status}`;continue}const i=await o.json();if(!Array.isArray(i)){t="unexpected reply";continue}return i.filter(r=>!r.fork).sort((r,u)=>Date.parse(u.pushed_at??"0")-Date.parse(r.pushed_at??"0")).slice(0,nt).map(r=>r.full_name)}throw new Error(`Could not list repos for ${e}: ${t||"unknown error"}`)}function be(e){const s=e.headers.get("x-ratelimit-remaining")==="0",n=e.headers.get("x-ratelimit-reset"),t=n?new Date(parseInt(n,10)*1e3).toLocaleTimeString():"later",a=new Error(s?`GitHub rate limit reached. Try again after ${t}, or paste a token.`:"GitHub throttled reading this repo.");return a.fatal=s,a}async function xn(e,s){const[n,t]=e.split("/"),a=`https://api.github.com/repos/${encodeURIComponent(n)}/${encodeURIComponent(t)}`,o=await s(`${a}/commits?per_page=1`);if(o.status===403||o.status===429)throw be(o);if(o.status===409)throw new Error("empty repository");if(!o.ok)throw new Error(`GitHub answered ${o.status}`);const i=await o.json(),r=o.headers.get("link")??"",u=/[?&]page=(\d+)>;\s*rel="last"/.exec(r),d=u?parseInt(u[1],10):i.length,p=i[0]?.commit?.author?.date??new Date().toISOString();let f=0,c=0;const m=await s(`${a}/contributors?per_page=100&anon=true`);if(m.status===403||m.status===429)throw be(m);if(m.ok){const h=await m.json();if(Array.isArray(h)){f=h.length;const b=h.reduce((w,S)=>w+S.contributions,0);let g=0;const v=[...h].sort((w,S)=>S.contributions-w.contributions);for(const w of v)if(g+=w.contributions,c++,g>=b/2)break}}return{commits:d,lastCommit:p,contributors:f,carriedBy:c}}function kn(e,s=Date.now()){const n=Math.max(0,(s-Date.parse(e.lastCommit))/864e5),t=Math.min(1,n/730),a=e.commits>0&&e.carriedBy>0?1/e.carriedBy:0;return Math.min(1,.65*t+.35*a)}function Re(e){if(e.failed)return`<div class="spirit org-dead"><span class="n">${O(e.name)}</span><span class="s">could not be read</span></div>`;const s=Math.round(e.score*100),n=yn(Math.max(0,Math.floor((Date.now()-Date.parse(e.lastCommit))/864e5)));return`<div class="spirit btn" data-raise="${O(e.repo)}">
    <span class="n">${O(e.name)}</span>
    <span class="s">silent ${O(n)} · ${e.commits.toLocaleString()} commits · carried by ${e.carriedBy||"?"}</span>
    <span class="bar2"><i style="width:${s}%"></i></span>
  </div>`}function Sn(e){const s=`<form class="org-form" id="org-form">
    <input id="org-owner" class="compare-input" placeholder="github user or org" autocomplete="off" spellcheck="false" value="${O(e.owner)}" />
    <button class="btn1" type="submit">Scan</button>
  </form>`;if(e.loading)return`<p class="eyebrow">Graveyard</p>
<p class="verdict" style="font-size:15px">Walking the graveyard of <em>${O(e.owner)}</em>…</p>
${s}
<p class="meta">${O(e.progress)}</p>
${e.rows?.length?`<div class="org-list">${e.rows.map(Re).join("")}</div>`:""}`;if(e.error)return`<p class="eyebrow">Graveyard</p>
<p class="verdict" style="font-size:15px; color:var(--rust)">The graveyard stayed shut.</p>
<p class="meta">${O(e.error)}</p>
${s}`;if(!e.rows)return`<p class="eyebrow">Graveyard</p>
<p class="verdict">One owner, every repo, <em>ranked by how deep the grave is</em>.</p>
${s}
<p class="meta">Reads the ${nt} most recently pushed public repos: how long each has been silent and how few people carry it. Click one to exhume it fully.${e.tokenSet?"":" Two light requests per repo, so the anonymous budget survives the walk."}</p>`;const n=[...e.rows].sort((a,o)=>(o.failed?-1:o.score)-(a.failed?-1:a.score)),t=n.find(a=>!a.failed);return`<p class="eyebrow">Graveyard</p>
<p class="verdict">${t?`<em>${O(t.name)}</em> is the deepest grave in ${O(e.owner)}'s yard.`:"Nothing here could be read."}</p>
${s}
<div class="org-list">${n.map(Re).join("")}</div>
<p class="meta">Ranked by silence and how few people carry the repo. Click one to exhume it fully.</p>`}const ie=[[255,246,200],[255,177,46],[226,51,91],[107,26,143],[30,16,70]];function En(e){const s=Math.max(0,Math.min(1,e))*(ie.length-1),n=Math.min(Math.floor(s),ie.length-2),t=s-n,a=ie[n].map((o,i)=>Math.round(o+(ie[n+1][i]-o)*t));return`rgb(${a[0]},${a[1]},${a[2]})`}function Ln(e,s){const n=s.map(a=>a.date).sort(),t=Ue(s,s).a;return{repo:e,from:(n[0]??"").slice(0,4),to:(n[n.length-1]??"").slice(0,4),commits:t.commits,hauntedPct:Math.round(t.hauntedShare*100),departed:t.departed}}function Cn(e){const t=document.createElement("canvas");t.width=1200,t.height=630;const a=t.getContext("2d"),o='"Share Tech Mono", "DejaVu Sans Mono", ui-monospace, monospace';a.fillStyle="#07041c",a.fillRect(0,0,1200,630),a.strokeStyle="#ffb12e",a.lineWidth=4;for(const[r,u,d,p]of[[40,40,1,1],[1160,40,-1,1],[40,590,1,-1],[1160,590,-1,-1]])a.beginPath(),a.moveTo(r+d*60,u),a.lineTo(r,u),a.lineTo(r,u+p*60),a.stroke();a.textBaseline="alphabetic",a.fillStyle="#ffb12e",a.font=`bold 30px ${o}`,a.fillText("EXHUME",90,110),a.fillStyle="#d08ab4",a.font=`20px ${o}`,a.fillText("ask the dead why",260,110),a.fillStyle="#ffe9b8",a.font=`bold ${e.repo.length<22?64:48}px ${o}`,a.fillText(e.repo,90,235),a.fillStyle="#d08ab4",a.font=`26px ${o}`,a.fillText(`${e.from} to ${e.to}  |  from git history`,90,295),[[e.commits.toLocaleString("en-US"),"commits"],[`${e.hauntedPct}%`,"files haunted"],[e.departed.toLocaleString("en-US"),"authors departed"]].forEach(([r,u],d)=>{a.fillStyle="#ffb12e",a.font=`bold 52px ${o}`,a.fillText(r,90+d*280,400),a.fillStyle="#ffe9b8",a.font=`20px ${o}`,a.fillText(u,90+d*280,435)});for(let r=0;r<600;r++)a.fillStyle=En(r/600),a.fillRect(90+r,520,1,16);return a.fillStyle="#d08ab4",a.font=`18px ${o}`,a.textAlign="left",a.fillText("alive and tended",90,566),a.textAlign="right",a.fillText("orphaned, long untouched",690,566),a.fillText("swayamsgit.github.io/exhume",1110,570),t}function Tn(e){Cn(e).toBlob(s=>{if(!s)return;const n=document.createElement("a");n.href=URL.createObjectURL(s),n.download=`exhume-${e.repo.replace("/","-")}.png`,n.click()},"image/png")}const N=document.getElementById("app"),l={entries:[],repo:"",snap:null,report:null,commits:[],bySha:new Map,rows:new Map,sel:null,showDead:!1,tab:"dossier",ghost:"",obituaryAuthor:"",departedView:"obituaries",timelineIdx:0,viewCommits:[],viewReport:null,viewRows:new Map,compareRepo:"",compareCommits:null,compareLoading:!1,compareError:"",seanceQuestion:"",seanceAnswer:null,orgOwner:"",orgRows:null,orgLoading:!1,orgProgress:"",orgError:"",loadError:null,retryRepo:""},Mn=["thermal"],je={crypt:["#d8cfb8","#a89c7a","#7a6249","#4a362e","#261d19"],lantern:["#f0d79c","#c19a55","#7c5a34","#3a3326","#121c15"],ledger:["#efe6cd","#b9a883","#7b6a4c","#3b3024","#15100c"],phosphor:["#b6ffd9","#4fe39c","#1f9467","#0c4a36","#04150f"],thermal:["#fff6c8","#ffb12e","#e2335b","#6b1a8f","#140b4a"],xray:["#f1faff","#9fd2f0","#4f86ad","#1f4260","#0b1826"],specimen:["#f8e6b4","#dca445","#9a5420","#552a12","#22110a"]};function Rn(){return document.documentElement.dataset.theme||"crypt"}function jn(e){document.documentElement.dataset.theme=e;const s=new URL(location.href);s.searchParams.set("theme",e),history.replaceState(null,"",s),document.querySelectorAll(".themes button").forEach(n=>n.setAttribute("aria-pressed",String(n.dataset.t===e))),l.viewReport&&W()}const y=e=>e.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]),I=e=>e.slice(0,10),H=e=>e.slice(0,4),G=(e,s)=>e.length>s?e.slice(0,s-1)+"…":e,ee=e=>e>=730?`${Math.floor(e/365)} years`:e>=60?`${Math.floor(e/30)} months`:`${e} days`,An=()=>new Set(l.viewReport.ghosts.map(e=>e.name));function In(e){const s=je[Rn()]??je.crypt,n=Math.min(.9999,Math.max(0,e))*(s.length-1),t=Math.floor(n),a=n-t,o=s[t],i=s[t+1],r=(d,p)=>parseInt(d.slice(1+p*2,3+p*2),16),u=d=>Math.round(r(o,d)+(r(i,d)-r(o,d))*a);return`rgb(${u(0)},${u(1)},${u(2)})`}function xe(){const e=l.commits,s=l.timelineIdx,n=s===0||s>=e.length?e:e.slice(0,s+1);l.viewCommits=n,l.viewReport=ye(n),l.viewRows=new Map(l.viewReport.files.map(t=>[t.path,t]))}function pe(){const e=l.viewCommits;return e.length?e[e.length-1].date:""}function st(){const e=document.getElementById("scrubber"),s=document.getElementById("scrubber-label");if(!e||!s)return;e.max=String(l.commits.length-1),e.value=String(l.timelineIdx===0?l.commits.length-1:l.timelineIdx);const n=pe();s.textContent=n?I(n):""}function ae(){return sessionStorage.getItem("exhume:token")??""}function Ae(e){e?sessionStorage.setItem("exhume:token",e):sessionStorage.removeItem("exhume:token")}async function le(){const e=new URLSearchParams(location.search).get("theme");document.documentElement.dataset.theme=e&&Mn.includes(e)?e:"thermal",N.innerHTML='<div class="loading">Opening the crypt…</div>',l.entries=await(await fetch("./data/index.json")).json(),l.entries.sort((n,t)=>n.repo.localeCompare(t.repo));const s=new URLSearchParams(location.search).get("repo");if(!s){Qe(N,l.entries,n=>B(n));return}await B(s)}async function at(e,s){const[n,t]=e.split("/"),a=`exhume:${e}`,o=sessionStorage.getItem(a);if(o)return JSON.parse(o);const i=s?100:25;let r=0,u;const d=await Ft(n,t,{perPage:i,maxPages:1,fetchFn:async(p,f)=>{const c={};s&&(c.Authorization=`Bearer ${s}`);const m=await fetch(p,{...f,headers:{...f?.headers,...c}});r=m.status;const h=m.headers.get("x-ratelimit-reset");return h&&(u=parseInt(h,10)),m}}).catch(p=>{throw Ye({err:p,status:r||0,resetAt:u,repo:e})});if(!d.length)throw Xe(e);try{sessionStorage.setItem(a,JSON.stringify(d))}catch{}return d}async function B(e){const s=l.entries.find(d=>d.repo===e);l.repo=e,l.sel=null,l.ghost="",l.obituaryAuthor="",l.departedView="obituaries",l.timelineIdx=0,l.loadError=null,l.retryRepo=e,l.seanceQuestion="",l.seanceAnswer=null,Dn();const n=document.querySelector(".canvas");if(!/^[\w.-]+\/[\w.-]+$/.test(e)){n.insertAdjacentHTML("beforeend",'<div class="loading" id="ld"></div>');const d=document.getElementById("ld");d.innerHTML=K(Je(e),{actionLabel:"Back to landing",actionData:"go-landing",actionValue:"1"}),d.querySelector("[data-go-landing]")?.addEventListener("click",()=>le());return}n.insertAdjacentHTML("beforeend",`<div class="loading" id="ld">Raising ${y(e)}…</div>`);let t;if(s){const d=await(await fetch(`./data/${s.file}`)).json(),p=Ne(d);if(l.snap=p,t=p.commits,!t.length){const f=document.getElementById("ld");f&&(f.innerHTML=K(Xe(e),{actionLabel:"Back to landing",actionData:"go-landing",actionValue:"1"}),f.querySelector("[data-go-landing]")?.addEventListener("click",()=>le()));return}}else try{t=await at(e,ae())}catch(d){const p=d&&typeof d=="object"&&"kind"in d?d:Ye({err:d,status:0});l.loadError=p;const f=document.getElementById("ld");f&&(f.innerHTML=K(p,{actionLabel:"Back to landing",actionData:"go-landing",actionValue:"1",showTokenAction:p.kind==="rateLimit"}),f.querySelector("[data-go-landing]")?.addEventListener("click",()=>le()),f.querySelector("[data-state-retry]")?.addEventListener("click",()=>B(l.retryRepo)),f.querySelector("[data-state-token]")?.addEventListener("click",()=>{const c=document.getElementById("token-row");c&&(c.hidden=!1,document.getElementById("token-input")?.focus())}));return}l.commits=C(t),l.bySha=new Map(l.commits.map(d=>[d.sha,d]));const a=new URLSearchParams(location.search),o=a.get("at");if(o){const d=Date.parse(o);if(!isNaN(d)){let p=l.commits.length-1;for(let f=l.commits.length-1;f>=0;f--){if(Date.parse(l.commits[f].date)<=d){p=f;break}p=0}l.timelineIdx=p}}xe(),l.report=l.viewReport,l.rows=l.viewRows,document.getElementById("ld")?.remove(),z(),ke(),st();const i=a.get("file"),r=a.get("dir");i&&l.viewRows.has(i)?l.sel={kind:"file",path:i}:r&&(l.sel={kind:"dir",path:r});const u=a.get("tab");u==="departed"?l.tab="departed":u==="curse"?l.tab="curse":u==="compare"?l.tab="compare":u==="seance"?l.tab="seance":u==="trend"?l.tab="trend":u==="org"?l.tab="org":l.tab="dossier",W(),T(),a.get("resurrect")&&l.sel&&lt(l.sel.path)}function z(){const e=new URL(location.href);e.searchParams.set("repo",l.repo),l.sel?.kind==="file"?(e.searchParams.set("file",l.sel.path),e.searchParams.delete("dir")):l.sel?.kind==="dir"?(e.searchParams.set("dir",l.sel.path),e.searchParams.delete("file")):(e.searchParams.delete("file"),e.searchParams.delete("dir")),l.tab!=="dossier"?e.searchParams.set("tab",l.tab):e.searchParams.delete("tab"),l.timelineIdx>0&&l.timelineIdx<l.commits.length-1?e.searchParams.set("at",I(pe())):e.searchParams.delete("at"),history.replaceState(null,"",e)}function Dn(){N.innerHTML=`
  <div class="bar">
    <button class="mark" id="mark-home" aria-label="Return to landing">Exhume <i>ask the dead why</i></button>
    <nav class="crypt">${l.entries.map(n=>`<button data-repo="${y(n.repo)}" aria-current="${n.repo===l.repo}">${y(n.repo)}</button>`).join("")}</nav>
    <form class="summon" id="live"><input id="repoq" placeholder="owner/repo" aria-label="Summon any public GitHub repo" autocomplete="off" spellcheck="false" /><button type="submit">Raise</button></form>
    <div class="search"><input id="q" placeholder="Jump to a file…" autocomplete="off" spellcheck="false" /><ul id="res" hidden></ul></div>
    <button class="btn-token-toggle" id="token-toggle" aria-expanded="false" title="Set GitHub token for higher rate limits">Token</button>
  </div>
  <div class="token-row" id="token-row" hidden>
    <label class="token-label">GitHub token (stays in this browser tab only):</label>
    <input class="token-input" id="token-input" type="password" placeholder="ghp_…" autocomplete="off" spellcheck="false" value="${y(ae())}" />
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
        <button role="tab" data-tab="org">Graveyard</button>
      </div>
      <div class="pane" id="pane"></div>
    </aside>
  </div>`,document.getElementById("mark-home").addEventListener("click",()=>{const n=new URL(location.href);n.searchParams.delete("repo"),n.searchParams.delete("file"),n.searchParams.delete("dir"),n.searchParams.delete("tab"),n.searchParams.delete("at"),history.replaceState(null,"",n),Qe(N,l.entries,t=>B(t))}),N.querySelectorAll(".crypt button").forEach(n=>n.addEventListener("click",()=>B(n.dataset.repo))),N.querySelectorAll(".tabs button").forEach(n=>n.addEventListener("click",()=>{l.tab=n.dataset.tab,z(),T()})),Wn(),document.getElementById("live").addEventListener("submit",n=>{n.preventDefault();const t=document.getElementById("repoq").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,"");if(/^[\w.-]+\/[\w.-]+$/.test(t))B(t);else if(t){const a=document.getElementById("pane");a&&(l.tab="dossier",a.innerHTML=K(Je(t),{actionLabel:"Clear",actionData:"action",actionValue:"clear"}),a.querySelector("[data-action='clear']")?.addEventListener("click",()=>{document.getElementById("repoq").value="",T()}))}}),document.getElementById("token-toggle").addEventListener("click",()=>{const n=document.getElementById("token-row"),t=document.getElementById("token-toggle"),a=n.hidden;n.hidden=!a,t.setAttribute("aria-expanded",String(a)),a&&document.getElementById("token-input").focus()}),document.getElementById("token-save").addEventListener("click",()=>{const n=document.getElementById("token-input").value.trim();Ae(n);const t=document.getElementById("token-hint");t.textContent=n?"Saved. Live repos will fetch 100 commits.":"Cleared.",setTimeout(()=>{t.textContent=""},2500)}),document.getElementById("token-clear").addEventListener("click",()=>{Ae(""),document.getElementById("token-input").value="";const n=document.getElementById("token-hint");n.textContent="Cleared.",setTimeout(()=>{n.textContent=""},2e3)}),document.querySelectorAll("body > .fx, body > .themes").forEach(n=>n.remove()),document.body.insertAdjacentHTML("beforeend",'<div class="fx paper"></div><div class="fx crt"></div>'),document.querySelectorAll(".themes button").forEach(n=>n.addEventListener("click",()=>jn(n.dataset.t)));const e=document.getElementById("canvas");e.addEventListener("mousemove",n=>{const t=e.getBoundingClientRect(),a=document.getElementById("lantern");a.style.setProperty("--mx",n.clientX-t.left+"px"),a.style.setProperty("--my",n.clientY-t.top+"px")}),window.addEventListener("resize",Ie(()=>l.viewReport&&W(),150));const s=Ie(n=>{l.timelineIdx=n>=l.commits.length-1?0:n,xe(),l.report=l.viewReport,l.rows=l.viewRows,z();const t=document.getElementById("scrubber-label");t&&(t.textContent=I(pe())),ke(),W(),T()},120);document.getElementById("scrubber")?.addEventListener("input",n=>{const t=parseInt(n.target.value,10),a=document.getElementById("scrubber-label");if(a&&l.commits.length){const o=l.commits[Math.min(t,l.commits.length-1)];o&&(a.textContent=I(o.date))}s(t)})}function Ie(e,s){let n;return(...t)=>{clearTimeout(n),n=window.setTimeout(()=>e(...t),s)}}function ke(){const e=l.viewReport,n=e.files.filter(d=>d.alive).filter(d=>d.haunting==="haunted").length,t=l.viewCommits,a=l.commits[0].date,o=l.commits[l.commits.length-1].date,i=l.timelineIdx>0&&l.timelineIdx<l.commits.length-1;document.getElementById("strip").innerHTML=`
    <h1>${y(l.repo)}</h1>
    <span><b>${t.length.toLocaleString()}</b>${i?`<span class="scrubber-filtered"> of ${l.commits.length.toLocaleString()}</span>`:""} commits, ${H(a)} to ${H(o)}</span>
    <span><b>${e.ghosts.length}</b> departed authors</span>
    <span><b>${n}</b> haunted files</span>
    <span><b>${e.deleted.length.toLocaleString()}</b> buried</span>
    <label><input type="checkbox" id="dead" ${l.showDead?"checked":""}/> show the dead</label>
    <button class="btn-copy-link" id="copy-link" title="Copy shareable link">Copy link</button>`,document.getElementById("dead").addEventListener("change",d=>{l.showDead=d.target.checked,W()}),document.getElementById("copy-link").addEventListener("click",async d=>{z();const p=location.href,f=d.currentTarget;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(p);else{const m=document.createElement("input");m.value=p,m.style.position="fixed",m.style.opacity="0",document.body.appendChild(m),m.select(),document.execCommand("copy"),m.remove()}const c=f.textContent;f.textContent="Copied!",setTimeout(()=>{f.textContent=c},1500)}catch{}});const r=document.getElementById("scrubber-start"),u=document.getElementById("scrubber-end");r&&(r.textContent=H(a)),u&&(u.textContent=H(o))}function On(){const e={name:"",path:"",children:[]};for(const s of l.viewReport.files){if(!s.alive&&!l.showDead)continue;const n=s.path.split("/");let t=e;for(let a=0;a<n.length-1;a++){const o=n.slice(0,a+1).join("/");let i=t.children.find(r=>r.path===o&&r.children);i||(i={name:n[a],path:o,children:[]},t.children.push(i)),t=i}t.children.push({name:n[n.length-1],path:s.path,row:s,value:Math.max(1,s.commits)})}return e}function W(){const e=document.getElementById("canvas"),s=document.getElementById("svg"),n=e.clientWidth,t=e.clientHeight;if(!n||!t)return;const a=ve(On()).sum(h=>h.value??0).sort((h,b)=>(b.value??0)-(h.value??0)),o=At().size([n,t]).tile(Pe.ratio(1.2)).paddingInner(1).paddingOuter(2).paddingTop(h=>h.depth===0?0:h.children?15:0)(a),i=o.leaves(),r=o.descendants().filter(h=>h.children&&h.depth>0&&h.x1-h.x0>40&&h.y1-h.y0>22),u=l.sel,d=l.viewReport.files.filter(h=>h.alive).map(h=>h.decay).sort((h,b)=>h-b),p=h=>{let b=0,g=d.length;for(;b<g;){const v=b+g>>1;d[v]<h?b=v+1:g=v}return d.length?b/d.length:0},f=new Set(l.viewReport.files.filter(h=>h.alive&&h.haunting==="haunted").sort((h,b)=>b.commits*b.decay-h.commits*h.decay).slice(0,25).map(h=>h.path));let c="";for(const h of r){const b=u?.kind==="dir"&&u.path===h.data.path;c+=`<rect class="dirbox" x="${h.x0}" y="${h.y0}" width="${h.x1-h.x0}" height="${h.y1-h.y0}"/>`,c+=`<text class="dirlabel ${b?"sel":""}" data-dir="${y(h.data.path)}" x="${h.x0+5}" y="${h.y0+11}">${y(G(h.data.name,Math.max(3,Math.floor((h.x1-h.x0-10)/7))))}</text>`}for(const h of i){const b=h.data.row,g=h.x1-h.x0,v=h.y1-h.y0;if(g<.6||v<.6)continue;const w=["cell",b.alive?"":"dead",b.alive&&f.has(b.path)?"haunted":"",u?.kind==="file"&&u.path===b.path?"sel":""].join(" "),S=b.alive?` fill="${In(.12+p(b.decay)*.8)}"`:"";c+=`<rect class="${w}" data-path="${y(b.path)}" x="${h.x0}" y="${h.y0}" width="${g}" height="${v}"${S}/>`,g>64&&v>16&&b.alive&&(c+=`<text class="cell-label" x="${h.x0+4}" y="${h.y0+11}" style="fill:${p(b.decay)>.5?"var(--label-light)":"var(--label-dark)"}">${y(G(h.data.name,Math.floor((g-8)/6.2)))}</text>`)}s.setAttribute("viewBox",`0 0 ${n} ${t}`),s.innerHTML=c;const m=document.getElementById("tip");s.querySelectorAll("rect.cell").forEach(h=>{h.addEventListener("mousemove",b=>{const g=l.viewRows.get(h.dataset.path);m.innerHTML=`<div class="p">${y(g.path)}</div><div class="m">${g.alive?`${g.commits} rewrites · last touched ${I(g.lastTouched)}`:`buried · last touched ${I(g.lastTouched)}`}</div>`,m.classList.add("on");const v=e.getBoundingClientRect(),w=Math.min(b.clientX-v.left+14,n-330);m.style.left=Math.max(0,w)+"px",m.style.top=Math.min(b.clientY-v.top+16,t-60)+"px"}),h.addEventListener("mouseleave",()=>m.classList.remove("on")),h.addEventListener("click",()=>V({kind:"file",path:h.dataset.path}))}),s.querySelectorAll("text.dirlabel").forEach(h=>h.addEventListener("click",()=>V({kind:"dir",path:h.dataset.dir})))}function V(e){l.sel=e,l.tab="dossier",l.obituaryAuthor="",z(),W(),T()}function T(){document.querySelectorAll(".tabs button").forEach(s=>s.setAttribute("aria-selected",String(s.dataset.tab===l.tab)));const e=document.getElementById("pane");if(e.scrollTop=0,l.tab==="curse")e.innerHTML=Fn();else if(l.tab==="departed")e.innerHTML=ct();else if(l.tab==="compare")e.innerHTML=Pn();else if(l.tab==="org")e.innerHTML=Sn({owner:l.orgOwner,rows:l.orgRows,loading:l.orgLoading,progress:l.orgProgress,error:l.orgError,tokenSet:!!ae()});else if(l.tab==="seance"){const s=new Set([...l.viewRows.keys()]);e.innerHTML=tn({commits:l.viewCommits,knownPaths:s,onFilePick:n=>V({kind:"file",path:n}),onLoad:B},l.seanceQuestion,l.seanceAnswer),nn(e,{commits:l.viewCommits,knownPaths:s,onFilePick:n=>V({kind:"file",path:n}),onLoad:B},(n,t)=>{l.seanceQuestion=n,l.seanceAnswer=t,T()}),ge(e);return}else if(l.tab==="trend"){const s=l.viewCommits.length>=40?Ve(l.viewCommits,16):[];e.innerHTML=vn(l.viewCommits),$n(e,s,n=>{const t=Date.parse(n);if(isNaN(t))return;let a=l.commits.length-1;for(let i=l.commits.length-1;i>=0;i--){if(Date.parse(l.commits[i].date)<=t){a=i;break}a=0}l.timelineIdx=a,xe(),l.report=l.viewReport,l.rows=l.viewRows,z();const o=document.getElementById("scrubber-label");o&&(o.textContent=I(pe())),st(),ke(),W(),T()}),ge(e);return}else e.innerHTML=l.sel?l.sel.kind==="file"?Hn(l.sel.path):Bn(l.sel.path):ot();ge(e)}function ot(){const s=l.viewReport.files.filter(n=>n.alive).sort((n,t)=>t.commits*t.decay-n.commits*n.decay)[0];return`<div class="empty">
    <p class="eyebrow">The board is quiet</p>
    <p class="verdict">Pick a file on the map and ask it <em>why</em> it is still here.</p>
    <p class="meta">Dark cells are files whose authors left and nobody has touched in years. Cells that breathe red are haunted: rewritten again and again by people who are gone.</p>
    ${s?`<div class="actions"><button class="btn1" data-pick="${y(s.path)}">Summon the most haunted file</button></div><p class="hint">${y(s.path)}</p>`:""}
    <div class="glyphs"><span>A B C D E F G H I J K L M</span><span>N O P Q R S T U V W X Y Z</span></div>
  </div>`}function rt(e,s=7){const n=new Map(l.viewReport.ghosts.map(a=>[a.name,a])),t=Object.values(e).reduce((a,o)=>a+o,0)||1;return Object.entries(e).sort((a,o)=>o[1]-a[1]).slice(0,s).map(([a,o])=>{const i=n.get(a);return`<div class="spirit btn ${i?"gone":""}" data-ghost="${y(a)}"><span class="n">${y(a)}</span><span class="s">${i?`gone ${ee(i.daysSilent)}`:"still around"}</span><span class="bar2"><i style="width:${Math.round(o/t*100)}%"></i></span></div>`}).join("")}function it(e){const s=e.map(d=>l.bySha.get(d)?.date).filter(Boolean);if(!s.length)return"";const n=Date.parse(l.commits[0].date),t=Date.parse(l.commits[l.commits.length-1].date),a=48,o=new Array(a).fill(0);for(const d of s)o[Math.min(a-1,Math.floor((Date.parse(d)-n)/(t-n||1)*a))]++;const i=Math.max(...o),r=300/a;return`<svg class="spark" viewBox="0 0 300 56" preserveAspectRatio="none"><line x1="0" x2="300" y1="50.5" y2="50.5" stroke="#2a2721"/>${o.map((d,p)=>`<rect x="${p*r+.5}" y="${50-d/i*46}" width="${r-1}" height="${Math.max(d?1.5:0,d/i*46)}" fill="#a39b86"/>`).join("")}</svg>
  <div class="meta" style="display:flex;justify-content:space-between"><span>${H(l.commits[0].date)}</span><span>${H(l.commits[l.commits.length-1].date)}</span></div>`}function qn(e){const s=[...new Set(e.filter(n=>n.kind!=="revert").map(n=>n.ref))].slice(0,10);return s.length?`<section><h3>Linked discussions</h3><div class="refs">${s.map(n=>`<a href="https://github.com/${y(l.repo)}/issues/${y(n.slice(1))}" target="_blank" rel="noopener">${y(n)}</a>`).join("")}</div></section>`:""}function Hn(e){const s=l.viewRows.get(e),n=qt(l.viewCommits,e);if(!s||!n)return K(Yt(e),{actionLabel:"Back to map",actionData:"action",actionValue:"clear"});const t=An(),a=Object.values(n.authors).reduce((d,p)=>d+p,0),o=Object.entries(n.authors).filter(([d])=>t.has(d)).reduce((d,[,p])=>d+p,0)/(a||1),i=M(l.viewCommits).get(e),r=Math.floor((Date.parse(l.viewReport.now)-Date.parse(s.lastTouched))/864e5),u=s.alive?s.haunting==="haunted"?`Rewritten <em>${s.commits} times</em>, ${Math.round(o*100)}% of it by people who left.`:o>.5?`Mostly written by <em>people who are gone</em>. Untouched for ${ee(r)}.`:`Still tended. Last touched ${ee(r)} ago.`:`Buried in <em>${H(s.lastTouched)}</em>. It lived ${ee(Math.floor((Date.parse(s.lastTouched)-Date.parse(s.firstTouched))/864e5))}.`;return`
    <p class="eyebrow">Summoned</p>
    <p class="path">${y(e)}<span class="badge ${s.alive?s.haunting:"dead"}">${s.alive?s.haunting:"buried"}</span></p>
    <p class="verdict">${u}</p>
    ${n.born?`<section><h3>Born ${I(n.born.date)}</h3><p class="quote">"${y(G(n.born.subject,140))}"</p><div class="meta">${y(n.born.author)} · ${y(n.born.sha.slice(0,7))}</div></section>`:""}
    ${n.lastTouch&&n.lastTouch!==n.born?`<section><h3>${s.alive?"Last touched":"Last breath"} ${I(n.lastTouch.date)}</h3><p class="quote">"${y(G(n.lastTouch.subject,140))}"</p><div class="meta">${y(n.lastTouch.author)} · ${y(n.lastTouch.sha.slice(0,7))}</div></section>`:""}
    <section><h3>Spirits · bus factor ${s.busFactor}</h3>${rt(n.authors)}</section>
    ${n.turningPoints.length?`<section><h3>Turning points</h3>${n.turningPoints.map(d=>`<div class="tp"><span class="d">${I(d.date)}</span> ${y(d.author)}<br/>${y(G(d.subject,120))}</div>`).join("")}</section>`:""}
    ${qn(n.references)}
    ${i?`<section><h3>Rewrites over time</h3>${it(i.shas)}</section>`:""}
    <div class="actions">
      <button class="btn1" data-resurrect="${y(e)}">Resurrect</button>
      <button class="btn2" data-copy="Use the exhume MCP server: run why_exists on ${y(e)} and tell me whether it is safe to change.">Copy Kiro prompt</button>
    </div>`}function Bn(e){const s=l.viewReport.files.filter(d=>d.path.startsWith(e+"/"));if(!s.length)return ot();const n=s.filter(d=>d.alive),t=M(l.viewCommits),a={},o=[];for(const d of s){const p=t.get(d.path);if(p){o.push(...p.shas);for(const[f,c]of Object.entries(p.authors))a[f]=(a[f]??0)+c}}const i=n.length?n.reduce((d,p)=>d+p.decay,0)/n.length:1,r=[...n].sort((d,p)=>p.decay*p.commits-d.decay*d.commits).slice(0,5),u=s.map(d=>d.lastTouched).sort().pop();return`
    <p class="eyebrow">Summoned folder</p>
    <p class="path">${y(e)}/</p>
    <p class="verdict">${n.length} files standing, <em>${s.length-n.length} buried</em>. Last touched ${I(u)}.</p>
    <section><h3>Average decay</h3><div class="ramp" style="width:100%;height:6px;position:relative"><i style="position:absolute;left:${Math.round(i*100)}%;top:-4px;width:2px;height:14px;background:#e6dfcd"></i></div></section>
    <section><h3>Spirits</h3>${rt(a)}</section>
    ${r.length?`<section><h3>Most haunted inside</h3>${r.map(d=>`<div class="spirit btn" data-pick="${y(d.path)}"><span class="n">${y(d.path.slice(e.length+1))}</span><span class="s">${d.commits} rewrites</span></div>`).join("")}</section>`:""}
    <section><h3>Rewrites over time</h3>${it(o)}</section>
    <div class="actions">
      <button class="btn1" data-resurrect="${y(e)}">Resurrect this folder</button>
      <button class="btn2" data-copy="Use the exhume MCP server: run resurrect_bundle on ${y(e)} and draft a plan to revive it.">Copy Kiro prompt</button>
    </div>`}function De(){const e=l.viewReport,s=e.files.filter(t=>t.alive),n=s.filter(t=>t.haunting==="haunted").length;return{files:s.length,departed:e.ghosts.length,hauntedShare:s.length>0?n/s.length:0}}function Fn(){const e=se(l.viewCommits,15),s=e.length?e[0].score:100,n=e.map(t=>{const a=Math.round(t.score/Math.max(1,s)*100);return`<div class="curse-row btn" data-pick="${y(t.path)}">
      <div class="curse-path">${y(t.path)}<span class="badge ${t.haunting}">${t.haunting}</span></div>
      <div class="curse-bar-wrap"><div class="curse-bar" style="width:${a}%"></div><span class="curse-score">${t.score}</span></div>
      <div class="curse-reason">${y(t.reason)}</div>
    </div>`}).join("");return`
    <p class="eyebrow">Curse list</p>
    <p class="verdict">Top <em>${e.length} files</em> ranked by risk score.</p>
    <div class="curse-list">${n||'<p class="meta">No cursed files in this slice.</p>'}</div>
    <div class="actions">
      <button class="btn1" id="dl-badge">Download SVG badge</button>
      <button class="btn2" id="copy-markdown">Copy README snippet</button>
      <button class="btn2" id="export-haunted">Export HAUNTED.md</button>
      <button class="btn2" id="export-haunted-html">Download HTML report</button>
      <button class="btn2" id="dl-card">Download share card</button>
    </div>
    <p class="meta">Download the badge, commit it as haunted-badge.svg next to your README, then paste the snippet.</p>`}function Pn(){const s=l.entries.filter(c=>c.repo!==l.repo).map(c=>`<option value="${y(c.repo)}" ${l.compareRepo===c.repo?"selected":""}>${y(c.repo)}</option>`).join("");if(l.compareLoading)return`
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px">Raising <em>${y(l.compareRepo)}</em>…</p>`;if(l.compareError)return`
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px; color:var(--rust)">Could not raise repo.</p>
      <p class="meta">${y(l.compareError)}</p>
      <div class="compare-picker">
        <select class="compare-select" id="cmp-select">${s}</select>
        <form class="compare-live" id="cmp-live"><input id="cmp-repoq" class="compare-input" placeholder="owner/repo" autocomplete="off" spellcheck="false"/><button class="btn2" type="submit">Raise</button></form>
      </div>`;const n=l.compareCommits?Ue(l.viewCommits,l.compareCommits):null,t=`
    <div class="compare-picker">
      <select class="compare-select" id="cmp-select">
        <option value="">— pick a repo from the crypt —</option>
        ${s}
      </select>
      <form class="compare-live" id="cmp-live">
        <input id="cmp-repoq" class="compare-input" placeholder="owner/repo" autocomplete="off" spellcheck="false"/>
        <button class="btn2" type="submit">Raise</button>
      </form>
    </div>`;if(!n)return`
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px">Pick a second repo to compare.</p>
      ${t}`;const{a,b:o,verdict:i}=n,r=(c,m)=>m>0?Math.round(c/m*100):0,u=[{label:"Commits",av:a.commits,bv:o.commits,fmt:c=>c.toLocaleString(),max:Math.max(a.commits,o.commits)},{label:"Alive files",av:a.files,bv:o.files,fmt:c=>c.toLocaleString(),max:Math.max(a.files,o.files)},{label:"Haunted share",av:a.hauntedShare,bv:o.hauntedShare,fmt:c=>`${(c*100).toFixed(0)}%`,max:1},{label:"Avg decay",av:a.avgDecay,bv:o.avgDecay,fmt:c=>c.toFixed(2),max:1},{label:"Departed authors",av:a.departed,bv:o.departed,fmt:c=>c.toLocaleString(),max:Math.max(a.departed,o.departed)},{label:"Bus-factor-one share",av:a.busFactorOneShare,bv:o.busFactorOneShare,fmt:c=>`${(c*100).toFixed(0)}%`,max:1}],d=`
    <table class="cmp-table">
      <thead><tr><th>Metric</th><th>${y(l.repo)}</th><th>${y(l.compareRepo)}</th></tr></thead>
      <tbody>
        ${u.map(c=>`
          <tr>
            <td class="cmp-metric">${y(c.label)}</td>
            <td class="cmp-cell">
              <span class="cmp-val">${c.fmt(c.av)}</span>
              <div class="cmp-bar-wrap"><div class="cmp-bar cmp-bar-a" style="width:${r(c.av,c.max)}%"></div></div>
            </td>
            <td class="cmp-cell">
              <span class="cmp-val">${c.fmt(c.bv)}</span>
              <div class="cmp-bar-wrap"><div class="cmp-bar cmp-bar-b" style="width:${r(c.bv,c.max)}%"></div></div>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>`,p=a.topCursed.length?`<section><h3>${y(l.repo)} — most cursed</h3>${a.topCursed.map(c=>`<div class="curse-row"><div class="curse-path">${y(c.path)}<span class="badge ${c.haunting}">${c.haunting}</span></div><div class="curse-reason">${y(c.reason)}</div></div>`).join("")}</section>`:"",f=o.topCursed.length?`<section><h3>${y(l.compareRepo)} — most cursed</h3>${o.topCursed.map(c=>`<div class="curse-row"><div class="curse-path">${y(c.path)}<span class="badge ${c.haunting}">${c.haunting}</span></div><div class="curse-reason">${y(c.reason)}</div></div>`).join("")}</section>`:"";return`
    <p class="eyebrow">Compare</p>
    <p class="verdict">${y(i)}</p>
    ${t}
    ${d}
    ${p}
    ${f}`}async function Oe(e){if(e){l.compareRepo=e,l.compareLoading=!0,l.compareError="",l.compareCommits=null,T();try{const s=l.entries.find(t=>t.repo===e);let n;if(s){const t=await(await fetch(`./data/${s.file}`)).json();n=Ne(t).commits}else n=await at(e,ae());l.compareCommits=C(n)}catch(s){l.compareError=s instanceof Error?s.message:String(s)}l.compareLoading=!1,T()}}async function _n(e){if(e=e.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\/$/,""),!/^[\w.-]+$/.test(e))return;l.orgOwner=e,l.orgRows=null,l.orgError="",l.orgLoading=!0,l.orgProgress="Listing repos…",T();const s=ae(),n=async o=>{const i={};return s&&(i.Authorization=`Bearer ${s}`),fetch(o,{headers:i})};let t;try{t=await wn(e,n)}catch(o){l.orgLoading=!1,l.orgError=o instanceof Error?o.message:String(o),T();return}const a=[];l.orgRows=a;for(let o=0;o<t.length;o++){const i=t[o];l.orgProgress=`Reading ${i} (${o+1} of ${t.length})…`,T();try{const r=await xn(i,n);a.push({repo:i,name:i.split("/")[1]??i,...r,score:kn(r)})}catch(r){const u=r instanceof Error?r.message:String(r);if(a.push({repo:i,name:i.split("/")[1]??i,commits:0,lastCommit:"",contributors:0,carriedBy:0,score:0,failed:u}),r.fatal)break}}l.orgLoading=!1,l.orgProgress="",T()}function Nn(e){const s=we(l.viewCommits,e);if(!s)return ct();const n=s.solelyOwned.length?`<section><h3>Solely owns</h3>${s.solelyOwned.slice(0,8).map(a=>`<div class="spirit btn" data-pick="${y(a)}"><span class="n">${y(a)}</span></div>`).join("")}</section>`:"";let t="";if(s.solelyOwned.length){const a=s.solelyOwned[0],o=We(l.viewCommits,a);if(o.length>1){const i=o.filter(r=>!r.departed).slice(0,3);i.length&&(t=`<section><h3>Who to ask now — ${y(a)}</h3><p class="meta">${i.map(r=>`${y(r.name)} (${Math.round(r.share*100)}%)`).join(", ")}</p></section>`)}}return`
    <button class="btn-back" data-obit-back="1">← All departed</button>
    <p class="eyebrow" style="margin-top:14px">Obituary</p>
    <p class="path">${y(s.author)}<span class="badge dead">departed</span></p>
    <p class="verdict">Gone <em>${ee(s.daysSilent)}</em>. ${s.commitCount} commits, ${H(s.firstCommit)} to ${H(s.lastCommit)}.</p>
    <section>
      <h3>Last words</h3>
      ${s.lastSubjects.map(a=>`<p class="quote">"${y(G(a,120))}"</p>`).join("")}
    </section>
    <section>
      <h3>Favourite haunts</h3>
      ${s.favoriteFiles.map(a=>`<div class="spirit btn" data-pick="${y(a)}"><span class="n">${y(a)}</span></div>`).join("")}
    </section>
    ${n}
    ${t}
    ${rn(ze(l.viewCommits,e))}`}function ct(){if(l.obituaryAuthor)return Nn(l.obituaryAuthor);const e=l.viewReport;return l.departedView==="lastwords"?cn(l.viewCommits,"lastwords"):ln(l.viewCommits,"obituaries",e.ghosts)}function ge(e){e.querySelectorAll("[data-pick]").forEach(t=>t.addEventListener("click",()=>V({kind:"file",path:t.dataset.pick}))),e.querySelectorAll("[data-raise]").forEach(t=>t.addEventListener("click",()=>B(t.dataset.raise))),e.querySelector("#org-form")?.addEventListener("submit",t=>{t.preventDefault();const a=e.querySelector("#org-owner").value.trim();a&&!l.orgLoading&&_n(a)}),e.querySelectorAll("[data-ghost]").forEach(t=>t.addEventListener("click",()=>{l.ghost=t.dataset.ghost,l.tab="departed",l.obituaryAuthor="",T()})),e.querySelectorAll("[data-obit]").forEach(t=>t.addEventListener("click",()=>{l.obituaryAuthor=t.dataset.obit,l.tab="departed",T()})),e.querySelectorAll("[data-obit-back]").forEach(t=>t.addEventListener("click",()=>{l.obituaryAuthor="",T()})),e.querySelectorAll("[data-dep-view]").forEach(t=>t.addEventListener("click",()=>{l.departedView=t.dataset.depView,l.obituaryAuthor="",T()})),e.querySelectorAll("[data-resurrect]").forEach(t=>t.addEventListener("click",()=>lt(t.dataset.resurrect))),e.querySelectorAll("[data-copy]").forEach(t=>t.addEventListener("click",async()=>{await navigator.clipboard?.writeText(t.dataset.copy);const a=t.textContent;t.textContent="Copied",setTimeout(()=>t.textContent=a,1200)})),e.querySelector("#dl-badge")?.addEventListener("click",()=>{const t=De(),a=Nt(t),o=document.createElement("a");o.href=URL.createObjectURL(new Blob([a],{type:"image/svg+xml"})),o.download="haunted-badge.svg",o.click()}),e.querySelector("#copy-markdown")?.addEventListener("click",async t=>{const a=t.currentTarget,o=De(),i=Wt("./haunted-badge.svg",o);await navigator.clipboard?.writeText(i);const r=a.textContent;a.textContent="Copied!",setTimeout(()=>{a.textContent=r},1500)}),e.querySelector("#export-haunted")?.addEventListener("click",()=>{const t=Pt(l.viewCommits),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/markdown"})),a.download="HAUNTED.md",a.click()}),e.querySelector("#dl-card")?.addEventListener("click",()=>Tn(Ln(l.repo,l.viewCommits))),e.querySelector("#export-haunted-html")?.addEventListener("click",()=>{const t=zt(l.viewCommits,l.repo),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/html"})),a.download="HAUNTED.html",a.click()});const s=e.querySelector("#cmp-select");s?.addEventListener("change",()=>{const t=s.value;t&&Oe(t)}),e.querySelector("#cmp-live")?.addEventListener("submit",t=>{t.preventDefault();const a=e.querySelector("#cmp-repoq").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/$/,"");/^[\w.-]+\/[\w.-]+$/.test(a)&&Oe(a)})}function lt(e){const s=Ht(l.viewCommits,e);if(!s)return;const n=e.replace(/[^\w.-]+/g,"-").replace(/^-+|-+$/g,"")||"module",t=[{id:"requirements",label:"requirements.md",dest:`.kiro/specs/revive-${n}/requirements.md`,body:s.requirements},{id:"design",label:"design.md",dest:`.kiro/specs/revive-${n}/design.md`,body:s.design},{id:"tasks",label:"tasks.md",dest:`.kiro/specs/revive-${n}/tasks.md`,body:s.tasks},{id:"steering",label:"steering",dest:`.kiro/steering/history-${n}.md`,body:s.steering}];let a=0;const o=document.createElement("div");o.className="veil";const i=()=>{o.innerHTML=`<div class="sheet" role="dialog" aria-label="Resurrection bundle">
      <header><h2>Resurrect <span style="color:var(--brass)">${y(e)}</span></h2><button class="x" aria-label="Close">×</button></header>
      <div class="tabs">${t.map((r,u)=>`<button data-i="${u}" aria-selected="${u===a}">${r.label}</button>`).join("")}</div>
      <pre>${y(t[a].body)}</pre>
      <footer><button class="btn1" data-act="copy">Copy</button><button class="btn2" data-act="dl">Download</button><button class="btn2" data-act="all">Copy all four</button>${/^[\w.-]+\/[\w.-]+$/.test(l.repo)?'<button class="btn2" data-act="issue">Open as GitHub issue</button>':""}<span>save as ${y(t[a].dest)}</span></footer></div>`,o.querySelector(".x").addEventListener("click",()=>o.remove()),o.querySelectorAll(".tabs button").forEach(r=>r.addEventListener("click",()=>{a=+r.dataset.i,i()})),o.querySelector('[data-act="copy"]').addEventListener("click",async r=>{await navigator.clipboard?.writeText(t[a].body),r.target.textContent="Copied"}),o.querySelector('[data-act="all"]').addEventListener("click",async r=>{await navigator.clipboard?.writeText(t.map(u=>`<!-- ${u.dest} -->
${u.body}`).join(`

`)),r.target.textContent="Copied"}),o.querySelector('[data-act="issue"]')?.addEventListener("click",()=>{window.open(Vt(l.repo,e,s),"_blank","noopener")}),o.querySelector('[data-act="dl"]').addEventListener("click",()=>{const r=document.createElement("a");r.href=URL.createObjectURL(new Blob([t[a].body],{type:"text/markdown"})),r.download=t[a].dest.split("/").pop(),r.click()})};o.addEventListener("click",r=>{r.target===o&&o.remove()}),document.addEventListener("keydown",function r(u){u.key==="Escape"&&(o.remove(),document.removeEventListener("keydown",r))}),i(),document.body.appendChild(o)}function Wn(){const e=document.getElementById("q"),s=document.getElementById("res");let n=[],t=0;const a=()=>{s.hidden=!n.length,s.innerHTML=n.map((i,r)=>`<li data-p="${y(i)}" aria-selected="${r===t}">${y(i)}</li>`).join(""),s.querySelectorAll("li").forEach(i=>i.addEventListener("mousedown",()=>{o(i.dataset.p)}))},o=i=>{e.value="",n=[],a(),V({kind:"file",path:i})};e.addEventListener("input",()=>{const i=e.value.trim().toLowerCase();n=i&&l.viewReport?l.viewReport.files.filter(r=>r.path.toLowerCase().includes(i)).sort((r,u)=>r.path.length-u.path.length).slice(0,8).map(r=>r.path):[],t=0,a()}),e.addEventListener("keydown",i=>{i.key==="ArrowDown"?(t=Math.min(n.length-1,t+1),a(),i.preventDefault()):i.key==="ArrowUp"?(t=Math.max(0,t-1),a(),i.preventDefault()):i.key==="Enter"&&n[t]?o(n[t]):i.key==="Escape"&&(n=[],a())}),e.addEventListener("blur",()=>setTimeout(()=>{n=[],a()},120))}le().catch(e=>{N.innerHTML=`<div class="loading">The crypt would not open. ${y(String(e))}</div>`});
