// Хранилище отметок. Всё общение с базой страницы собрано здесь, чтобы потом легко сменить её на другую.
// Документ marks/<id>: {title, en, year, v:'seen'|'want'|'no'|null, liked:true|false|null, forN:bool, n:'seen'|null, s:1..5|null (моя оценка), t:ms}
const Store=(()=>{
  const LS='kino.marks',LF='kino.found'; let marks={},found={},db=null,ready=false,mode='wait'; const subs=[],pend=new Map();
  const load=(k)=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}; const save=()=>{try{localStorage.setItem(LS,JSON.stringify(marks));localStorage.setItem(LF,JSON.stringify(found))}catch{}};
  marks=load(LS); found=load(LF); const tell=()=>{save();subs.forEach(f=>f())};
  const chain={}; const write=(path,data)=>{ if(!db||!ready){ pend.set(path,data); return; } chain[path]=(chain[path]||Promise.resolve()).then(()=>data?db.doc(path).set(data):db.doc(path).delete()).catch(e=>{ mode='error'; tell(); console.warn('save',path,e&&e.code); }); };
  async function start(){ let d=null; try{ d=await (window.claude&&claude.use?claude.use('db'):null) }catch{} if(!d){ mode='local'; tell(); return; } db=d;
    let first=true; const apply=snap=>{ if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length) return; const m={}; snap.docs.forEach(x=>m[x.id]={...x.data()}); for(const [p,v] of pend) if(p.startsWith('marks/')){ const id=p.slice(6); if(v) m[id]=v; else delete m[id]; } marks=m; if(!(snap.metadata&&snap.metadata.fromCache)&&first){ first=false; ready=true; const q=[...pend]; pend.clear(); q.forEach(([p,v])=>write(p,v)); } mode='db'; api.stale=!ready; tell(); };
    try{ db.collection('marks').onSnapshot(apply,()=>{ mode='local'; tell(); }); db.collection('found').onSnapshot(s=>{ if(s.metadata&&s.metadata.fromCache&&!s.docs.length) return; const m={}; s.docs.forEach(x=>m[x.id]={...x.data()}); found={...found,...m}; tell(); },()=>{}); }catch{ mode='local'; tell(); } }
  // stale: пришёл только старый запас, свежие отметки ещё в пути, поэтому пока ничего не спрашиваю
  const api={ stale:false, start, on:f=>subs.push(f), get marks(){return marks}, get found(){return found}, get mode(){return mode},
    get:id=>marks[id]||null,
    set(id,m){ if(m) marks[id]=m; else delete marks[id]; write('marks/'+id,m?{...m}:null); tell(); },
    addFound(f){ const c={...f}; for(const k of Object.keys(c)) if(k[0]==='_') delete c[k]; found[f.i]=c; write('found/'+f.i,c); save(); } };
  return api;
})();
