// Постеры и поиск по базе TMDB. Работает только в отдельном приложении: страница внутри Claude чужие картинки не загружает.
const APP=!window.claude;
const TM=(()=>{
  const K='kino.tmdb',P='kino.posters'+(LANG==='ru'?'':'.'+LANG),TL={ru:'ru-RU',he:'he-IL',en:'en-US'}[LANG],API='https://api.themoviedb.org/3',IMG='https://image.tmdb.org/t/p/';
  const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}; const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
  let key=load(K)||'',map=load(P)||{};
  for(const i in map) if(!map[i].id&&!(map[i].at>Date.now()-864e5)) delete map[i];
  let busy=0,bad=false; const line=[],asked=new Set(); let st=null;
  const G={28:'ac',12:'ac',16:'an',35:'co',80:'de',18:'dr',10751:'co',14:'fa',36:'hi',27:'ho',9648:'de',10749:'ro',878:'sf',53:'th',10752:'hi',37:'ac',10759:'ac',10765:'sf',10768:'hi'};
  async function get(path,q={}){ const u=new URL(API+path); const long=key.length>60; if(!long) u.searchParams.set('api_key',key); for(const k in q) if(q[k]!=null&&q[k]!=='') u.searchParams.set(k,q[k]);
    const r=await fetch(u,long?{headers:{Authorization:'Bearer '+key}}:{}); if(r.status===401){ bad=true; throw {code:'key'}; } if(!r.ok) throw {code:r.status}; return r.json(); }
  const nm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zа-я0-9]+/g,' ').trim();
  const yr=r=>+String(r.release_date||r.first_air_date||'').slice(0,4)||0;
  const okp=p=>typeof p==='string'&&/^\/[\w-]+\.(jpg|png|webp|svg)$/.test(p)?p:'';
  const pack=b=>({at:Date.now(),p:okp(b.poster_path),id:b.id,v:b.vote_count>20?Math.round(b.vote_average*10)/10:null,...(LANG==='ru'?{}:{t:String(b.title||b.name||'').slice(0,120),d:String(b.overview||'').slice(0,700)})});
  // ищу фильм в базе: у одинаковых названий беру тот, который оценило больше людей
  async function find(f){ const own=/^tm-([sf])(\d+)$/.exec(f.i); if(own) return pack(await get(`/${own[1]==='s'?'tv':'movie'}/${own[2]}`,{language:TL}));
    const T=[f.e,f.o,f.r].map(nm).filter(Boolean),Q=[...new Set([f.e,f.o,f.r.replace(/\s*\(\d{4}\)$/,'')])].filter(Boolean),kinds=f.t==='s'?['tv']:f.ghost?['movie','tv']:['movie'];
    for(const k of kinds) for(const q of Q){ const j=await get('/search/'+k,{query:q,language:TL,include_adult:false}); const a=(j.results||[]).filter(r=>!f.y||Math.abs(yr(r)-f.y)<=1);
      const top=a.filter(r=>[r.title,r.name,r.original_title,r.original_name].some(x=>T.includes(nm(x)))).sort((x,y)=>(y.vote_count||0)-(x.vote_count||0)); const b=top[0]||a.find(r=>okp(r.poster_path))||a[0]; if(b) return pack(b); } return {at:Date.now(),p:'',id:0}; }
  function next(){ while(busy<4&&line.length&&key&&!bad){ const f=line.shift(); busy++; find(f).then(x=>{ map[f.i]=x; clearTimeout(st); st=setTimeout(()=>put(P,map),400); paint(f); }).catch(()=>{ asked.delete(f.i); miss(f); }).finally(()=>{busy--;next()}); } }
  // картинки фильма, которым нужен запасной постер, ловит app.js
  const miss=f=>document.dispatchEvent(new CustomEvent('noposter',{detail:f}));
  const src=(x,w)=>x.u||(x.p?IMG+w+x.p:'');
  // другие постеры того же фильма: сначала на языке приложения и английские
  async function alts(f){ const x=await ref(f); if(!x.id) return []; const j=await get(`/${f.t==='s'?'tv':'movie'}/${x.id}/images`,{include_image_language:[...new Set([LANG,'en'])].join(',')+',null'}); return (j.posters||[]).map(q=>okp(q.file_path)).filter(p=>p&&p!==x.p).slice(0,2); }
  function setPoster(f,o){ const x=map[f.i]=map[f.i]||{at:Date.now(),id:0,p:''}; delete x.u; Object.assign(x,o); clearTimeout(st); st=setTimeout(()=>put(P,map),400); paint(f); }
  function url(f,w='w500'){ const x=map[f.i]; if(!APP||!key) return ''; if(x) return src(x,w); if(!asked.has(f.i)){ asked.add(f.i); line.push(f); queueMicrotask(next); } return ''; }
  const title=f=>LANG==='ru'?f.r:(map[f.i]&&map[f.i].t)||(f.db?f.r:f.e)||f.r;
  const text=(f,short)=>{ if(LANG==='ru'||f.db){ const l=f.l||'',d=f.d||''; if(short) return l; return !d||d===l?l:d.startsWith(l)?d:l+' '+d; } const d=(map[f.i]&&map[f.i].d)||''; return short&&d.length>190?(d.match(/^.{40,190}?[.!?](?=\s|$)/)||[d.slice(0,180)+'…'])[0]:d; };
  function paint(f){ const x=map[f.i]; if(!x) return; if(LANG!=='ru'){ const q=CSS.escape(f.i); document.querySelectorAll(`[data-ft="${q}"]`).forEach(e=>e.textContent=title(f)); document.querySelectorAll(`[data-fd="${q}"]`).forEach(e=>e.textContent=text(f,'s' in e.dataset)); } if(!x.p&&!x.u) return miss(f); document.querySelectorAll(`img[data-p="${CSS.escape(f.i)}"]`).forEach(im=>{ const n=new Image(); n.referrerPolicy='no-referrer'; n.onload=()=>{ im.src=n.src; im.classList.remove('nop'); im.classList.add('real'); }; n.onerror=()=>miss(f); n.src=src(x,im.dataset.w||'w500'); }); }
  function film(r,type){ const s=(r.media_type||type)==='tv'; const y=yr(r); if(!y||!(r.title||r.name)) return null; const d=String(r.overview||'').slice(0,1200); const i='tm-'+(s?'s':'f')+r.id; const p=okp(r.poster_path); if(!map[i]) map[i]={p,id:r.id};
    const g=[...new Set((r.genre_ids||(r.genres||[]).map(x=>x.id)).map(x=>G[x]).filter(Boolean))].slice(0,4); if((r.genre_ids||(r.genres||[]).map(x=>x.id)).includes(16)&&!g.includes('an')) g[3]='an'; const l=(d.match(/^.{20,170}?[.!?](?=\s|$)/)||[d.slice(0,150)+(d.length>150?'…':'')])[0];
    return {i,r:String(r.title||r.name).slice(0,120),e:String(r.original_title||r.original_name||r.title||r.name).slice(0,120),o:String(r.original_title||r.original_name||'').slice(0,120),y,ey:null,t:s?'s':'f',p:[],m:r.runtime||null,c:[],g:g.length?g:['dr'],k:[],s:null,l,d,w:'',im:null,rt:null,mc:null,lb:null,tm:r.vote_count>20?Math.round(r.vote_average*10)/10:null,rd:new Date().toLocaleDateString('sv'),a:null,cv:themeFor(g.length?g:['dr'],i),live:true,db:1}; }
  const list=(j,t)=>(j.results||[]).filter(r=>r.media_type!=='person').map(r=>film(r,t)).filter(Boolean);
  const ref=async f=>{ let x=map[f.i]; if(!x){ x=map[f.i]=await find(f); clearTimeout(st); st=setTimeout(()=>put(P,map),400); } return x; };
  // свежая ли оценка зрителей; старую (больше недели) перечитываю
  const WEEK=6048e5,isFresh=f=>{ const x=map[f.i]; return !!x&&(!x.id||x.at>Date.now()-WEEK); };
  async function fresh(f){ const x=await ref(f); if(!x.id||x.at>Date.now()-WEEK) return x.id; const j=await get(`/${f.t==='s'?'tv':'movie'}/${x.id}`,{language:TL}); x.v=j.vote_count>20?Math.round(j.vote_average*10)/10:null; x.at=Date.now(); if(okp(j.poster_path)){ x.p=okp(j.poster_path); delete x.u; } clearTimeout(st); st=setTimeout(()=>put(P,map),400); return x.id; }
  // люди: режиссёр, автор книги и главные актёры
  const PC=new Map(),BOOK=/^(novel|novella|book|short story|author|original story|graphic novel|comic book|theatre play)$/i;
  const one=(x,k)=>({k,id:String(x.id),n:String(x.name||'').slice(0,60),p:okp(x.profile_path)}); const uniq=a=>[...new Map(a.map(x=>[x.id,x])).values()];
  async function people(f){ if(PC.has(f.i)) return [...PC.get(f.i)]; const id=(await ref(f)).id; if(!id) return []; const tv=f.t==='s',b=`/${tv?'tv':'movie'}/${id}`; const [c,d]=await Promise.all([get(b+'/credits',{language:TL}),tv?get(b,{language:TL}):null]); const cr=c.crew||[];
    const a=[...uniq((tv?(d.created_by||[]):cr.filter(x=>x.job==='Director')).map(x=>one(x,tv?'c':'d'))).slice(0,2),...uniq(cr.filter(x=>BOOK.test(x.job||'')).map(x=>one(x,'w'))).slice(0,2),...uniq((c.cast||[]).slice().sort((x,y)=>(x.order??99)-(y.order??99)).slice(0,10).map(x=>one(x,'a')))]; PC.set(f.i,a); return [...a]; }
  async function person(id,k){ if(id.startsWith('n:')){ const j=await get('/search/person',{query:id.slice(2),language:TL}); const x=(j.results||[])[0]; if(!x) return null; id=String(x.id); } if(!/^\d+$/.test(id)) return null; const [i,c]=await Promise.all([get('/person/'+id,{language:TL}),get(`/person/${id}/combined_credits`,{language:TL})]);
    const talk=x=>(x.genre_ids||[]).some(g=>[10767,10763,10764,99].includes(g)); const src=k==='a'?(c.cast||[]).filter(x=>!/^(self|himself|herself)\b/i.test(x.character||'')):(c.crew||[]).filter(x=>k==='w'?BOOK.test(x.job||''):x.job==='Director'||x.job==='Creator'||x.job==='Series Creator');
    const seen=new Set(); const films=src.filter(x=>(x.vote_count||0)>=(k==='a'?60:15)&&!talk(x)).sort((a,b)=>(b.vote_count||0)-(a.vote_count||0)).filter(x=>{ const q=x.media_type+x.id; return seen.has(q)?false:seen.add(q); }).slice(0,60).map(x=>film(x)).filter(Boolean); return {n:String(i.name||''),p:okp(i.profile_path),films}; }
  return { ref,alts,setPoster,known:f=>!!map[f.i],poster:f=>{ const x=map[f.i]; return x&&(x.u?{p:x.p,u:x.u}:{p:x.p}); },isFresh,fresh,sameId:(f,x)=>{ const m=map[f.i]; return !!(m&&m.id&&!f.db&&x.i==='tm-'+f.t+m.id); },people,person,img:(p,w)=>IMG+w+p,title,text,vote:f=>(map[f.i]&&map[f.i].v)??null,id:async f=>(await ref(f)).id,async imdb(f){ const id=(await ref(f)).id; const j=await get(`/${f.t==='s'?'tv':'movie'}/${id}/external_ids`); return /^tt\d+$/.test(j.imdb_id||'')?j.imdb_id:''; },like:async f=>{ let x=map[f.i]; if(!x) x=map[f.i]=await find(f); return x.id?list(await get(`/${f.t==='s'?'tv':'movie'}/${x.id}/recommendations`,{language:TL}),f.t==='s'?'tv':'movie'):[]; },get on(){return APP&&!!key&&!bad}, get key(){return key}, get bad(){return bad}, url, paint,
    setKey(v){ key=String(v||'').trim(); bad=false; asked.clear(); put(K,key); },
    async test(){ await get('/configuration'); return true; },
    search:q=>get('/search/multi',{query:q,language:TL,include_adult:false}).then(j=>list(j)),
    popular:n=>get('/discover/movie',{language:TL,sort_by:'vote_count.desc',page:n}).then(j=>list(j,'movie')),
    async wide(o){ const f=o.flt,g=Object.keys(G).filter(k=>f.g.includes(G[k])&&k<10759); const s=o.sim&&map[o.sim.i]; if(s&&s.id) return list(await get(`/${o.sim.t==='s'?'tv':'movie'}/${s.id}/recommendations`,{language:TL}),o.sim.t==='s'?'tv':'movie'); const tv=f.type==='s'; return list(await get(tv?'/discover/tv':'/discover/movie',{language:TL,sort_by:'vote_average.desc','vote_count.gte':400,'vote_average.gte':f.r||null,[tv?'first_air_date.gte':'primary_release_date.gte']:f.y>1900?f.y+'-01-01':null,[tv?'first_air_date.lte':'primary_release_date.lte']:f.y2?f.y2+'-12-31':null,'with_runtime.lte':f.len||null,with_genres:g.join('|'),page:1+Math.floor(Math.random()*3)}),tv?'tv':'movie'); },
    async trailer(f){ const x=map[f.i]; if(!x||!x.id) return ''; const j=await get(`/${f.t==='s'?'tv':'movie'}/${x.id}/videos`,{language:TL,include_video_language:'ru,en'}); const v=(j.results||[]).filter(v=>v.site==='YouTube'&&v.type==='Trailer'&&/^[\w-]{11}$/.test(v.key)); const b=v.find(v=>v.official)||v[0]; return b?'https://www.youtube.com/watch?v='+b.key:''; } };
})();
