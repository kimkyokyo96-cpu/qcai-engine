
// ===== QCAI ENGINE API LAYER =====
const API = {
  async request(path, options={}) {
    const res = await fetch(path, {
      headers: {'Content-Type':'application/json', ...(options.headers||{})},
      ...options
    });
    if (!res.ok) {
      const txt = await res.text().catch(()=> '');
      throw new Error(txt || `HTTP ${res.status}`);
    }
    const ct = res.headers.get('content-type') || '';
    return ct.includes('application/json') ? res.json() : res.text();
  },
  health(){ return this.request('/api/health'); },
  projects(){ return this.request('/api/projects'); },
  addProject(data){ return this.request('/api/projects',{method:'POST',body:JSON.stringify(data)}); },
  fieldWelds(){ return this.request('/api/field-welds'); },
  addFieldWeld(data){ return this.request('/api/field-welds',{method:'POST',body:JSON.stringify(data)}); },
  wirs(){ return this.request('/api/wirs'); },
  addWir(data){ return this.request('/api/wirs',{method:'POST',body:JSON.stringify(data)}); },
  inspections(){ return this.request('/api/inspections'); },
  addInspection(data){ return this.request('/api/inspections',{method:'POST',body:JSON.stringify(data)}); },
  async uploadFile(file, meta={}) {
    const fd = new FormData();
    fd.append('file', file);
    Object.entries(meta).forEach(([k,v])=>fd.append(k,v ?? ''));
    const res = await fetch('/api/files',{method:'POST',body:fd});
    if(!res.ok) throw new Error(await res.text());
    return res.json();
  }
};
window.QCAI_API = API;

const items=[['dash','🏠 Dashboard'],['project','🗂️ 프로젝트'],['drawing','📐 도면 AI'],['field','🔧 FIELD WELD'],['wir','📋 WIR 자동작성'],['weld','🔍 용접검사'],['material','📦 자재관리'],['prod','📈 생산성'],['progress','📊 공정률'],['photos','📷 사진대지'],['punch','⚠️ Punch / NCR'],['report','🧾 보고서'],['admin','⚙️ 관리자']];
const menu=document.getElementById('menu');items.forEach(x=>{let b=document.createElement('button');b.dataset.id=x[0];b.textContent=x[1];b.onclick=()=>{
 if(x[0]==='dash'){
   history.pushState({bbik:true,page:'dash'},'',location.href.split('#')[0]+'#dashboard');
   show('dash');
 }else{
   history.pushState({bbik:true,page:x[0]},'',location.href.split('#')[0]+'#'+x[0]);
   show(x[0]);
 }
};menu.appendChild(b)});
let pendingPage='dash';function openProduct(page){pendingPage=page||'dash';openLogin()}function openLogin(){login.classList.remove('hidden')}function closeLogin(){login.classList.add('hidden')}
function doLogin(){
 if(uid.value==='admin'&&pw.value==='1234'){
   login.classList.add('hidden');
   site.classList.add('hidden');
   app.classList.remove('hidden');
   pendingPage='dash';
   history.replaceState({bbik:true,page:'dash'},'',location.href.split('#')[0]+'#dashboard');
   show('dash');
 }else alert('아이디 또는 비밀번호를 확인하세요.');
}
function goHome(){
  app.classList.add('hidden');
  login.classList.add('hidden');
  site.classList.remove('hidden');
  history.replaceState({bbik:true,page:'home'},'',location.href.split('#')[0]);
  window.scrollTo({top:0,behavior:'smooth'});
}
function logout(){app.classList.add('hidden');site.classList.remove('hidden')}
function h(t,d){return `<div class="pagehead"><div><h1>${t}</h1><p>${d}</p></div><span class="badge info">Y1 FAB · F02</span></div>`}
function up(id,acc='*/*'){return `<label class="upload"><input id="${id}" type="file" accept="${acc}" multiple><div style="font-size:28px">⬆️</div><b>파일 추가</b><br><small>클릭하여 업로드 파일 선택</small></label>`}
function k(a,b,c='ok'){return `<div class="card kpi"><small>${a}</small><b>${b}</b><span class="badge ${c}">LIVE</span></div>`}
function row(a,b,c){return `<div class="row"><span>${a}</span><span class="badge ${c}">${b}</span></div>`}
function show(id){document.querySelectorAll('.menu button').forEach(b=>b.classList.toggle('active',b.dataset.id===id));title.textContent=items.find(x=>x[0]===id)[1].replace(/^.. /,'');let c=document.getElementById('content');
if(id==='dash')c.innerHTML=h('Project Quality Dashboard','프로젝트 품질 현황을 한눈에 확인합니다')+`<div class="grid4">${k('FIELD WELD','1,248')}${k('WIR 승인률','93.8%')}${k('용접 합격률','97.1%')}${k('OPEN PUNCH','18','warn')}</div><div class="panel" style="margin-top:14px"><h3>최근 검사</h3><table class="table"><tr><th>Joint</th><th>Line</th><th>검사</th><th>판정</th></tr><tr><td>J-1248</td><td>PCW-03</td><td>VT</td><td><span class="badge ok">OK</span></td></tr><tr><td>J-1247</td><td>HCH-12</td><td>가용접</td><td><span class="badge warn">확인 필요</span></td></tr></table></div>`;
else if(id==='weld')c.innerHTML=weld();
else if(id==='field')c.innerHTML=h('FIELD WELD','Joint별 시공상태·Welder·검사결과 관리')+`<div class="panel"><h3>FIELD WELD 파일 업로드</h3>${up('fu','.xlsx,.xls,.csv,.pdf')}</div>`;
else if(id==='material')c.innerHTML=h('자재관리 · Traceability','Heat No.·Mill Sheet·입고검수·사용위치 추적')+`<div class="panel"><h3>Material Inspection 파일 업로드</h3>${up('mu','.xlsx,.xls,.csv,.pdf')}</div>`;
else if(id==='punch')c.innerHTML=h('Punch / NCR','부적합 등록 → 개선조치 → 재검사 → Close')+`<div class="panel">${row('P-018 · Welding','Action','warn')}${row('NCR-004 · Material','OPEN','ng')}</div>`;
else if(id==='admin')c.innerHTML=h('관리자','사용자·권한·프로젝트·표준양식 관리')+`<div class="grid2"><div class="panel"><h3>사용자</h3>${row('admin','Administrator','ok')}${row('quality01','QC Manager','ok')}</div><div class="panel"><h3>시스템 상태</h3>${row('Web UI','정상','ok')}${row('Project DB','Prototype','info')}${row('AI Vision','연결 예정','warn')}</div></div>`;
else c.innerHTML=h(items.find(x=>x[0]===id)[1].replace(/^.. /,''),'해당 메뉴 전용 파일 업로드 및 데이터 관리')+`<div class="panel"><h3>전용 파일 업로드</h3>${up('generic')}</div>`;
bind();}
function weld(){return h('용접검사 AI','사진 업로드 → 표준 가용접 검사 결과')+`<div class="grid2"><div class="panel"><h3>① 검사사진</h3><label class="upload"><input id="wimg" type="file" accept="image/*"><div style="font-size:28px">📷</div><b>가용접 사진 추가</b><br><small>JPG / PNG</small></label><div id="preview"></div><button class="btn primary" style="width:100%;margin-top:12px" onclick="inspect()">검사 실행</button></div><div class="panel"><h3>검사항목</h3>${['비드 형상','언더컷','오버랩','기공','크랙','변색 / 산화','스패터','용입','Root Gap','Misalignment'].map(x=>row(x,'대기','info')).join('')}<p class="note">사진만으로 확인 불가한 항목은 ‘확인 필요’로 처리합니다.</p></div></div><div id="res"></div>`}
function bind(){let w=document.getElementById('wimg');if(w)w.onchange=()=>{if(w.files[0])preview.innerHTML=`<img class="preview" src="${URL.createObjectURL(w.files[0])}"><p class="note">${w.files[0].name}</p>`};document.querySelectorAll('input[type=file]').forEach(x=>{if(x.id!=='wimg')x.onchange=()=>{if(x.files.length)alert(x.files.length+'개 파일이 선택되었습니다.')}})}
function inspect(){if(!wimg.files[0])return alert('검사사진을 먼저 선택하세요.');res.innerHTML=`<div class="panel" style="margin-top:14px"><h3>②~⑥ 가용접 표준 검사 결과</h3><div class="grid2"><div>${row('비드 형상','확인 필요','warn')}${row('언더컷','확인 필요','warn')}${row('오버랩','확인 필요','warn')}${row('기공','확인 필요','warn')}${row('크랙','확인 필요','warn')}${row('용입','확인 필요','warn')}${row('Root Gap','확인 필요','warn')}${row('Misalignment','확인 필요','warn')}</div><div><h4>④ 종합판정</h4><span class="badge warn">현장 확인 필요</span><h4>⑤ 불량 원인</h4><p class="note">현재 Prototype은 실제 AI 서버 연결 전이므로 사진 결함을 임의 확정하지 않습니다.</p><h4>⑥ 조치사항</h4><p class="note">의심부 육안 확인 → 치수/Gap 측정 → 기준 대조 → 필요 시 보수 → 재검사 후 Close.</p></div></div></div>`}


/* ===== FUNCTIONAL DATA LAYER v1.3 ===== */
const BB={
 get(k){try{return JSON.parse(localStorage.getItem('bbik_'+k)||'[]')}catch(e){return[]}},
 set(k,v){localStorage.setItem('bbik_'+k,JSON.stringify(v))}
};
function e(v){return String(v??'').replace(/[&<>\"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[m]))}
function projectList(){return BB.get('projects')}
function projectOptions(){let a=projectList();return a.length?a.map((x,i)=>`<option value="${i}">${e(x.name)}</option>`).join(''):'<option value="">프로젝트 먼저 등록</option>'}
function pName(i){let a=projectList();return a[Number(i)]?a[Number(i)].name:'-'}
function tbl(rows,cols){if(!rows.length)return '<p class="note">등록된 데이터가 없습니다.</p>';return `<div style="overflow:auto"><table class="table"><tr>${cols.map(c=>`<th>${c[1]}</th>`).join('')}</tr>${rows.map(r=>`<tr>${cols.map(c=>`<td>${e(r[c[0]])}</td>`).join('')}</tr>`).join('')}</table></div>`}
function addRec(key,obj){let a=BB.get(key);a.unshift({...obj,_ts:new Date().toLocaleString()});BB.set(key,a)}
function setForm(id,html){let el=document.getElementById(id);if(el)el.innerHTML=html}
function exportCSV(key,cols,name){let rows=BB.get(key),csv=cols.map(c=>c[1]).join(',')+'\\n'+rows.map(r=>cols.map(c=>`"${String(r[c[0]]??'').replaceAll('"','""')}"`).join(',')).join('\\n');let b=new Blob(['\\ufeff'+csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click()}

function projectPage(){return h('프로젝트 관리','현장·고객사·기간·상태를 등록하고 모든 품질 데이터의 기준 프로젝트로 사용합니다')+`<div class="panel"><h3>프로젝트 등록</h3><div class="grid4"><div class="field"><label>프로젝트명</label><input id="pjName"></div><div class="field"><label>고객사</label><input id="pjClient"></div><div class="field"><label>현장</label><input id="pjSite"></div><div class="field"><label>상태</label><input id="pjStatus" value="진행중"></div></div><button class="btn primary" onclick="saveProject()">프로젝트 저장</button></div><div class="panel" id="pjTable"></div>`}
function saveProject(){if(!pjName.value.trim())return alert('프로젝트명을 입력하세요.');addRec('projects',{name:pjName.value,client:pjClient.value,site:pjSite.value,status:pjStatus.value});show('project')}

function drawingPage(){return h('도면 AI','도면 등록·이력관리. 실제 AI 추출 API는 추후 연결')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="drProject">${projectOptions()}</select></div><div class="field"><label>Drawing No.</label><input id="drNo"></div><div class="field"><label>REV</label><input id="drRev"></div><div class="field"><label>도면 파일</label><input id="drFile" type="file" accept=".pdf,.dwg,.dxf,.xlsx,.xls"></div></div><button class="btn primary" onclick="saveDrawing()">도면 등록</button></div><div class="panel" id="drTable"></div>`}
function saveDrawing(){let f=drFile.files[0];addRec('drawings',{project:pName(drProject.value),drawing:drNo.value,rev:drRev.value,file:f?f.name:''});show('drawing')}

function fieldPage(){return h('FIELD WELD','Joint·Spool·Welder·시공상태를 실제 등록/조회합니다')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="fwProject">${projectOptions()}</select></div><div class="field"><label>Line No.</label><input id="fwLine"></div><div class="field"><label>Spool No.</label><input id="fwSpool"></div><div class="field"><label>Joint No.</label><input id="fwJoint"></div><div class="field"><label>Size</label><input id="fwSize"></div><div class="field"><label>Welder No.</label><input id="fwWelder"></div><div class="field"><label>Welding Date</label><input id="fwDate" type="date"></div><div class="field"><label>Status</label><select id="fwStatus"><option>대기</option><option>완료</option><option>검사중</option></select></div></div><button class="btn primary" onclick="saveField()">FIELD WELD 저장</button> <button class="btn ghost" onclick="exportCSV('field',[['project','Project'],['line','Line'],['spool','Spool'],['joint','Joint'],['size','Size'],['welder','Welder'],['date','Date'],['status','Status']],'field_weld.csv')">CSV 출력</button></div><div class="panel" id="fwTable"></div>`}
function saveField(){addRec('field',{project:pName(fwProject.value),line:fwLine.value,spool:fwSpool.value,joint:fwJoint.value,size:fwSize.value,welder:fwWelder.value,date:fwDate.value,status:fwStatus.value});show('field')}

function wirPage(){return h('WIR 자동작성','FIELD WELD와 연결되는 WIR 데이터를 저장하고 CSV로 출력합니다')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="wrProject">${projectOptions()}</select></div><div class="field"><label>WIR No.</label><input id="wrNo"></div><div class="field"><label>Line No.</label><input id="wrLine"></div><div class="field"><label>Spool No.</label><input id="wrSpool"></div><div class="field"><label>Joint No.</label><input id="wrJoint"></div><div class="field"><label>Welder No.</label><input id="wrWelder"></div><div class="field"><label>RT Result</label><input id="wrRt"></div><div class="field"><label>Status</label><select id="wrStatus"><option>작성중</option><option>검토중</option><option>승인</option></select></div></div><button class="btn primary" onclick="saveWir()">WIR 저장</button> <button class="btn ghost" onclick="exportCSV('wir',[['project','Project'],['wir','WIR'],['line','Line'],['spool','Spool'],['joint','Joint'],['welder','Welder'],['rt','RT'],['status','Status']],'wir_export.csv')">CSV 출력</button></div><div class="panel" id="wrTable"></div>`}
function saveWir(){addRec('wir',{project:pName(wrProject.value),wir:wrNo.value,line:wrLine.value,spool:wrSpool.value,joint:wrJoint.value,welder:wrWelder.value,rt:wrRt.value,status:wrStatus.value});show('wir')}

function materialPage(){return h('자재관리 · Traceability','Heat No.·Mill Sheet·입고수량·사용위치를 관리합니다')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="mtProject">${projectOptions()}</select></div><div class="field"><label>품목</label><input id="mtItem"></div><div class="field"><label>규격</label><input id="mtSpec"></div><div class="field"><label>수량</label><input id="mtQty"></div><div class="field"><label>Heat No.</label><input id="mtHeat"></div><div class="field"><label>Mill Sheet</label><input id="mtMill" type="file"></div><div class="field"><label>사용위치</label><input id="mtLoc"></div><div class="field"><label>상태</label><input id="mtStatus" value="입고"></div></div><button class="btn primary" onclick="saveMaterial()">자재 저장</button></div><div class="panel" id="mtTable"></div>`}
function saveMaterial(){let f=mtMill.files[0];addRec('material',{project:pName(mtProject.value),item:mtItem.value,spec:mtSpec.value,qty:mtQty.value,heat:mtHeat.value,mill:f?f.name:'',location:mtLoc.value,status:mtStatus.value});show('material')}

function prodPage(){return h('생산성관리','작업일·인원·목표·실적을 기록합니다')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="pdProject">${projectOptions()}</select></div><div class="field"><label>작업일</label><input id="pdDate" type="date"></div><div class="field"><label>작업팀</label><input id="pdCrew"></div><div class="field"><label>인원</label><input id="pdMan"></div><div class="field"><label>목표</label><input id="pdTarget"></div><div class="field"><label>실적</label><input id="pdActual"></div></div><button class="btn primary" onclick="saveProd()">생산성 저장</button></div><div class="panel" id="pdTable"></div>`}
function saveProd(){addRec('prod',{project:pName(pdProject.value),date:pdDate.value,crew:pdCrew.value,man:pdMan.value,target:pdTarget.value,actual:pdActual.value});show('prod')}

function progressPage(){return h('공정률','계획 대비 실적 공정률을 기록합니다')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="pgProject">${projectOptions()}</select></div><div class="field"><label>공종</label><input id="pgItem"></div><div class="field"><label>계획 %</label><input id="pgPlan" type="number"></div><div class="field"><label>실적 %</label><input id="pgActual" type="number"></div></div><button class="btn primary" onclick="saveProgress()">공정률 저장</button></div><div class="panel" id="pgTable"></div>`}
function saveProgress(){addRec('progress',{project:pName(pgProject.value),item:pgItem.value,plan:pgPlan.value,actual:pgActual.value});show('progress')}

function photosPage(){return h('사진대지','현장사진을 프로젝트와 연결해 관리합니다')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="phProject">${projectOptions()}</select></div><div class="field"><label>구분</label><input id="phCat"></div><div class="field"><label>설명</label><input id="phCaption"></div><div class="field"><label>사진</label><input id="phFile" type="file" accept="image/*"></div></div><button class="btn primary" onclick="savePhoto()">사진 등록</button></div><div class="panel" id="phTable"></div>`}
function savePhoto(){let f=phFile.files[0];addRec('photos',{project:pName(phProject.value),category:phCat.value,caption:phCaption.value,file:f?f.name:''});show('photos')}

function punchPage(){return h('Punch / NCR','부적합 등록 → 개선조치 → 재검사 → Close')+`<div class="panel"><div class="grid4"><div class="field"><label>프로젝트</label><select id="pnProject">${projectOptions()}</select></div><div class="field"><label>번호</label><input id="pnNo"></div><div class="field"><label>구분</label><select id="pnType"><option>Punch</option><option>NCR</option></select></div><div class="field"><label>상태</label><select id="pnStatus"><option>OPEN</option><option>ACTION</option><option>CLOSE</option></select></div><div class="field" style="grid-column:span 4"><label>내용</label><input id="pnDesc"></div></div><button class="btn primary" onclick="savePunch()">Punch/NCR 저장</button></div><div class="panel" id="pnTable"></div>`}
function savePunch(){addRec('punch',{project:pName(pnProject.value),no:pnNo.value,type:pnType.value,status:pnStatus.value,desc:pnDesc.value});show('punch')}

function reportPage(){let ps=projectList(),d=BB.get('drawings'),f=BB.get('field'),w=BB.get('wir'),wi=BB.get('weld'),m=BB.get('material'),ph=BB.get('photos'),pn=BB.get('punch');let rows=ps.map(p=>({project:p.name,drawings:d.filter(x=>x.project===p.name).length,field:f.filter(x=>x.project===p.name).length,wir:w.filter(x=>x.project===p.name).length,weld:wi.filter(x=>x.project===p.name).length,material:m.filter(x=>x.project===p.name).length,photos:ph.filter(x=>x.project===p.name).length,punch:pn.filter(x=>x.project===p.name&&x.status!=='CLOSE').length}));return h('보고서','프로젝트별 품질 데이터 통합 집계')+`<div class="panel">${tbl(rows,[['project','Project'],['drawings','도면'],['field','FIELD WELD'],['wir','WIR'],['weld','용접검사'],['material','자재'],['photos','사진'],['punch','OPEN Punch/NCR']])}</div>`}
function adminPage(){return h('관리자','사용자·권한·프로젝트·표준양식 관리')+`<div class="grid2"><div class="panel"><h3>사용자</h3>${row('admin','Administrator','ok')}${row('quality01','QC Manager','ok')}</div><div class="panel"><h3>시스템 상태</h3>${row('Web UI','정상','ok')}${row('Local DB','Browser Storage','info')}${row('AI Vision','API 연결 예정','warn')}</div></div><div class="panel"><button class="btn ghost" onclick="if(confirm('로컬 저장 데이터를 모두 초기화할까요?')){Object.keys(localStorage).filter(k=>k.startsWith('bbik_')).forEach(k=>localStorage.removeItem(k));show('dash')}">로컬 데이터 초기화</button></div>`}

const oldShow=show;
show=function(id){
 document.querySelectorAll('.menu button').forEach(b=>b.classList.toggle('active',b.dataset.id===id));
 title.textContent=items.find(x=>x[0]===id)[1].replace(/^.. /,'');
 const c=document.getElementById('content');
 if(id==='project') c.innerHTML=projectPage();
 else if(id==='drawing') c.innerHTML=drawingPage();
 else if(id==='field') c.innerHTML=fieldPage();
 else if(id==='wir') c.innerHTML=wirPage();
 else if(id==='material') c.innerHTML=materialPage();
 else if(id==='prod') c.innerHTML=prodPage();
 else if(id==='progress') c.innerHTML=progressPage();
 else if(id==='photos') c.innerHTML=photosPage();
 else if(id==='punch') c.innerHTML=punchPage();
 else if(id==='report') c.innerHTML=reportPage();
 else if(id==='admin') c.innerHTML=adminPage();
 else if(id==='weld') c.innerHTML=weld();
 else if(id==='dash'){
   let ps=projectList(),field=BB.get('field'),wir=BB.get('wir'),welds=BB.get('weld'),punch=BB.get('punch');
   let open=punch.filter(x=>x.status!=='CLOSE').length;
   c.innerHTML=h('Project Quality Dashboard','실제 입력된 로컬 데이터 기준 현황')+`<div class="grid4">${k('프로젝트',ps.length)}${k('FIELD WELD',field.length)}${k('WIR',wir.length)}${k('OPEN PUNCH',open,'warn')}</div><div class="grid2" style="margin-top:14px"><div class="panel"><h3>프로젝트</h3>${tbl(ps,[['name','Project'],['client','Client'],['site','Site'],['status','Status']])}</div><div class="panel"><h3>최근 용접검사</h3>${tbl(welds.slice(0,6),[['project','Project'],['joint','Joint'],['overall','Result']])}</div></div>`;
 }
 renderTables(id);bind();
}
function renderTables(id){
 if(id==='project')setForm('pjTable',tbl(BB.get('projects'),[['name','Project'],['client','Client'],['site','Site'],['status','Status'],['_ts','등록']]));
 if(id==='drawing')setForm('drTable',tbl(BB.get('drawings'),[['project','Project'],['drawing','Drawing'],['rev','REV'],['file','File']]));
 if(id==='field')setForm('fwTable',tbl(BB.get('field'),[['project','Project'],['line','Line'],['spool','Spool'],['joint','Joint'],['size','Size'],['welder','Welder'],['status','Status']]));
 if(id==='wir')setForm('wrTable',tbl(BB.get('wir'),[['project','Project'],['wir','WIR'],['line','Line'],['spool','Spool'],['joint','Joint'],['welder','Welder'],['rt','RT'],['status','Status']]));
 if(id==='material')setForm('mtTable',tbl(BB.get('material'),[['project','Project'],['item','Item'],['spec','Spec'],['qty','Qty'],['heat','Heat No.'],['location','Location'],['status','Status']]));
 if(id==='prod')setForm('pdTable',tbl(BB.get('prod'),[['project','Project'],['date','Date'],['crew','Crew'],['man','Man'],['target','Target'],['actual','Actual']]));
 if(id==='progress')setForm('pgTable',tbl(BB.get('progress'),[['project','Project'],['item','Work'],['plan','Plan %'],['actual','Actual %']]));
 if(id==='photos')setForm('phTable',tbl(BB.get('photos'),[['project','Project'],['category','Category'],['caption','Caption'],['file','Photo']]));
 if(id==='punch')setForm('pnTable',tbl(BB.get('punch'),[['project','Project'],['no','No.'],['type','Type'],['status','Status'],['desc','Description']]));
 if(id==='weld')setTimeout(()=>setForm('res',tbl(BB.get('weld'),[['project','Project'],['joint','Joint'],['overall','Result'],['photo','Photo']])),0);
}
// replace weld save behavior with local data save while keeping visual inspection workflow
const originalInspect=inspect;
inspect=function(){if(!wimg.files[0])return alert('검사사진을 먼저 선택하세요.');originalInspect();setTimeout(()=>{let pr=projectList()[0]?projectList()[0].name:'-';addRec('weld',{project:pr,joint:'미입력',overall:'현장 확인 필요',photo:wimg.files[0].name});},0)}

show('dash');

/* 실행형 메인화면/브라우저 뒤로가기 제어 */
window.addEventListener('popstate',function(){
  if(!app.classList.contains('hidden')){
    history.replaceState({bbik:true,page:'dash'},'',location.href.split('#')[0]+'#dashboard');
    show('dash');
  }
});