// Словарь, разбор запроса и подбор. Ничего не знает про экран и хранилище.
const GENRES={sf:'Фантастика',th:'Триллер',ho:'Ужасы',dr:'Драма',co:'Комедия',ac:'Боевик',de:'Детектив',hi:'Исторический',ro:'Мелодрама',an:'Анимация',fa:'Фэнтези'};
const TAGS={loop:'петля времени',travel:'путешествие во времени',parallel:'параллельные миры',twist:'неожиданный финал',spain:'испанское кино',revenge:'месть и расплата',loss:'утрата',smart:'умный сюжет',mind:'игры разума',romance:'любовь',comedy:'юмор',war:'война',history:'прошлые эпохи',survival:'выживание',detective:'расследование',crime:'преступление',space:'космос',robot:'искусственный разум',future:'мир будущего',anime:'аниме',chamber:'всё в одном месте',family:'семья',friendship:'дружба',road:'дорога',music:'музыка',court:'суд',religion:'вера и зло',folk:'народная жуть',ghost:'призраки',monster:'чудовище',slow:'неспешный темп',cozy:'уют',true:'реальная история',politics:'политика',art:'красивая картинка',dream:'сны',memory:'память',identity:'двойники и личность',cult:'секта',school:'школа',sea:'море',island:'остров',winter:'зима',mystery:'большая тайна',absurd:'абсурд',korea:'корейское кино',vampire:'вампиры',house:'странный дом',game:'игра с правилами',spy:'шпионы',fantasy:'сказка',phone:'экраны и телефоны',children:'дети',powers:'сверхспособности',aliens:'пришельцы',food:'еда',talk:'сильные диалоги',group:'команда',anthology:'несколько историй',office:'офис',hero:'супергерои'};
// Вкус со слов владельца: время, утрата и второй шанс, повороты, месть, умный хоррор, история
const BASE={travel:2.6,loop:2.4,twist:2.4,revenge:2.4,spain:1.6,loss:1.5,smart:1.4,parallel:1.3,memory:1,mystery:1,war:.9,history:.9,survival:.9,chamber:.7,crime:.6,family:.4,friendship:.3,cozy:.3,cult:.4,religion:.5,slow:-1.3,space:-6,anime:-1,absurd:-.4};
const BASEG={ho:1,th:.8,hi:.8,dr:.4,sf:.5,ac:.5,co:.4,an:-1.2,ro:-.2};
const SOLO=new Set(['strange-darling','possessor','speak-no-evil','bring-her-back']); // слишком жёстко для вечера вдвоём
const NOTRAILER=new Set(['renglones','companion','barbarian','paradise','hail-mary','caddo-lake','cabin','whats-inside','weapons','orphanage','dark','severance']);
const spoily=f=>f.k.includes('twist')||NOTRAILER.has(f.i);

const RULES=[ // [что ищем в слове или фразе, что это значит]
[/петл[яюеиь]|временн\S* петл|застр\S* в (одном|дне)|тот же день|один и тот же день/,{k:['loop']}],
[/путешеств\S* (во|в|по|сквозь) врем|во времени|назад в прошл|в прошлое|из будущего|машин\S* времени|перемещ\S* во? врем|перенес\S* в(о)? врем|про время|время/,{k:['travel','loop']}],
[/паралл|мультивсел|друг\S+ (мир|реальност|вселенн)/,{k:['parallel']}],
[/неожидан|поворот|концовк|развязк|твист|финал|непредсказ/,{k:['twist']}],
[/испан/,{k:['spain']}],[/коре[йяе]/,{k:['korea']}],
[/мест[ьи]|отомст|мстит|мщен|возмезд|расплат|несправедлив/,{k:['revenge']}],
[/утрат|потер[яие]|горе|второй шанс|смерт\S* (ребен|жен|муж|сын|доч)/,{k:['loss']}],
[/ужас|хорр?ор|страш|жутк|пуга|ужастик/,{g:['ho']}],
[/умн|со смысл|смысл|глубок|интеллект/,{k:['smart','loss','mind'],soft:1}],
[/комеди|смеш|весел|посме|юмор|ржа/,{g:['co']}],
[/грустн|печальн|слез|поплак|плака|трогат|душевн/,{sad:1}],
[/драм/,{g:['dr']}],[/боевик|экше?н|драк|перестрел|погон/,{g:['ac']}],
[/детектив|расслед|сыщик|убийц|преступл/,{g:['de']}],
[/триллер|напряж|саспенс/,{g:['th']}],
[/историч|средневек|рыцар|викинг|самура|эпох/,{g:['hi']}],
[/войн|воен|солдат|фронт/,{k:['war']}],
[/фантаст|научн/,{g:['sf']}],[/мульт|аниме|анимац/,{g:['an']}],[/фэнтез|сказк|маги/,{g:['fa'],k:['fantasy']}],
[/любов|романт|мелодрам/,{g:['ro'],k:['romance']}],
[/космос|космич|планет|астронавт|марс/,{k:['space']}],[/инопланет|пришел/,{k:['aliens','monster']}],
[/робот|искусственн|андроид|\bии\b/,{k:['robot']}],
[/выжива|выжить/,{k:['survival']}],[/остров/,{k:['island']}],[/мор[еяю]|океан|корабл|яхт/,{k:['sea']}],
[/камерн|одно[мй] (мест|комнат|дом)|замкнут/,{k:['chamber']}],[/сект|культ/,{k:['cult']}],
[/призрак|дух[иа]|привиден/,{k:['ghost']}],[/вампир/,{k:['vampire']}],[/монстр|чудовищ/,{k:['monster']}],
[/\bсны?\b|\bсна|сновид/,{k:['dream']}],[/памят|амнези/,{k:['memory']}],[/двойник/,{k:['identity']}],
[/семь[яею]|отец|отц|мать|мам[аы]/,{k:['family']}],[/дружб|друзь/,{k:['friendship']}],[/музык|певец|певиц/,{k:['music']}],
[/школ|подрост/,{k:['school']}],[/\bсуд|присяжн|адвокат/,{k:['court']}],[/религ|\bвер[аыу]\b|дьявол|демон|экзорц|нечист|тёмн\S* сил|темн\S* сил/,{k:['religion','cult','ghost']}],
[/игр[аыу]\b|правил/,{k:['game']}],[/реальн\S* (событ|истор)|на основе|биограф/,{k:['true']}],[/способност|суперсил|сверхспос/,{k:['powers','children']}],
[/тайн|загад|мистик|мистич/,{k:['mystery','mind']}],[/красив/,{k:['art'],soft:1}],[/уютн|лёгк|легк|расслаб|добр/,{k:['cozy','comedy','friendship'],light:1}],
[/супергеро|марвел|marvel|\bdc\b/,{k:['hero']}],[/антолог|коротк\S* истор/,{k:['anthology']}]];
const RULES2=[[/time loop|same day|לולא\S* זמן|אותו יום/,{k:['loop']}],[/time travel|מסע בזמן/,{k:['travel','loop']}],[/twist|unexpected|surprise|מפתיע|טוויסט/,{k:['twist']}],[/spanish|ספרדי/,{k:['spain']}],[/korean|קוריאני/,{k:['korea']}],[/revenge|injustice|נקמה|עוול/,{k:['revenge']}],[/second chance|loss|grief|הזדמנות שנייה|אובדן/,{k:['loss']}],[/horror|scary|אימה|מפחיד/,{g:['ho']}],[/smart|clever|חכם|חכמה/,{k:['smart','loss','mind'],soft:1}],[/comedy|funny|קומדיה|מצחיק/,{g:['co']}],[/\bsad\b|עצוב/,{sad:1}],[/drama|דרמה/,{g:['dr']}],[/action|פעולה/,{g:['ac']}],[/detective|mystery|crime|בלשי|תעלומה|פשע/,{g:['de']}],[/thriller|מותחן|מתח/,{g:['th']}],[/histor|היסטורי/,{g:['hi']}],[/\bwar\b|מלחמה/,{k:['war']}],[/sci-?fi|science fiction|מדע בדיוני/,{g:['sf']}],[/animat|anime|אנימציה|אנימה/,{g:['an']}],[/fantasy|פנטזיה/,{g:['fa']}],[/romance|romantic|love|רומנטי|אהבה/,{g:['ro'],k:['romance']}],[/\bspace\b|חלל/,{k:['space']}],[/robot|רובוט/,{k:['robot']}],[/surviv|הישרדות/,{k:['survival']}],[/family|משפחה/,{k:['family']}],[/friend|חברים|חברות/,{k:['friendship']}],[/ghost|רוחות/,{k:['ghost']}],[/vampire|ערפד/,{k:['vampire']}],[/true story|סיפור אמיתי/,{k:['true']}],[/cosy|cozy|light|קליל/,{k:['cozy','comedy'],light:1}]];
const PEOPLE={'нолан':'Nolan','вильн':'Villeneuve','вильнев':'Villeneuve','паул':'Oriol Paulo','байон':'Bayona','флэнаг':'Flanagan','фланаг':'Flanagan','пак чхан':'Park Chan','ричи':'Ritchie','эггерс':'Eggers','ридли':'Ridley Scott','винтерберг':'Vinterberg','синкай':'Shinkai','финчер':'Fincher','гарленд':'Garland','креггер':'Cregger','макдон':'McDonagh','скорсез':'Scorsese','содерберг':'Soderbergh','иствуд':'Eastwood','дель торо':'del Toro','джонсон':'Rian Johnson'};
const STOP=new Set('и в во на с со по про о об за из к ко у от для не ни без как что чтобы это этот эта эти то та те там тут где когда который которая которые которое был была было были есть мне меня я ты мы нас бы же ли или а но да нет хочу хочется хотел хотелось посмотреть смотреть фильм фильмы фильма кино сериал сериалы какой какой-то какая какие какое нибудь что-то что-нибудь очень самый люблю нравится нравятся дай покажи найди посоветуй такой такое такая чего чем его ее её он она они их вечер сегодня хороший хорошее хорошие хорошую хорошая'.split(' '));
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/[\u0300-\u0305\u0307-\u036f]/g,'').normalize('NFC').replace(/[^a-zа-я0-9йא-ת]+/g,' ').trim();
const cut=w=>w.length<4?w:w.replace(/(?:ами|ями|ого|его|ому|ему|ыми|ими|ах|ях|ей|ой|ый|ий|ая|яя|ое|ее|ую|юю|ом|ем|ам|ям|ов|ев|ых|их|ы|и|у|ю|а|я|е|о|ь|й)$/,'');
const stem=w=>{const c=cut(w);return c.length>6?c.slice(0,6):c};
const sk=t=>t.split(' ').map(cut).join(' ');

function findTitle(q,all){ // точное или почти точное название
  const n=norm(q); if(n.length<2) return [];
  const out=[]; for(const f of all){ let s=0; for(const t of f._t){ if(t===n) s=100; else if(n.length>2&&t.startsWith(n)) s=Math.max(s,70-Math.min(30,t.length-n.length)); else if(n.length>3&&(' '+t).includes(' '+n)) s=Math.max(s,45-Math.min(30,t.length-n.length)); } if(s) out.push([s,f]); }
  return out.sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
}
const TW=new Set(norm(Object.values(TAGS).concat(Object.values(GENRES)).join(' ')).split(' ').map(stem));
function recall(p,all){ if(!p||p.words.length<3) return null; let best=null,bs=0,b2=0; for(const f of all){ let h=0; for(const w of p.words) if(f._w.has(w)) h++; if(h>bs){b2=bs;bs=h;best=f} else if(h>b2) b2=h; } return bs>=3&&bs/p.words.length>=.5&&bs>b2?best:null; }
function parse(q,all){
  const raw=' '+q.toLowerCase().replace(/ё/g,'е')+' '; const r={q,k:[],g:[],nk:[],ng:[],sad:0,light:0,soft:[],y:null,y2:null,r:null,len:null,type:null,duo:false,like:null,people:[],hits:0,words:[]};
  let m=raw.match(/(?:похож\S*(?: на)?|вроде|типа|в стиле|как(?: в)?(?: фильме?)?|наподобие)\s+[«"]?([^»",.!?]+)/);
  if(m){ const w=m[1].trim().split(/\s+/); for(let n=Math.min(w.length,7);n>0&&!r.like;n--){ const t=norm(w.slice(0,n).join(' ')); if(t.length<3) continue; r.like=all.find(f=>f._t.includes(t))||all.find(f=>f._s.includes(sk(t)))||(n>1&&t.length>6&&findTitle(t,all)[0])||null; } }
  let s=raw; if(r.like) s=s.replace(m[1],' ');
  for(const [re,v] of RULES){ const g=new RegExp(re.source.replace(/\\b/g,'(?<![а-яa-z])').replace(/\(\?<!\[а-яa-z\]\)([|)]|$)/g,'(?![а-яa-z])$1'),'g'); let x,pos=false,neg=false;
    while((x=g.exec(s))){ if(!x[0]){g.lastIndex++;continue} /(?:^|\s)(?:не|без|кроме|ни|только не)\s+(?:\S+\s+)?\S*$/.test(s.slice(Math.max(0,x.index-24),x.index))?neg=true:pos=true; }
    if(pos){ r.hits++; if(v.soft) r.soft.push(...v.k); else { if(v.k) r.k.push(v.k); if(v.g) r.g.push(...v.g); } if(v.sad) r.sad=1; if(v.light) r.light=1; }
    else if(neg){ r.hits++; if(v.k&&!v.soft) r.nk.push(...v.k); if(v.g) r.ng.push(...v.g); if(v.sad) r.sad=-1; } }
  if(LANG!=='ru'){ for(const [re,v] of RULES2) if(re.test(s)){ r.hits++; if(v.soft) r.soft.push(...v.k); else { if(v.k) r.k.push(v.k); if(v.g) r.g.push(...v.g); } if(v.sad) r.sad=1; if(v.light) r.light=1; } if(/short|under 1\.5|קצר/.test(s)){ r.len=95; r.hits++; } if(/\bseries\b|סדרה/.test(s)) r.type='s'; }
  for(const [re,c] of CWORD){ const h=s.match(re); if(h&&!/(?:не|кроме|без)\s+$/.test(s.slice(0,h.index))){ r.cn=c; r.hits++; break; } }
  for(const a in PEOPLE) if(s.includes(a)){ r.people.push(PEOPLE[a]); r.hits++; }
  if(/сериал/.test(s)&&!/фильм\S* (и|или) сериал/.test(s)) r.type='s'; else if(/(^|\s)фильм/.test(s)&&!/сериал/.test(s)) r.type='f';
  if(/вдвоем|с девушк|вместе с/.test(s)) r.duo=true;
  if((m=s.match(/(?:с|после|от|новее)\s+(19\d\d|20\d\d)/))){ r.y=+m[1]; r.hits++; }
  if((m=s.match(/(?:до|старше|раньше)\s+(19\d\d|20\d\d)/))){ r.y2=+m[1]; r.y=r.y||1900; r.hits++; }
  if(!r.y&&(m=s.match(/(?<!\d)(19\d\d|20[0-3]\d)(?!\d)/))){ r.y=r.y2=+m[1]; r.hits++; }
  if((m=s.match(/(?<!\d)(\d0)\s*-?\s*(?:х|е|ых|годов)/))){ const d=+m[1]; r.y=(d<30?2000:1900)+d; r.y2=r.y+9; r.hits++; }
  if(/девяност/.test(s)){ r.y=1990; r.y2=1999; r.hits++; } if(/нулев/.test(s)){ r.y=2000; r.y2=2009; r.hits++; }
  if(/старые|старое|старый|классик/.test(s)&&!r.y){ r.y=1900; r.y2=2009; r.hits++; }
  if(/новинк|новые|новое|новый|свеж|последн\S* год/.test(s)&&!r.y){ r.y=2023; r.hits++; }
  if((m=s.match(/рейтинг\S*\s*(?:выше|от|не ниже|больше)?\s*(\d(?:[.,]\d)?)/))||(m=s.match(/(?:выше|от)\s+(\d(?:[.,]\d)?)\s*(?:балл|зв)/))){ r.r=+m[1].replace(',','.'); r.hits++; }
  if(/до двух час|до 2 час|не дольше двух|не длиннее двух|меньше двух час/.test(s)){ r.len=120; r.hits++; } else if(/пол[уо]?тор|до 1[.,]5/.test(s)){ r.len=95; r.hits++; } else if(/коротк|недолг|недлин|быстр/.test(s)){ r.len=100; r.hits++; }
  r.words=[...new Set(norm(q).split(' ').filter(w=>w.length>2&&!STOP.has(w)).map(stem))].filter(w=>!TW.has(w)); r.recall=/(?:фильм|сериал|кино|истори\S*)[, ]+(?:где|там|в котор|про то)|как называ|не помню|забыл|вспомн|был фильм/.test(raw);
  return r;
}
const isAvg=f=>f.a!=null;
const avgOf=f=>typeof RX!=='undefined'?RX.avg(f):f.a;
// страна: в подборке по-русски, из TMDB кодом
const CC={US:'США',GB:'Великобритания',RU:'Россия',SU:'СССР',CN:'Китай',HK:'Гонконг',TW:'Тайвань',JP:'Япония',KR:'Южная Корея',FR:'Франция',ES:'Испания',DE:'Германия',IT:'Италия',IN:'Индия',IL:'Израиль',UA:'Украина',CA:'Канада',AU:'Австралия',SE:'Швеция',DK:'Дания',NO:'Норвегия',FI:'Финляндия',PL:'Польша',CZ:'Чехия',TR:'Турция',AR:'Аргентина',MX:'Мексика',BR:'Бразилия',BE:'Бельгия',IE:'Ирландия',NL:'Нидерланды',LV:'Латвия',AE:'ОАЭ',CO:'Колумбия',NZ:'Новая Зеландия',AT:'Австрия',CH:'Швейцария',IR:'Иран',TH:'Таиланд'},CB=Object.fromEntries(Object.entries(CC).map(([a,b])=>[b,a]));
const codesOf=f=>f.c&&f.c.length?f.c.map(x=>CB[x]||x):typeof TM!=='undefined'?TM.codes(f):[];
const landName=c=>{ if(LANG==='ru'&&CC[c]) return CC[c]; if(!/^[A-Z]{2}$/.test(c)) return LANG==='ru'?c:''; if(LANG==='en'&&c==='US') return 'USA'; if(c==='SU') return LANG==='he'?'ברית המועצות':'USSR'; try{ const n=new Intl.DisplayNames([LANG],{type:'region'}).of(c); return n===c?'':n; }catch{ return ''; } };
const lands=f=>codesOf(f).slice(0,2).map(landName).filter(Boolean);
const CWORD=[[/русск|российск|\brussian|רוסי/,'RU'],[/советск|ссср|\bsoviet|סובייטי/,'SU'],[/американск|голливуд|\bamerican|אמריקאי/,'US'],[/китайск|\bchinese|סיני/,'CN'],[/японск|\bjapanese|יפני/,'JP'],[/корейск|\bkorean|קוריאני/,'KR'],[/французск|\bfrench|צרפתי/,'FR'],[/британск|английск|\bbritish|בריטי/,'GB'],[/немецк|\bgerman|גרמני/,'DE'],[/итальянск|\bitalian|איטלקי/,'IT'],[/индийск|\bindian|הודי/,'IN'],[/израильск|\bisraeli|ישראלי/,'IL'],[/турецк|\bturkish|טורקי/,'TR'],[/датск|\bdanish/,'DK'],[/шведск|\bswedish|שוודי/,'SE'],[/украинск|\bukrainian|אוקראיני/,'UA']];
function passes(f,flt){
  if(flt.cn&&!codesOf(f).includes(flt.cn)) return false;
  if(flt.r&&!(avgOf(f)>=flt.r)) return false;
  if(flt.y&&f.y<flt.y&&!(f.t==='s'&&f.ey===null&&false)) return false; if(flt.y2&&f.y>flt.y2) return false;
  if(flt.len&&!(f.m&&f.m<=flt.len)) return false; if(flt.type&&f.t!==flt.type) return false;
  if(flt.g.length&&!flt.g.some(g=>f.g.includes(g))) return false; return true;
}
function effective(flt,p){ const e={...flt,g:[...flt.g]}; if(!p) return e; if(p.r!=null) e.r=p.r; if(p.y!=null){ e.y=p.y; e.y2=p.y2||0; } if(p.len!=null) e.len=p.len; if(p.type) e.type=p.type; if(p.duo) e.duo=true; if(p.cn){ e.cn=p.cn; if(p.cn==='SU'&&p.y==null) e.y=0; } return e; }
function learned(marks,byId){ // понравилось, сохранил, не интересует: сдвигает вкус по темам
  const L={}; let n=0; for(const id in marks){ const m=marks[id],f=byId.get(id); if(!f) continue; const d=m.v==='no'?-.45:m.s?(m.s-3)*.35+(m.liked===true?.2:0):m.liked===true?.5:m.hard===true?.3:m.liked===false?-.4:m.v==='want'?.2:0; if(!d) continue; n++; for(const k of [...f.k,...f.g.map(g=>'g:'+g)]) L[k]=(L[k]||0)+d; }
  for(const k in L) L[k]=Math.max(-2.5,Math.min(2.5,L[k]/Math.sqrt(1+n/12))); return L;
}
function taste(f,L){ let s=0; const ks=f.k.map(k=>(BASE[k]||0)+(L[k]||0)).sort((a,b)=>b-a); ks.forEach((v,i)=>s+=v>0?v*[1,.8,.5,.3,.2,.1,.1,.1][i]:v); let g=-9; for(const x of f.g) g=Math.max(g,(BASEG[x]||0)+(L['g:'+x]||0)); return s+(g>-9?g:0)+(f.g.includes('an')?-1:0); }
function quality(f){ return Math.max(-5,((avgOf(f)??6.8)-7)*1.8)+Math.max(-1,Math.min(1.2,(f.y-2018)*.15))-(f.iv>900000?1.2:f.iv>400000?.6:0)+(f.iv&&f.iv<60000?.5:0); }
function match(f,p){ // насколько подходит к словам; 0 — мимо
  if(!p) return {s:1,why:[]}; const why=[]; let s=0,need=0,got=0;
  if(p.ng.some(g=>f.g.includes(g))||p.nk.some(k=>f.k.includes(k))) return {s:0,why};
  if(p.sad<0&&f.s[2]>6) return {s:0,why}; if(p.ng.includes('ho')&&f.s[0]>5) return {s:0,why};
  if(p.people.length){ need+=2; if(p.people.some(n=>f.p.some(x=>x.includes(n)))){ got+=2; s+=6; why.push(f.p[0]); } }
  for(const alt of p.k){ need++; const h=alt.filter(k=>f.k.includes(k)); if(h.length){ got++; s+=3.2+(h[0]===alt[0]?.6:0); why.push(TAGS[h[0]]); } }
  const gs=[...new Set(p.g)]; if(gs.length){ need++; const h=gs.filter(g=>f.g.includes(g)); if(h.length){ got+=h.length/gs.length; s+=2.4*h.length+(f.g[0]===h[0]?1.4:0); why.push(...h.map(g=>GENRES[g].toLowerCase())); } if(gs.includes('ho')) s+=f.s?f.s[0]*.12:0; if(gs.includes('co')) s+=f.s?f.s[1]*.2:0; }
  if(p.sad>0){ need++; if(f.s[2]>=6){ got++; s+=f.s[2]*.35; why.push('грустный'); } }
  if(p.light){ need++; if(f.s[2]<=5&&f.s[0]<=2&&f.s[1]>=5){ got++; s+=2.5; why.push('лёгкий'); } }
  const soft=[...new Set(p.soft)].filter(k=>f.k.includes(k)); if(p.soft.length){ if(soft.length) s+=1.2*soft.length; }
  let hit=0; if(p.words.length) for(const w of p.words) if(f._w.has(w)) hit++; const plot=p.words.length>=3&&hit>=3&&hit/p.words.length>=.45; s+=hit*(plot?2.2:.5); if(plot) why.unshift('похоже на то, что ты описал');
  if(need&&got<need*.5&&!plot) return {s:0,why}; if(!need&&!plot&&!p.y&&p.r==null&&!p.len&&!p.type&&!p.cn&&!p.duo&&!p.soft.length) return {s:hit>=2||hit&&hit/p.words.length>=.5?s+1:0,why:['слова из запроса есть в описании'],full:true}; return {s:s+got/Math.max(1,need)*3+(need||plot?0:1),why:[...new Set(why)],full:got>=need-.01||plot,plot};
}
let IDF={}; function prepare(all){ const df={}; for(const f of all){ f._t=[...new Set([f.r,f.e,f.o].map(norm))]; f._w=new Set(norm([f.r,f.e,f.l,f.d,...f.k.map(k=>TAGS[k])].join(' ')).split(' ').filter(w=>w.length>2).map(stem)); f._s=f._t.map(sk); for(const k of f.k) df[k]=(df[k]||0)+1; } for(const k in df) IDF[k]=Math.log(1+all.length/df[k]); }
function similar(a,b){ const sh=a.k.filter(k=>b.k.includes(k)); let s=sh.reduce((x,k)=>x+(IDF[k]||1),0); const g=a.g.filter(x=>b.g.includes(x)); s+=g.length*1.1+(a.g[0]===b.g[0]?.8:0); if(a.s&&b.s) s-=a.s.reduce((x,v,i)=>x+Math.abs(v-b.s[i]),0)*.12; if(a.p&&b.p&&a.p.some(x=>b.p.includes(x))){ s+=5; } return {s,sh:sh.sort((x,y)=>(IDF[y]||0)-(IDF[x]||0)),g,same:!!(a.p&&b.p&&a.p.some(x=>b.p.includes(x)))}; }
