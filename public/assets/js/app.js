
const QCAI = {
  version: "2.0",
  domain: "qcaii.store",
  pendingPage: "dash",
  cache: { projects:[], field:[], wir:[], weld:[], materials:[], productivity:[], progress:[], punch:[], dashboard:{} },
  files: { drawing:null, weld:null, photos:[] }
};

const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

const API = {
  async request(path, options={}) {
    const config = { credentials:"same-origin", ...options };
    if (!(options.body instanceof FormData)) {
      config.headers = { "Content-Type":"application/json", ...(options.headers||{}) };
    }
    const res = await fetch(path, config);
    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json() : await res.text();
    if (!res.ok) {
      const err = new Error(data?.error || data?.message || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return data;
  },
  session(){ return this.request("/api/auth/me"); },
  login(username,password){ return this.request("/api/auth/login",{method:"POST",body:JSON.stringify({username,password})}); },
  logout(){ return this.request("/api/auth/logout",{method:"POST"}); },
  dashboard(){ return this.request("/api/dashboard"); },
  projects(){ return this.request("/api/projects"); },
  addProject(d){ return this.request("/api/projects",{method:"POST",body:JSON.stringify(d)}); },
  fieldWelds(){ return this.request("/api/field-welds"); },
  addFieldWeld(d){ return this.request("/api/field-welds",{method:"POST",body:JSON.stringify(d)}); },
  wirs(){ return this.request("/api/wirs"); },
  addWir(d){ return this.request("/api/wirs",{method:"POST",body:JSON.stringify(d)}); },
  inspections(){ return this.request("/api/inspections"); },
  addInspection(d){ return this.request("/api/inspections",{method:"POST",body:JSON.stringify(d)}); },
  materials(){ return this.request("/api/materials"); },
  addMaterial(d){ return this.request("/api/materials",{method:"POST",body:JSON.stringify(d)}); },
  productivity(){ return this.request("/api/productivity"); },
  addProductivity(d){ return this.request("/api/productivity",{method:"POST",body:JSON.stringify(d)}); },
  progress(){ return this.request("/api/progress"); },
  addProgress(d){ return this.request("/api/progress",{method:"POST",body:JSON.stringify(d)}); },
  punch(){ return this.request("/api/punch"); },
  addPunch(d){ return this.request("/api/punch",{method:"POST",body:JSON.stringify(d)}); }
};
window.QCAI_API = API;

function head(t,d){ return `<div class="pagehead"><div><h1>${esc(t)}</h1><p>${esc(d)}</p></div><span class="badge info">QCAI</span></div>`; }
function row(a,b,c="ok"){ return `<div class="row"><span>${esc(a)}</span><span class="badge ${c}">${esc(b)}</span></div>`; }
function kpi(a,b,c="ok"){ return `<div class="card kpi"><small>${esc(a)}</small><b>${esc(b)}</b><span class="badge ${c}">LIVE</span></div>`; }
function table(rows,cols){
  if(!rows?.length) return `<p class="note">등록된 데이터가 없습니다.</p>`;
  return `<div style="overflow:auto"><table class="table"><tr>${cols.map(c=>`<th>${esc(c[1])}</th>`).join("")}</tr>${rows.map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c[0]])}</td>`).join("")}</tr>`).join("")}</table></div>`;
}
function projectOptions(){
  return QCAI.cache.projects.length ? QCAI.cache.projects.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("") : `<option value="">프로젝트 먼저 등록</option>`;
}
function projectSelect(id){ return `<div class="field"><label>프로젝트</label><select id="${id}">${projectOptions()}</select></div>`; }
function inputField(label,id,value=""){ return `<div class="field"><label>${esc(label)}</label><input id="${id}" value="${esc(value)}"></div>`; }
function numberField(label,id){ return `<div class="field"><label>${esc(label)}</label><input type="number" id="${id}"></div>`; }
function dateField(label,id){ return `<div class="field"><label>${esc(label)}</label><input type="date" id="${id}"></div>`; }

async function refreshData(){
  const r = await Promise.all([API.projects(),API.fieldWelds(),API.wirs(),API.inspections(),API.materials(),API.productivity(),API.progress(),API.punch(),API.dashboard()]);
  QCAI.cache.projects=r[0].data||[]; QCAI.cache.field=r[1].data||[]; QCAI.cache.wir=r[2].data||[];
  QCAI.cache.weld=r[3].data||[]; QCAI.cache.materials=r[4].data||[]; QCAI.cache.productivity=r[5].data||[];
  QCAI.cache.progress=r[6].data||[]; QCAI.cache.punch=r[7].data||[]; QCAI.cache.dashboard=r[8].data||{};
}

function showPublic(){ $("app")?.classList.add("hidden"); $("login")?.classList.add("hidden"); $("site")?.classList.remove("hidden"); }
window.goHome = function(){ showPublic(); window.scrollTo({top:0,behavior:"smooth"}); };

function ensurePublicSections(){
  const site=$("site"); if(!site) return;
  const hero=site.querySelector(".portfolio-hero"); if(hero) hero.id="home";
  const wraps=site.querySelectorAll(".portfolio-wrap"); if(wraps[0]) wraps[0].id="screens";
  const add=(id,title,sub,body)=>{
    if($(id)) return;
    const s=document.createElement("section"); s.id=id; s.className="portfolio-wrap";
    s.innerHTML=`<div class="portfolio-title"><h3>${title}</h3><span>${sub}</span></div>${body}`;
    (wraps[0] && !["contact","support"].includes(id)) ? wraps[0].before(s) : site.appendChild(s);
  };
  add("about","QCAI 소개","ABOUT QCAI",`<div class="panel"><h2>QCAI Professional</h2><p class="note">반도체 건설현장의 도면, FIELD WELD, WIR, 용접검사, 자재, 공정률, 사진대지, Punch/NCR 및 품질보고서를 하나의 시스템에서 관리합니다.</p></div>`);
  add("features","주요기능","CORE FEATURES",`<div class="screen-grid">
    <div class="screen-card" onclick="openProduct('drawing')"><div class="screen-caption"><span class="screen-no">AI</span><div><b>AI 도면분석</b><small>PDF / DWG / DXF</small></div></div></div>
    <div class="screen-card" onclick="openProduct('field')"><div class="screen-caption"><span class="screen-no">FW</span><div><b>FIELD WELD</b><small>Joint / Spool 관리</small></div></div></div>
    <div class="screen-card" onclick="openProduct('wir')"><div class="screen-caption"><span class="screen-no">W</span><div><b>WIR 자동작성</b><small>검사요청 데이터</small></div></div></div>
    <div class="screen-card" onclick="openProduct('weld')"><div class="screen-caption"><span class="screen-no">QC</span><div><b>용접 AI검사</b><small>사진 기반 검사</small></div></div></div>
  </div>`);
  add("ai-quality","AI 품질검사","AI INSPECTION",`<div class="panel"><button class="btn primary" onclick="openProduct('weld')">용접 AI검사 시작 →</button></div>`);
  add("contact","도입문의","CONTACT",`<div class="panel"><a class="btn primary" href="mailto:kdd0916@naver.com?subject=QCAI%20Professional%20도입문의">이메일 문의 →</a></div>`);
  add("support","고객지원","SUPPORT",`<div class="panel"><a class="btn ghost" href="mailto:kdd0916@naver.com?subject=QCAI%20고객지원">고객지원 →</a></div>`);
}
function connectTopNav(){
  const routes=["home","about","features","ai-quality","screens","contact","support"];
  document.querySelectorAll(".site-nav a").forEach((a,i)=>{
    const id=routes[i]; if(!id) return;
    a.href=id==="home"?"#":`#${id}`;
    a.onclick=e=>{ e.preventDefault(); showPublic(); ensurePublicSections(); if(id==="home") window.scrollTo({top:0,behavior:"smooth"}); else $(id)?.scrollIntoView({behavior:"smooth",block:"start"}); };
  });
}

window.openLogin = function(){ $("login")?.classList.remove("hidden"); };
window.closeLogin = function(){ $("login")?.classList.add("hidden"); };
window.openProduct = function(page="dash"){
  const map={dashboard:"dash",inventory:"material",productivity:"prod",photo:"photos"};
  QCAI.pendingPage=map[page]||page||"dash"; openLogin();
};
window.doLogin = async function(){
  const username=$("uid")?.value.trim()||"", password=$("pw")?.value||"";
  if(!username||!password) return alert("아이디와 비밀번호를 입력하세요.");
  try{
    await API.login(username,password);
    $("login")?.classList.add("hidden"); $("site")?.classList.add("hidden"); $("app")?.classList.remove("hidden");
    await show(QCAI.pendingPage);
  }catch(e){ alert(e.message||"로그인 실패"); }
};
window.logout = async function(){ try{ await API.logout(); }catch{} showPublic(); window.scrollTo({top:0,behavior:"smooth"}); };

const menuItems=[["dash","🏠 Dashboard"],["project","🗂️ 프로젝트"],["drawing","📐 도면 AI"],["field","🔧 FIELD WELD"],["wir","📋 WIR 자동작성"],["weld","🔍 용접검사"],["material","📦 자재관리"],["prod","📈 생산성"],["progress","📊 공정률"],["photos","📷 사진대지"],["punch","⚠️ Punch / NCR"],["report","🧾 보고서"],["admin","⚙️ 관리자"]];
function buildMenu(){
  const m=$("menu"); if(!m) return; m.innerHTML="";
  menuItems.forEach(it=>{ const b=document.createElement("button"); b.dataset.id=it[0]; b.textContent=it[1]; b.onclick=()=>show(it[0]); m.appendChild(b); });
}

function dashboardPage(){
  const d=QCAI.cache.dashboard;
  return head("Project Quality Dashboard","Cloudflare D1 실데이터 기준 현황")+`<div class="grid4">${kpi("프로젝트",d.projects||0)}${kpi("FIELD WELD",d.field_welds||0)}${kpi("WIR",d.wirs||0)}${kpi("OPEN PUNCH",d.open_punch||0,"warn")}</div>`;
}
function projectPage(){ return head("프로젝트 관리","프로젝트 기준정보를 D1에 저장합니다.")+`<div class="panel"><div class="grid4">${inputField("프로젝트명","pjName")}${inputField("고객사","pjClient")}${inputField("현장","pjSite")}${inputField("상태","pjStatus","진행중")}</div><button class="btn primary" onclick="saveProject()">프로젝트 저장</button></div><div class="panel">${table(QCAI.cache.projects,[["name","Project"],["client","Client"],["site","Site"],["status","Status"]])}</div>`; }
window.saveProject=async()=>{ const name=$("pjName")?.value.trim(); if(!name)return alert("프로젝트명을 입력하세요."); await API.addProject({name,client:$("pjClient")?.value||"",site:$("pjSite")?.value||"",status:$("pjStatus")?.value||"진행중"}); await show("project"); };

function drawingPage(){ return head("도면 AI","PDF / DWG / DXF 파일을 선택합니다.")+`<div class="panel"><div class="grid4">${projectSelect("drProject")}${inputField("Drawing No.","drNo")}${inputField("REV","drRev")}<div class="field"><label>도면 파일</label><input type="file" accept=".pdf,.dwg,.dxf,.xlsx,.xls,image/*" onchange="previewDrawing(this)"></div></div></div><div class="panel"><div id="drawingPreview"><p class="note">도면 파일을 선택하세요.</p></div></div>`; }
window.previewDrawing=input=>{ const f=input.files?.[0]||null; QCAI.files.drawing=f; const box=$("drawingPreview"); if(!box)return; box.innerHTML=f?`${row("파일명",f.name)}${row("크기",`${Math.round(f.size/1024)} KB`,"info")}`:`<p class="note">선택된 파일이 없습니다.</p>`; };

function fieldPage(){ return head("FIELD WELD","Joint / Spool / Welder 관리")+`<div class="panel"><div class="grid4">${projectSelect("fwProject")}${inputField("Line No.","fwLine")}${inputField("Spool No.","fwSpool")}${inputField("Joint No.","fwJoint")}${inputField("Size","fwSize")}${inputField("Welder No.","fwWelder")}${dateField("Welding Date","fwDate")}<div class="field"><label>Status</label><select id="fwStatus"><option>대기</option><option>검사중</option><option>완료</option></select></div></div><button class="btn primary" onclick="saveField()">FIELD WELD 저장</button></div><div class="panel">${table(QCAI.cache.field,[["project_name","Project"],["line_no","Line"],["spool_no","Spool"],["joint_no","Joint"],["size","Size"],["welder_no","Welder"],["status","Status"]])}</div>`; }
window.saveField=async()=>{ const joint=$("fwJoint")?.value.trim(); if(!joint)return alert("Joint No.를 입력하세요."); await API.addFieldWeld({project_id:$("fwProject")?.value||null,line_no:$("fwLine")?.value||"",spool_no:$("fwSpool")?.value||"",joint_no:joint,size:$("fwSize")?.value||"",welder_no:$("fwWelder")?.value||"",weld_date:$("fwDate")?.value||"",status:$("fwStatus")?.value||"대기"}); await show("field"); };

function wirPage(){ return head("WIR 자동작성","WIR 데이터를 D1에 저장합니다.")+`<div class="panel"><div class="grid4">${projectSelect("wrProject")}${inputField("WIR No.","wrNo")}${inputField("Line No.","wrLine")}${inputField("Spool No.","wrSpool")}${inputField("Joint No.","wrJoint")}${inputField("Welder No.","wrWelder")}${inputField("RT Result","wrRt")}<div class="field"><label>Status</label><select id="wrStatus"><option>작성중</option><option>검토중</option><option>승인</option></select></div></div><button class="btn primary" onclick="saveWir()">WIR 저장</button></div><div class="panel">${table(QCAI.cache.wir,[["project_name","Project"],["wir_no","WIR"],["line_no","Line"],["spool_no","Spool"],["joint_no","Joint"],["status","Status"]])}</div>`; }
window.saveWir=async()=>{ await API.addWir({project_id:$("wrProject")?.value||null,wir_no:$("wrNo")?.value||"",line_no:$("wrLine")?.value||"",spool_no:$("wrSpool")?.value||"",joint_no:$("wrJoint")?.value||"",welder_no:$("wrWelder")?.value||"",rt_result:$("wrRt")?.value||"",status:$("wrStatus")?.value||"작성중"}); await show("wir"); };

function weldPage(){ return head("용접검사 AI","사진 → 미리보기 → 검사 → D1 저장")+`<div class="grid2"><div class="panel">${projectSelect("wiProject")}${inputField("Joint No.","wiJoint")}<div class="field"><label>검사사진</label><input type="file" accept="image/*" onchange="previewWeld(this)"></div><div id="weldPreview"><p class="note">사진을 선택하세요.</p></div><button class="btn primary" onclick="runInspection()">검사 실행</button></div><div class="panel"><div class="field"><label>종합판정</label><select id="wiOverall"><option>확인 필요</option><option>OK</option><option>WARNING</option><option>NG</option></select></div>${inputField("불량 원인","wiCause")}${inputField("조치사항","wiAction")}<button class="btn primary" onclick="saveInspection()">검사결과 저장</button></div></div><div id="inspectionResult"></div><div class="panel">${table(QCAI.cache.weld,[["project_name","Project"],["joint_no","Joint"],["overall","Result"],["created_at","Date"]])}</div>`; }
window.previewWeld=input=>{ const f=input.files?.[0]||null; QCAI.files.weld=f; const box=$("weldPreview"); if(!box)return; if(!f){box.innerHTML="사진을 선택하세요.";return;} const u=URL.createObjectURL(f); box.innerHTML=`<img src="${u}" style="width:100%;max-height:420px;object-fit:contain;border-radius:10px"><p class="note">${esc(f.name)}</p>`; };
window.runInspection=()=>{ if(!QCAI.files.weld)return alert("사진을 먼저 선택하세요."); $("inspectionResult").innerHTML=`<div class="panel"><h3>검사 결과</h3>${row("비드 형상","확인 필요","warn")}${row("언더컷","확인 필요","warn")}${row("오버랩","확인 필요","warn")}${row("기공","확인 필요","warn")}${row("크랙","확인 필요","warn")}${row("용입","사진 확인 불가","info")}</div>`; };
window.saveInspection=async()=>{ const joint=$("wiJoint")?.value.trim(); if(!joint)return alert("Joint No.를 입력하세요."); await API.addInspection({project_id:$("wiProject")?.value||null,joint_no:joint,file_key:QCAI.files.weld?.name||"",overall:$("wiOverall")?.value||"확인 필요",cause:$("wiCause")?.value||"",action:$("wiAction")?.value||"",quality_score:0}); await show("weld"); };

function materialPage(){ return head("자재관리","Material Traceability")+`<div class="panel"><div class="grid4">${projectSelect("mtProject")}${inputField("품목","mtItem")}${inputField("부재번호","mtNo")}${inputField("규격","mtSpec")}${numberField("수량","mtQty")}${inputField("상태","mtStatus","입고")}${dateField("입고일","mtDate")}</div><button class="btn primary" onclick="saveMaterial()">자재 저장</button></div><div class="panel">${table(QCAI.cache.materials,[["item_name","Item"],["item_no","No."],["specification","Spec"],["quantity","Qty"],["status","Status"]])}</div>`; }
window.saveMaterial=async()=>{ await API.addMaterial({project_id:$("mtProject")?.value||null,item_name:$("mtItem")?.value||"",item_no:$("mtNo")?.value||"",specification:$("mtSpec")?.value||"",quantity:Number($("mtQty")?.value||0),status:$("mtStatus")?.value||"",received_date:$("mtDate")?.value||""}); await show("material"); };

function productivityPage(){ return head("생산성관리","인원 대비 시공 실적")+`<div class="panel"><div class="grid4">${projectSelect("pdProject")}${dateField("작업일","pdDate")}${numberField("인원","pdMan")}${numberField("실적","pdQty")}${inputField("비고","pdRemark")}</div><button class="btn primary" onclick="saveProductivity()">생산성 저장</button></div><div class="panel">${table(QCAI.cache.productivity,[["work_date","Date"],["manpower","Manpower"],["work_qty","Qty"],["productivity","Productivity"]])}</div>`; }
window.saveProductivity=async()=>{ await API.addProductivity({project_id:$("pdProject")?.value||null,work_date:$("pdDate")?.value||"",manpower:Number($("pdMan")?.value||0),work_qty:Number($("pdQty")?.value||0),remark:$("pdRemark")?.value||""}); await show("prod"); };

function progressPage(){ return head("공정률","계획 대비 실적")+`<div class="panel"><div class="grid4">${projectSelect("pgProject")}${inputField("공종","pgItem")}${numberField("계획 %","pgPlan")}${numberField("실적 %","pgActual")}${dateField("기준일","pgDate")}</div><button class="btn primary" onclick="saveProgress()">공정률 저장</button></div><div class="panel">${table(QCAI.cache.progress,[["category","Work"],["planned","Plan %"],["actual","Actual %"],["record_date","Date"]])}</div>`; }
window.saveProgress=async()=>{ await API.addProgress({project_id:$("pgProject")?.value||null,category:$("pgItem")?.value||"",planned:Number($("pgPlan")?.value||0),actual:Number($("pgActual")?.value||0),record_date:$("pgDate")?.value||""}); await show("progress"); };

function photosPage(){ return head("사진대지","현장사진 다중 선택 및 미리보기")+`<div class="panel"><div class="grid4">${projectSelect("phProject")}${inputField("구분","phCategory")}${inputField("설명","phCaption")}<div class="field"><label>사진 추가</label><input type="file" accept="image/*" multiple onchange="previewPhotos(this)"></div></div></div><div class="panel"><div id="photoPreview"><p class="note">사진을 선택하세요.</p></div></div>`; }
window.previewPhotos=input=>{ const files=[...(input.files||[])]; QCAI.files.photos=files; const box=$("photoPreview"); if(!box)return; box.innerHTML=files.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">${files.map(f=>`<img src="${URL.createObjectURL(f)}" style="width:100%;height:120px;object-fit:cover;border-radius:8px">`).join("")}</div>`:`<p class="note">사진을 선택하세요.</p>`; };

function punchPage(){ return head("Punch / NCR","부적합 및 개선조치 관리")+`<div class="panel"><div class="grid4">${projectSelect("pnProject")}${inputField("번호","pnNo")}<div class="field"><label>구분</label><select id="pnType"><option>Punch</option><option>NCR</option></select></div><div class="field"><label>상태</label><select id="pnStatus"><option>OPEN</option><option>ACTION</option><option>CLOSE</option></select></div></div>${inputField("내용","pnDescription")}${inputField("담당자","pnOwner")}<button class="btn primary" onclick="savePunch()">Punch / NCR 저장</button></div><div class="panel">${table(QCAI.cache.punch,[["type","Type"],["item_no","No."],["description","Description"],["owner","Owner"],["status","Status"]])}</div>`; }
window.savePunch=async()=>{ await API.addPunch({project_id:$("pnProject")?.value||null,type:$("pnType")?.value||"Punch",item_no:$("pnNo")?.value||"",description:$("pnDescription")?.value||"",owner:$("pnOwner")?.value||"",status:$("pnStatus")?.value||"OPEN"}); await show("punch"); };

function reportPage(){ const d=QCAI.cache.dashboard; return head("보고서","D1 품질데이터 통합 현황")+`<div class="grid4">${kpi("프로젝트",d.projects||0)}${kpi("FIELD WELD",d.field_welds||0)}${kpi("WIR",d.wirs||0)}${kpi("용접검사",d.inspections||0)}${kpi("자재",d.materials||0)}${kpi("OPEN PUNCH",d.open_punch||0,"warn")}</div>`; }
function adminPage(){ return head("관리자","QCAI Engine Status")+`<div class="grid2"><div class="panel">${row("Website","ONLINE")}${row("Worker API","ONLINE")}${row("D1 Database","CONNECTED")}${row("R2 Storage","미활성","warn")}</div><div class="panel">${row("Domain",QCAI.domain,"info")}${row("Version",QCAI.version)}</div></div>`; }

window.show = async function(page="dash"){
  const content=$("content"); if(!content)return;
  try{
    await refreshData();
    document.querySelectorAll("#menu button").forEach(b=>b.classList.toggle("active",b.dataset.id===page));
    if($("title")) $("title").textContent=(menuItems.find(i=>i[0]===page)?.[1]||"Dashboard");
    const map={dash:dashboardPage,project:projectPage,drawing:drawingPage,field:fieldPage,wir:wirPage,weld:weldPage,material:materialPage,prod:productivityPage,progress:progressPage,photos:photosPage,punch:punchPage,report:reportPage,admin:adminPage};
    content.innerHTML=(map[page]||dashboardPage)();
  }catch(e){
    if(e.status===401){ $("app")?.classList.add("hidden"); $("login")?.classList.remove("hidden"); return; }
    content.innerHTML=head("QCAI Engine 오류","데이터를 불러오지 못했습니다.")+`<div class="panel"><span class="badge ng">ERROR</span><p>${esc(e.message)}</p></div>`;
  }
};

function initQCAI(){
  ensurePublicSections();
  connectTopNav();
  buildMenu();
  const logo=document.querySelector(".site-logo"); if(logo){ logo.style.cursor="pointer"; logo.onclick=goHome; }
  showPublic();
  console.log("QCAI Professional v2.0 READY");
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initQCAI); else initQCAI();
