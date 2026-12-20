const $ = s => document.querySelector(s)
const page = Number(document.body.dataset.page)
const get = key => {try {return localStorage.getItem(key)} catch {}}
const save = (key,value) => {try {localStorage.setItem(key,value)} catch {}}
let so = get('lang') === 'so'
const t = (en,somali) => so ? somali : en
const paths = ['index','about','labs','resources','contact']
const link = (i,label,cls='') => `<a class="${cls}" href="${paths[i]}.html">${label}</a>`
const brand = link(0,'<img src="mark.svg" alt=""><span>Itus Itaabsi <small>Virtual Lab</small></span>','brand')
const arrow = '<span aria-hidden="true">↗</span>'
const graph = '<svg viewBox="0 0 24 24"><path d="M3 3v18h18M6 15l5-6 4 3 6-8"/></svg>'
const flask = '<svg viewBox="0 0 24 24"><path d="M8 3h8m-6 0v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8"/></svg>'
const sun = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>'
const moon = '<svg viewBox="0 0 24 24"><path d="M21 14A10 10 0 0 1 10 3a9 9 0 1 0 11 11Z"/></svg>'
const flag = '<span class="flag" aria-label="Somalia">★</span>'
const exam = 'https://somexams.com/wp-content/uploads/2024/07/CHEMISTRY-F4-FD-24.pdf'
const guide = 'https://www.oise.utoronto.ca/site/sites/default/files/2025-11/Somalia-Science-Curriculum-Topics.pdf'
const book = 'https://arcadia.sba.uniroma3.it/handle/2307/2703'
const github = 'https://github.com/casqi/itus'
function theme(light) {
 document.documentElement.classList.toggle('light',light)
 $('#theme').innerHTML = light ? moon : sun
 $('#theme').title = $('#theme').ariaLabel = light ? t('Dark blue','Buluug madow') : t('White','Caddaan')
}
function vessel() {
 return `<svg class="glass" viewBox="0 0 330 260" aria-hidden="true">
 <defs>
 <linearGradient id="rim"><stop stop-color="#bddaff"/><stop offset=".07" stop-color="#8a9dd9" stop-opacity=".18"/><stop offset=".18" stop-color="white" stop-opacity=".3"/><stop offset=".24" stop-color="#829dff" stop-opacity=".05"/><stop offset=".8" stop-color="#aaccff" stop-opacity=".13"/><stop offset=".95" stop-color="white" stop-opacity=".45"/><stop offset="1" stop-color="#7584ff" stop-opacity=".3"/></linearGradient>
 <linearGradient id="fluid" x2=".2" y2="1"><stop stop-color="#9681ff"/><stop offset=".5" stop-color="#5b32ed"/><stop offset="1" stop-color="#240788"/></linearGradient>
 <clipPath id="jar"><path d="M89 36v167c0 27 152 27 152 0V36Z"/></clipPath></defs>
 <ellipse cx="165" cy="223" rx="154" ry="29" fill="#4238ed" opacity=".22" stroke="#987fff"/>
 <ellipse cx="165" cy="221" rx="120" ry="22" stroke="#918aff" fill="#21185d"/>
 <ellipse cx="165" cy="220" rx="98" ry="16" fill="#605aff"/>
 <g clip-path="url(#jar)"><g id="water">
 <path d="M89 0q76 27 152 0v210H89Z" fill="url(#fluid)"/>
 <ellipse cx="165" cy="0" rx="76" ry="14" fill="#957bff" stroke="#dfcfff" stroke-width="2"/>
 ${Array.from({length:32},(_,i)=>`<circle cx="${100+i*37%130}" cy="${16+i*53%124}" r="${1+i%4}" fill="#fff" fill-opacity=".22" stroke="#dad7ff" stroke-opacity=".6"/>`).join('')}</g></g>
 <path d="M88 37Q67 17 91 23C122 7 244 12 244 34V204C244 235 86 235 86 204Z" fill="url(#rim)" stroke="#d9ecff" stroke-width="2"/>
 <path d="M88 37Q162 61 244 34M94 47v149" fill="none" stroke="#dbeaff" stroke-width="2"/>
 ${Array.from({length:11},(_,i)=>`<path d="M103 ${58+i*13}h${i%2?10:21}" stroke="white" stroke-width="2"/>${i%2?'':`<text x="130" y="${62+i*13}" font-size="10" fill="white">${500-i*50}</text>`}`).join('')}</svg>`
}
function demo() {
 const range = (id,title,min,max,value) => `<label>${title}<output id="${id}Out"></output><input type="range" id="${id}" min="${min}" max="${max}" value="${value}"></label>`
 return `<section class="stage"><article class="lab">
 <div class="toolbar"><b>${flask} ${t('Chemistry','Kimistari')} <i>/</i> ${t('Water & pH','Biyaha iyo pH')}</b><small>● &nbsp;${t('Live simulation','Tijaabo toos ah')}</small><button id="reset">↺ &nbsp;${t('Reset','Dib u bilow')}</button></div>
 <div class="bench"><div class="controls"><h3>${t('Experiment controls','Hagidda tijaabada')}</h3>
 ${range('vol',t('Volume','Mugga'),50,500,300)}
 ${range('temp',t('Temperature','Heerkulka'),0,80,25)}
 <small>H₂O &nbsp; · &nbsp; ${t('Pure water','Biyo saafi ah')}</small></div>
 <div class="scene">${vessel()}</div>
 <div class="read"><h3>${graph} ${t('Live readings','Cabbirrada')}</h3><div class="number"><span>pH</span> <strong id="ph"></strong><small>${t('Neutral','Dhexdhexaad')}</small></div>
 <svg viewBox="0 0 260 100" class="plot" aria-label="pH / °C"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#ff6600" stop-opacity=".4"/><stop offset="1" stop-color="#ff6600" stop-opacity="0"/></linearGradient></defs>
 <path d="M10 15H250M10 50H250M10 85H250M70 6V90M130 6V90M190 6V90" stroke="#ffffff20" stroke-dasharray="4 4"/>
 <path id="shade" fill="url(#area)"/><path id="curve" stroke="#ff822e" stroke-width="2.5" fill="none"/><circle id="point" r="5" fill="#ff6600" stroke="white" stroke-width="2"/></svg>
 <div class="axis">0°C <span>40°C</span>80°C</div></div></div></article></section>`
}
function bindLab(){
 // Interpolate approximate neutral pH at 0, 10, ... 80 degrees Celsius.
 const values=[7.47,7.27,7.08,6.92,6.77,6.63,6.51,6.41,6.31]
 const y = ph => 12+(7.47-ph)*62
 const line=values.map((v,i)=>(i?'L':'M')+(10+i*30)+' '+y(v)).join(' ')
 $('#curve').setAttribute('d',line)
 $('#shade').setAttribute('d',line+'V96H10Z')
 const update=()=>{
  const temp=+$('#temp').value,vol=+$('#vol').value
  const i=Math.min(7,Math.floor(temp/10))
  const ph=values[i]+(values[i+1]-values[i])*(temp/10-i)
  $('#point').setAttribute('cx',10+temp*3)
  $('#point').setAttribute('cy',y(ph))
  $('#water').setAttribute('transform','translate(0 '+(188-vol*.26)+')')
  $('#ph').textContent=ph.toFixed(2)
  $('#volOut').textContent=vol+' mL'
  $('#tempOut').textContent=temp+' °C'
  for(const input of document.querySelectorAll('input[type=range]')) input.style.setProperty('--pct',100*(input.value-input.min)/(input.max-input.min)+'%')
 }
 $('#vol').oninput=$('#temp').oninput=update
 $('#reset').onclick=()=>{$('#vol').value=300;$('#temp').value=25;update()}
 update()
 const mirror=document.createElement('div')
 mirror.className='mirror'
 mirror.inert=true
 mirror.setAttribute('aria-hidden','true')
 $('.stage').append(mirror)
 function reflect(){
  const copy=$('.lab').cloneNode(true)
  copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
  mirror.replaceChildren(copy)
 }
 reflect()
 $('.lab').addEventListener('input',reflect)
 $('#reset').addEventListener('click',reflect)
}
function grades(){
 const lessons=[
 ['Water & pH','Biyaha iyo pH','Raise the temperature from 25°C to 60°C. What happens to the pH of neutral water?','Heerkulka ka kordhi 25°C ilaa 60°C. Maxaa ku dhacaya pH-ga biyaha saafiga ah?','The pH drops from 7.00 to about 6.51. The water is still neutral.','pH-gu wuxuu ka dhacaa 7.00 ilaa 6.51. Biyuhu weli waa dhexdhexaad.'],
 ['Rates of change','Heerka isbeddelka','How much does pH change per degree between 20°C and 40°C on the graph?','Intee ayuu pH-gu isbeddelaa halkii darajo inta u dhexeysa 20°C iyo 40°C?','(6.77 − 7.08) ÷ 20 ≈ −0.016 pH/°C.','(6.77 − 7.08) ÷ 20 ≈ −0.016 pH/°C.'],
 ['Heat transfer','Gudbinta kulaylka','A metal spoon warms up in a cup of Somali tea. How does heat reach the handle?','Qaadada birta ah ee ku jirta shaaha kulul sidee ayay gacanteedu u kululaataa?','Heat travels through the metal by conduction.','Kulaylku wuxuu ku gudbaa birta qaadada.'],
 ['Volume ratios','Saamiga mugga','Set the volume to 150 mL. What fraction of a 500 mL beaker is full?','Mugga ka dhig 150 mL. Waa imisa jajabka uu ka yahay 500 mL?','150 ÷ 500 = 3/10 = 30%.','150 ÷ 500 = 3/10 = 30%.'],
 ['Acids & bases','Asiidhyada iyo beysyada','At 25°C, which is more acidic, lemon juice at pH 2 or water at pH 7?','Marka heerkulku yahay 25°C, kee baa asiidh badan, liin pH 2 ah mise biyo pH 7 ah?','Lemon juice has the lower pH and is more acidic.','Liinta ayaa pH-geedu hooseeyaa, asiidhkeeduna badan yahay.'],
 ['Electric circuits','Wareegga korontada','What happens if you open a switch in a simple battery and lamp circuit?','Maxaa dhacaya haddii aad kala furto wareegga baytariga iyo nalka?','The current stops and the lamp goes out.','Korontadu way joogsataa, nalkuna wuu damayaa.'],
 ['The water cycle','Wareegga biyaha','Where does the water go when a puddle dries in the sun?','Xaggee bay biyuhu aadaan marka qorraxdu qallajiso balli yar?','Liquid water evaporates into the air as water vapour.','Biyuhu waxay isu beddelaan uumi hawada gala.']
 ]
 function group(title,start,end){
 return `<section class="group"><div class="sectionTitle"><h2>${title}</h2><span>${end-start===1?t('Grade 6','Fasalka 6') : t('Grades','Fasallada')+' '+(13-end)+' – '+(12-start)}</span></div><div class="cards">${lessons.slice(start,end).map((l,j)=>{
  const n=12-start-j
  const title=t('Grade ','Fasalka ')+n+(n>=9?' · F'+(n-8):'')
  const body=page===2?`<details class="card" id="grade-${n}"><summary><small>${title}</small><b>${t(...l)}</b></summary><p>${t(l[2],l[3])}</p><details><summary>${t('Show answer','Muuji jawaabta')}</summary><p>${t(l[4],l[5])}</p></details></details>`:`<a class="card" href="labs.html#grade-${n}">${arrow}<small>${title}</small><b>${t(...l)}</b></a>`
  return body
 }).join('')}</div></section>`
 }
 return group(t('Senior School','Dugsiga sare'),0,3)+group(t('Junior School','Fasallada dhexe'),3,6)+group(t('Primary School','Dugsiga hoose'),6,7)
}
function story(){
 return `<section class="story"><img src="images/class.jpg" alt="${t('Reading lesson in Mogadishu','Cashar akhris ah oo ka socda Muqdisho')}"><div><small>${flag} ${t('Mogadishu, Somalia','Muqdisho, Soomaaliya')}</small><h2>${t('Science in your language','Sayniska oo afkaaga ah')}</h2><p>${t('Itus Itaabsi Virtual Lab brings science and maths into Somali classrooms. Choose a grade, make a prediction, then compare your answer with the result. Switch between Somali and English at any time.','Itus Itaabsi Virtual Lab wuxuu sayniska iyo xisaabta u soo dhoweynayaa ardayda Soomaaliyeed. Dooro fasal, saadaali waxa dhici doona, kadibna jawaabtaada barbar dhig natiijada. Afka waad beddeli kartaa mar kasta.')}</p>${link(2,t('Explore Virtual Labs','Sahami shaybaarrada')+arrow,'btn primary')}</div></section>`
}
function render(){
 document.documentElement.lang=t('en','so')
 save('lang',t('en','so'))
 const pages=t(['Home','About','Labs','Resources','Contact'],['Bogga hore','Nagu saabsan','Shaybaarrada','Agabka','Xiriir'])
 $('header').innerHTML=brand+'<nav>'+pages.map((v,i)=>link(i,v,i===page?'active':'')).join('')+'</nav>'+`<div class="tools"><button id="lang">${t('SO','EN')}</button><button id="theme"></button>${link(2,t('Explore','Sahami')+arrow,'btn primary')}<button id="menu" aria-label="Menu" aria-expanded="false">☰</button></div>`
 $('#lang').title=t('Af Soomaali','English')
 $('#lang').onclick=()=>{so=!so;render()}
 theme(get('theme')==='light')
 $('#theme').onclick=()=>{const light=!document.documentElement.classList.contains('light');theme(light);save('theme',light?'light':'dark')}
 $('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
 const hero=`<div class="hero"><div class="badge">${flag} ${t('Somali curriculum','Manhajka Soomaaliyeed')} <i>·</i> ${t('Grades 10–12','Fasallada 10–12')}</div>
 <h1>${t('Explore Virtual Labs','Sahami shaybaarrada')}<em>.</em></h1>
 <p>${t('Run real-world experiments in Integrated Science & Mathematics, anywhere, without the constraints of a physical lab.','Ku samee tijaabooyin saynis iyo xisaab ah meel kasta oo aad joogto, adigoon u baahnayn shaybaar kuu dhow.')}</p>
 <div class="actions">${link(2,flask+t('Explore Virtual Labs','Sahami shaybaarrada'),'btn primary')}${link(1,t('About Virtual Labs','Ku saabsan shaybaarrada')+arrow,'btn')}</div></div>`
 const title=`<h1>${pages[page]}<em>.</em></h1>`
 let body=''
 if(page===0)body=hero+demo()+grades()+story()
 if(page===1)body=title+story()
 if(page===2)body=grades()+`<h2 class="demoTitle">${t('Try the water experiment','Tijaabi biyaha')}</h2>`+demo()
 if(page===3)body=title+`<div class="story"><img src="images/school.jpg" alt="${t('Pupils in Mogadishu','Ardayda Muqdisho')}"><div><h2>${t('Study materials','Agabka waxbarashada')}</h2>${[[exam,t('Grade 12 · Chemistry exam, 2024','Fasalka 12 · Imtixaanka kimistariga, 2024')],[book,'Saynis 8 · UNESCO'],[guide,t('Somalia · Science topics, Grades 6–8','Soomaaliya · Sayniska fasallada 6–8')],['https://chemguide.co.uk/physical/acidbaseeqia/kw.html',t('Water, temperature & pH','Biyaha, heerkulka iyo pH')]].map(([url,label])=>`<a class="resource" href="${url}">${label} ${arrow}</a>`).join('')}</div></div>`
 if(page===4)body=title+`<section class="contact"><h2>${t('Suggest a lesson or report a problem','Soo jeedi cashar ama soo sheeg cilad')}</h2><p>${t('Feedback is public on GitHub. Please leave out personal information.','Fariintaada GitHub waa mid dadweyne. Ha ku darin xog gaar ah.')}</p><a class="btn primary" href="${github}/issues/new">${t('Open GitHub','Fur GitHub')} ${arrow}</a></section>`
 $('main').innerHTML=body
 $('footer').innerHTML=brand+`<small>© ${new Date().getFullYear()} Itus Itaabsi Virtual Lab</small>`+link(3,pages[3])+link(4,pages[4])
 if($('.lab'))bindLab()
 openGrade()
}
function openGrade(){
 if(!/^#grade-\d+$/.test(location.hash))return
 const grade=$(location.hash)
 if(grade){grade.open=true;grade.scrollIntoView({block:'center'})}
}
window.addEventListener('hashchange',openGrade)
render()
