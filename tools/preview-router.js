// Page switching for the claude.ai preview, which is a single HTML file. PACKS is filled in by preview.mjs.
{
const main=document.getElementById("main"),homeHTML=main.innerHTML,homeTitle=document.title,urls={};let pages=null;
const name=p=>p==="/"?"":p.slice(1).replaceAll("/","-"),byName={};
const fill=()=>main.querySelectorAll("img[data-k]").forEach(i=>{if(urls[i.dataset.k]&&!i.src)i.src=urls[i.dataset.k]});
const loadPack=async n=>{try{const r=await fetch(`./f/photos-${n}.json`);for(const[k,b]of Object.entries(await r.json())){const a=Uint8Array.from(atob(b),c=>c.charCodeAt(0));urls[k]=URL.createObjectURL(new Blob([a],{type:"image/webp"}))}fill()}catch{}};
const show=(p,top=true)=>{
  const h=p==="/";if(!h&&!pages?.[p])return;
  main.innerHTML=h?homeHTML:pages[p].m;document.title=h?homeTitle:new DOMParser().parseFromString(pages[p].t,"text/html").body.textContent;
  main.querySelectorAll("script").forEach(s=>{const n=document.createElement("script");n.textContent=s.textContent;s.replaceWith(n)});
  document.querySelectorAll("#menu a").forEach(a=>{const x=a.getAttribute("href");p===x.replace(/(.)\/$/,"$1")||p.startsWith(x.replace(/\/$/,"")+"/")?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
  document.getElementById("menu").removeAttribute("data-open");document.getElementById("menu-btn").setAttribute("aria-expanded","false");
  fill();if(top)scrollTo({top:0,behavior:"instant"})};
const route=()=>{const h=location.hash.slice(1);if(h==="main")return;const p=h?byName[h]:"/";if(p)return show(p);
  // A bookmark on a page, such as a research project
  if(!document.getElementById(h)){const q=Object.keys(pages??{}).find(k=>pages[k].m.includes(`<h2 id="${h}"`));if(q){show(q);document.getElementById(h).scrollIntoView({behavior:"instant"})}}};
addEventListener("hashchange",route);
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="/"]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();ready.then(()=>{const p=a.getAttribute("href").replace(/(.)\/$/,"$1");if(location.hash.slice(1)===name(p)){show(p)}else{location.hash=name(p)}})});
const ready=fetch("./f/pages.json").then(r=>r.json()).then(j=>{pages=j;for(const p in j)byName[name(p)]=p;if(location.hash)route()});
ready.then(async()=>{for(let n=0;n<PACKS;n++)await loadPack(n)});
}
