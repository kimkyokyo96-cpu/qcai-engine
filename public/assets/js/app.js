const API = {
  async request(path, options = {}) {
    const res = await fetch(path, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    });

    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json")
      ? await res.json()
      : await res.text();

    if (!res.ok) {
      throw new Error(
        data?.error ||
        data?.message ||
        `HTTP ${res.status}`
      );
    }

    return data;
  },

  health() {
    return this.request("/api/health");
  },

  dashboard() {
    return this.request("/api/dashboard");
  },

  projects() {
    return this.request("/api/projects");
  },

  addProject(data) {
    return this.request("/api/projects", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  fieldWelds() {
    return this.request("/api/field-welds");
  },

  addFieldWeld(data) {
    return this.request("/api/field-welds", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  wirs() {
    return this.request("/api/wirs");
  },

  addWir(data) {
    return this.request("/api/wirs", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  inspections() {
    return this.request("/api/inspections");
  },

  addInspection(data) {
    return this.request("/api/inspections", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  materials() {
    return this.request("/api/materials");
  },

  addMaterial(data) {
    return this.request("/api/materials", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  productivity() {
    return this.request("/api/productivity");
  },

  addProductivity(data) {
    return this.request("/api/productivity", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  progress() {
    return this.request("/api/progress");
  },

  addProgress(data) {
    return this.request("/api/progress", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  punch() {
    return this.request("/api/punch");
  },

  addPunch(data) {
    return this.request("/api/punch", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }
};

window.QCAI_API = API;


/* =========================
   MENU
========================= */

const items = [
  ["dash", "🏠 Dashboard"],
  ["project", "🗂️ 프로젝트"],
  ["drawing", "📐 도면 AI"],
  ["field", "🔧 FIELD WELD"],
  ["wir", "📋 WIR 자동작성"],
  ["weld", "🔍 용접검사"],
  ["material", "📦 자재관리"],
  ["prod", "📈 생산성"],
  ["progress", "📊 공정률"],
  ["photos", "📷 사진대지"],
  ["punch", "⚠️ Punch / NCR"],
  ["report", "🧾 보고서"],
  ["admin", "⚙️ 관리자"]
];

const menu = document.getElementById("menu");

items.forEach(item => {
  const btn = document.createElement("button");

  btn.dataset.id = item[0];
  btn.textContent = item[1];

  btn.onclick = () => {
    show(item[0]);
  };

  menu.appendChild(btn);
});


/* =========================
   LOGIN / HOME
========================= */

let pendingPage = "dash";

function openProduct(page) {
  pendingPage = page || "dash";
  openLogin();
}

function openLogin() {
  login.classList.remove("hidden");
}

function closeLogin() {
  login.classList.add("hidden");
}

function doLogin() {

  if (
    uid.value === "admin" &&
    pw.value === "1234"
  ) {

    login.classList.add("hidden");
    site.classList.add("hidden");
    app.classList.remove("hidden");

    show(pendingPage || "dash");

  } else {

    alert("아이디 또는 비밀번호를 확인하세요.");

  }

}

function goHome() {
  app.classList.add("hidden");
  login.classList.add("hidden");
  site.classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function logout() {
  app.classList.add("hidden");
  site.classList.remove("hidden");
}


/* =========================
   CACHE
========================= */

const CACHE = {
  projects: [],
  field: [],
  wir: [],
  weld: [],
  material: [],
  prod: [],
  progress: [],
  punch: [],
  dashboard: {}
};


/* =========================
   UI HELPERS
========================= */

function h(title, desc) {
  return `
    <div class="pagehead">
      <div>
        <h1>${title}</h1>
        <p>${desc}</p>
      </div>
      <span class="badge info">
        Y1 FAB · F02
      </span>
    </div>
  `;
}

function k(label, value, cls = "ok") {
  return `
    <div class="card kpi">
      <small>${label}</small>
      <b>${value}</b>
      <span class="badge ${cls}">
        LIVE
      </span>
    </div>
  `;
}

function row(label, value, cls) {
  return `
    <div class="row">
      <span>${label}</span>
      <span class="badge ${cls}">
        ${value}
      </span>
    </div>
  `;
}

function e(value) {
  return String(value ?? "")
    .replace(
      /[&<>"']/g,
      m => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[m])
    );
}

function tbl(rows, cols) {

  if (!rows || !rows.length) {
    return `
      <p class="note">
        등록된 데이터가 없습니다.
      </p>
    `;
  }

  return `
    <div style="overflow:auto">
      <table class="table">

        <tr>
          ${cols.map(c =>
            `<th>${c[1]}</th>`
          ).join("")}
        </tr>

        ${rows.map(r => `
          <tr>
            ${cols.map(c =>
              `<td>${e(r[c[0]])}</td>`
            ).join("")}
          </tr>
        `).join("")}

      </table>
    </div>
  `;
}

function projectOptions() {

  if (!CACHE.projects.length) {

    return `
      <option value="">
        프로젝트 먼저 등록
      </option>
    `;

  }

  return CACHE.projects
    .map(p => `
      <option value="${p.id}">
        ${e(p.name)}
      </option>
    `)
    .join("");
}

function setForm(id, html) {

  const el =
    document.getElementById(id);

  if (el) {
    el.innerHTML = html;
  }

}


/* =========================
   LOAD SERVER DATA
========================= */

async function refresh() {

  const [
    projects,
    field,
    wir,
    weld,
    material,
    prod,
    progress,
    punch,
    dashboard
  ] = await Promise.all([
    API.projects(),
    API.fieldWelds(),
    API.wirs(),
    API.inspections(),
    API.materials(),
    API.productivity(),
    API.progress(),
    API.punch(),
    API.dashboard()
  ]);

  CACHE.projects =
    projects.data || [];

  CACHE.field =
    field.data || [];

  CACHE.wir =
    wir.data || [];

  CACHE.weld =
    weld.data || [];

  CACHE.material =
    material.data || [];

  CACHE.prod =
    prod.data || [];

  CACHE.progress =
    progress.data || [];

  CACHE.punch =
    punch.data || [];

  CACHE.dashboard =
    dashboard.data || {};
}


/* =========================
   PROJECT
========================= */

function projectPage() {

  return (
    h(
      "프로젝트 관리",
      "프로젝트 정보를 Cloudflare D1에 실제 저장합니다."
    ) +

    `
    <div class="panel">

      <h3>프로젝트 등록</h3>

      <div class="grid4">

        <div class="field">
          <label>프로젝트명</label>
          <input id="pjName">
        </div>

        <div class="field">
          <label>고객사</label>
          <input id="pjClient">
        </div>

        <div class="field">
          <label>현장</label>
          <input id="pjSite">
        </div>

        <div class="field">
          <label>상태</label>
          <input id="pjStatus"
                 value="진행중">
        </div>

      </div>

      <button
        class="btn primary"
        onclick="saveProject()">

        프로젝트 저장

      </button>

    </div>

    <div
      class="panel"
      id="pjTable">
    </div>
    `
  );
}

async function saveProject() {

  if (!pjName.value.trim()) {

    alert("프로젝트명을 입력하세요.");
    return;

  }

  await API.addProject({
    name: pjName.value,
    client: pjClient.value,
    site: pjSite.value,
    status: pjStatus.value
  });

  await show("project");
}


/* =========================
   FIELD WELD
========================= */

function fieldPage() {

  return (
    h(
      "FIELD WELD",
      "Joint · Spool · Welder 데이터를 D1에 저장합니다."
    ) +

    `
    <div class="panel">

      <div class="grid4">

        <div class="field">
          <label>프로젝트</label>

          <select id="fwProject">
            ${projectOptions()}
          </select>
        </div>

        <div class="field">
          <label>Line No.</label>
          <input id="fwLine">
        </div>

        <div class="field">
          <label>Spool No.</label>
          <input id="fwSpool">
        </div>

        <div class="field">
          <label>Joint No.</label>
          <input id="fwJoint">
        </div>

        <div class="field">
          <label>Size</label>
          <input id="fwSize">
        </div>

        <div class="field">
          <label>Welder No.</label>
          <input id="fwWelder">
        </div>

        <div class="field">
          <label>Welding Date</label>
          <input
            id="fwDate"
            type="date">
        </div>

        <div class="field">
          <label>Status</label>

          <select id="fwStatus">
            <option>대기</option>
            <option>완료</option>
            <option>검사중</option>
          </select>
        </div>

      </div>

      <button
        class="btn primary"
        onclick="saveField()">

        FIELD WELD 저장

      </button>

    </div>

    <div
      class="panel"
      id="fwTable">
    </div>
    `
  );
}

async function saveField() {

  if (!fwJoint.value.trim()) {

    alert("Joint No.를 입력하세요.");
    return;

  }

  await API.addFieldWeld({

    project_id:
      fwProject.value || null,

    line_no:
      fwLine.value,

    spool_no:
      fwSpool.value,

    joint_no:
      fwJoint.value,

    size:
      fwSize.value,

    welder_no:
      fwWelder.value,

    weld_date:
      fwDate.value,

    status:
      fwStatus.value
  });

  await show("field");
}


/* =========================
   WIR
========================= */

function wirPage() {

  return (
    h(
      "WIR 자동작성",
      "WIR 데이터를 D1에 실제 저장합니다."
    ) +

    `
    <div class="panel">

      <div class="grid4">

        <div class="field">
          <label>프로젝트</label>

          <select id="wrProject">
            ${projectOptions()}
          </select>
        </div>

        <div class="field">
          <label>WIR No.</label>
          <input id="wrNo">
        </div>

        <div class="field">
          <label>Line No.</label>
          <input id="wrLine">
        </div>

        <div class="field">
          <label>Spool No.</label>
          <input id="wrSpool">
        </div>

        <div class="field">
          <label>Joint No.</label>
          <input id="wrJoint">
        </div>

        <div class="field">
          <label>Welder No.</label>
          <input id="wrWelder">
        </div>

        <div class="field">
          <label>RT Result</label>
          <input id="wrRt">
        </div>

        <div class="field">
          <label>Status</label>

          <select id="wrStatus">
            <option>작성중</option>
            <option>검토중</option>
            <option>승인</option>
          </select>
        </div>

      </div>

      <button
        class="btn primary"
        onclick="saveWir()">

        WIR 저장

      </button>

    </div>

    <div
      class="panel"
      id="wrTable">
    </div>
    `
  );
}

async function saveWir() {

  await API.addWir({

    project_id:
      wrProject.value || null,

    wir_no:
      wrNo.value,

    line_no:
      wrLine.value,

    spool_no:
      wrSpool.value,

    joint_no:
      wrJoint.value,

    welder_no:
      wrWelder.value,

    rt_result:
      wrRt.value,

    status:
      wrStatus.value

  });

  await show("wir");
}


/* =========================
   MATERIAL
========================= */

function materialPage() {

  return (
    h(
      "자재관리",
      "자재 데이터를 D1에 실제 저장합니다."
    ) +

    `
    <div class="panel">

      <div class="grid4">

        <div class="field">
          <label>프로젝트</label>

          <select id="mtProject">
            ${projectOptions()}
          </select>
        </div>

        <div class="field">
          <label>품목</label>
          <input id="mtItem">
        </div>

        <div class="field">
          <label>부재번호</label>
          <input id="mtNo">
        </div>

        <div class="field">
          <label>규격</label>
          <input id="mtSpec">
        </div>

        <div class="field">
          <label>수량</label>
          <input
            id="mtQty"
            type="number">
        </div>

        <div class="field">
          <label>상태</label>
          <input
            id="mtStatus"
            value="입고">
        </div>

        <div class="field">
          <label>입고일</label>
          <input
            id="mtDate"
            type="date">
        </div>

      </div>

      <button
        class="btn primary"
        onclick="saveMaterial()">

        자재 저장

      </button>

    </div>

    <div
      class="panel"
      id="mtTable">
    </div>
    `
  );
}

async function saveMaterial() {

  await API.addMaterial({

    project_id:
      mtProject.value || null,

    item_name:
      mtItem.value,

    item_no:
      mtNo.value,

    specification:
      mtSpec.value,

    quantity:
      Number(mtQty.value || 0),

    status:
      mtStatus.value,

    received_date:
      mtDate.value
  });

  await show("material");
}


/* =========================
   PRODUCTIVITY
========================= */

function prodPage() {

  return (
    h(
      "생산성관리",
      "인원 · 실적 · 생산성 데이터를 D1에 저장합니다."
    ) +

    `
    <div class="panel">

      <div class="grid4">

        <div class="field">
          <label>프로젝트</label>

          <select id="pdProject">
            ${projectOptions()}
          </select>
        </div>

        <div class="field">
          <label>작업일</label>

          <input
            id="pdDate"
            type="date">
        </div>

        <div class="field">
          <label>인원</label>

          <input
            id="pdMan"
            type="number">
        </div>

        <div class="field">
          <label>실적</label>

          <input
            id="pdQty"
            type="number">
        </div>

        <div class="field">
          <label>비고</label>
          <input id="pdRemark">
        </div>

      </div>

      <button
        class="btn primary"
        onclick="saveProd()">

        생산성 저장

      </button>

    </div>

    <div
      class="panel"
      id="pdTable">
    </div>
    `
  );
}

async function saveProd() {

  await API.addProductivity({

    project_id:
      pdProject.value || null,

    work_date:
      pdDate.value,

    manpower:
      Number(pdMan.value || 0),

    work_qty:
      Number(pdQty.value || 0),

    remark:
      pdRemark.value
  });

  await show("prod");
}


/* =========================
   PROGRESS
========================= */

function progressPage() {

  return (
    h(
      "공정률",
      "계획 대비 실적 데이터를 D1에 저장합니다."
    ) +

    `
    <div class="panel">

      <div class="grid4">

        <div class="field">
          <label>프로젝트</label>

          <select id="pgProject">
            ${projectOptions()}
          </select>
        </div>

        <div class="field">
          <label>공종</label>
          <input id="pgItem">
        </div>

        <div class="field">
          <label>계획 %</label>

          <input
            id="pgPlan"
            type="number">
        </div>

        <div class="field">
          <label>실적 %</label>

          <input
            id="pgActual"
            type="number">
        </div>

        <div class="field">
          <label>기준일</label>

          <input
            id="pgDate"
            type="date">
        </div>

      </div>

      <button
        class="btn primary"
        onclick="saveProgress()">

        공정률 저장

      </button>

    </div>

    <div
      class="panel"
      id="pgTable">
    </div>
    `
  );
}

async function saveProgress() {

  await API.addProgress({

    project_id:
      pgProject.value || null,

    category:
      pgItem.value,

    planned:
      Number(pgPlan.value || 0),

    actual:
      Number(pgActual.value || 0),

    record_date:
      pgDate.value
  });

  await show("progress");
}


/* =========================
   PUNCH / NCR
========================= */

function punchPage() {

  return (
    h(
      "Punch / NCR",
      "부적합 데이터를 D1에 저장합니다."
    ) +

    `
    <div class="panel">

      <div class="grid4">

        <div class="field">
          <label>프로젝트</label>

          <select id="pnProject">
            ${projectOptions()}
          </select>
        </div>

        <div class="field">
          <label>번호</label>
          <input id="pnNo">
        </div>

        <div class="field">
          <label>구분</label>

          <select id="pnType">
            <option>Punch</option>
            <option>NCR</option>
          </select>
        </div>

        <div class="field">
          <label>상태</label>

          <select id="pnStatus">
            <option>OPEN</option>
            <option>ACTION</option>
            <option>CLOSE</option>
          </select>
        </div>

        <div
          class="field"
          style="grid-column:span 3">

          <label>내용</label>
          <input id="pnDesc">
        </div>

        <div class="field">
          <label>담당자</label>
          <input id="pnOwner">
        </div>

      </div>

      <button
        class="btn primary"
        onclick="savePunch()">

        Punch/NCR 저장

      </button>

    </div>

    <div
      class="panel"
      id="pnTable">
    </div>
    `
  );
}

async function savePunch() {

  await API.addPunch({

    project_id:
      pnProject.value || null,

    type:
      pnType.value,

    item_no:
      pnNo.value,

    description:
      pnDesc.value,

    owner:
      pnOwner.value,

    status:
      pnStatus.value
  });

  await show("punch");
}


/* =========================
   WELD INSPECTION
========================= */

function weldPage() {

  return (
    h(
      "용접검사 AI",
      "현재는 AI API 연결 전이며 검사 결과는 D1에 저장됩니다."
    ) +

    `
    <div class="grid2">

      <div class="panel">

        <h3>검사정보</h3>

        <div class="field">
          <label>프로젝트</label>

          <select id="wiProject">
            ${projectOptions()}
          </select>
        </div>

        <div class="field">
          <label>Joint No.</label>
          <input id="wiJoint">
        </div>

        <div class="field">
          <label>종합판정</label>

          <select id="wiOverall">
            <option>확인 필요</option>
            <option>OK</option>
            <option>WARNING</option>
            <option>NG</option>
          </select>
        </div>

        <div class="field">
          <label>원인</label>
          <input id="wiCause">
        </div>

        <div class="field">
          <label>조치</label>
          <input id="wiAction">
        </div>

        <button
          class="btn primary"
          onclick="saveInspection()">

          검사결과 저장

        </button>

      </div>

      <div class="panel">

        <h3>엔진 상태</h3>

        ${row(
          "AI Vision",
          "연결 예정",
          "warn"
        )}

        ${row(
          "D1 DB",
          "연결",
          "ok"
        )}

        ${row(
          "R2 파일저장",
          "보류",
          "info"
        )}

      </div>

    </div>

    <div
      class="panel"
      id="wiTable">
    </div>
    `
  );
}

async function saveInspection() {

  await API.addInspection({

    project_id:
      wiProject.value || null,

    joint_no:
      wiJoint.value,

    overall:
      wiOverall.value,

    cause:
      wiCause.value,

    action:
      wiAction.value,

    quality_score:
      0
  });

  await show("weld");
}


/* =========================
   DRAWING / PHOTO
========================= */

function drawingPage() {

  return (
    h(
      "도면 AI",
      "R2 활성화 후 실제 도면 파일 저장 및 AI 분석을 연결합니다."
    ) +

    `
    <div class="panel">

      ${row(
        "도면 메타데이터",
        "준비",
        "ok"
      )}

      ${row(
        "R2 파일 저장",
        "미활성화",
        "warn"
      )}

      ${row(
        "AI 도면 분석",
        "API 연결 예정",
        "info"
      )}

    </div>
    `
  );
}

function photosPage() {

  return (
    h(
      "사진대지",
      "R2 활성화 후 실제 사진 저장을 연결합니다."
    ) +

    `
    <div class="panel">

      ${row(
        "사진대지 UI",
        "준비",
        "ok"
      )}

      ${row(
        "R2 사진 저장",
        "미활성화",
        "warn"
      )}

    </div>
    `
  );
}


/* =========================
   REPORT
========================= */

function reportPage() {

  return (
    h(
      "보고서",
      "D1에 저장된 품질 데이터를 통합 집계합니다."
    ) +

    `
    <div class="grid4">

      ${k(
        "프로젝트",
        CACHE.dashboard.projects || 0
      )}

      ${k(
        "FIELD WELD",
        CACHE.dashboard.field_welds || 0
      )}

      ${k(
        "WIR",
        CACHE.dashboard.wirs || 0
      )}

      ${k(
        "OPEN PUNCH",
        CACHE.dashboard.open_punch || 0,
        "warn"
      )}

    </div>
    `
  );
}


/* =========================
   ADMIN
========================= */

function adminPage() {

  return (
    h(
      "관리자",
      "QCAI 엔진 연결 상태"
    ) +

    `
    <div class="grid2">

      <div class="panel">

        <h3>시스템</h3>

        ${row(
          "Web UI",
          "정상",
          "ok"
        )}

        ${row(
          "Worker API",
          "연결",
          "ok"
        )}

        ${row(
          "D1 DB",
          "연결",
          "ok"
        )}

        ${row(
          "R2",
          "보류",
          "warn"
        )}

      </div>

      <div class="panel">

        <h3>환경</h3>

        ${row(
          "Domain",
          "qcaii.store",
          "info"
        )}

        ${row(
          "Engine",
          "QCAI v1.2",
          "ok"
        )}

      </div>

    </div>
    `
  );
}


/* =========================
   TABLE RENDER
========================= */

function renderTables(id) {

  if (id === "project") {

    setForm(
      "pjTable",
      tbl(
        CACHE.projects,
        [
          ["name", "Project"],
          ["client", "Client"],
          ["site", "Site"],
          ["status", "Status"],
          ["created_at", "등록"]
        ]
      )
    );
  }

  if (id === "field") {

    setForm(
      "fwTable",
      tbl(
        CACHE.field,
        [
          ["project_name", "Project"],
          ["line_no", "Line"],
          ["spool_no", "Spool"],
          ["joint_no", "Joint"],
          ["size", "Size"],
          ["welder_no", "Welder"],
          ["status", "Status"]
        ]
      )
    );
  }

  if (id === "wir") {

    setForm(
      "wrTable",
      tbl(
        CACHE.wir,
        [
          ["project_name", "Project"],
          ["wir_no", "WIR"],
          ["line_no", "Line"],
          ["spool_no", "Spool"],
          ["joint_no", "Joint"],
          ["welder_no", "Welder"],
          ["rt_result", "RT"],
          ["status", "Status"]
        ]
      )
    );
  }

  if (id === "material") {

    setForm(
      "mtTable",
      tbl(
        CACHE.material,
        [
          ["item_name", "Item"],
          ["item_no", "No."],
          ["specification", "Spec"],
          ["quantity", "Qty"],
          ["status", "Status"],
          ["received_date", "Date"]
        ]
      )
    );
  }

  if (id === "prod") {

    setForm(
      "pdTable",
      tbl(
        CACHE.prod,
        [
          ["work_date", "Date"],
          ["manpower", "Manpower"],
          ["work_qty", "Qty"],
          ["productivity", "Productivity"],
          ["remark", "Remark"]
        ]
      )
    );
  }

  if (id === "progress") {

    setForm(
      "pgTable",
      tbl(
        CACHE.progress,
        [
          ["category", "Work"],
          ["planned", "Plan %"],
          ["actual", "Actual %"],
          ["record_date", "Date"]
        ]
      )
    );
  }

  if (id === "punch") {

    setForm(
      "pnTable",
      tbl(
        CACHE.punch,
        [
          ["type", "Type"],
          ["item_no", "No."],
          ["description", "Description"],
          ["owner", "Owner"],
          ["status", "Status"]
        ]
      )
    );
  }

  if (id === "weld") {

    setForm(
      "wiTable",
      tbl(
        CACHE.weld,
        [
          ["project_name", "Project"],
          ["joint_no", "Joint"],
          ["overall", "Result"],
          ["created_at", "Date"]
        ]
      )
    );
  }
}


/* =========================
   MAIN RENDER
========================= */

async function show(id) {

  try {

    await refresh();

    document
      .querySelectorAll(".menu button")
      .forEach(btn => {

        btn.classList.toggle(
          "active",
          btn.dataset.id === id
        );

      });

    const found =
      items.find(x => x[0] === id);

    title.textContent =
      found
        ? found[1].replace(/^.. /, "")
        : "Dashboard";

    const c =
      document.getElementById("content");

    if (id === "project") {

      c.innerHTML =
        projectPage();

    } else if (id === "drawing") {

      c.innerHTML =
        drawingPage();

    } else if (id === "field") {

      c.innerHTML =
        fieldPage();

    } else if (id === "wir") {

      c.innerHTML =
        wirPage();

    } else if (id === "weld") {

      c.innerHTML =
        weldPage();

    } else if (id === "material") {

      c.innerHTML =
        materialPage();

    } else if (id === "prod") {

      c.innerHTML =
        prodPage();

    } else if (id === "progress") {

      c.innerHTML =
        progressPage();

    } else if (id === "photos") {

      c.innerHTML =
        photosPage();

    } else if (id === "punch") {

      c.innerHTML =
        punchPage();

    } else if (id === "report") {

      c.innerHTML =
        reportPage();

    } else if (id === "admin") {

      c.innerHTML =
        adminPage();

    } else {

      c.innerHTML =

        h(
          "Project Quality Dashboard",
          "Cloudflare D1 실데이터 기준 현황"
        )

        +

        `
        <div class="grid4">

          ${k(
            "프로젝트",
            CACHE.dashboard.projects || 0
          )}

          ${k(
            "FIELD WELD",
            CACHE.dashboard.field_welds || 0
          )}

          ${k(
            "WIR",
            CACHE.dashboard.wirs || 0
          )}

          ${k(
            "OPEN PUNCH",
            CACHE.dashboard.open_punch || 0,
            "warn"
          )}

        </div>


        <div
          class="grid2"
          style="margin-top:14px">

          <div class="panel">

            <h3>
              프로젝트
            </h3>

            ${tbl(
              CACHE.projects,
              [
                ["name", "Project"],
                ["client", "Client"],
                ["site", "Site"],
                ["status", "Status"]
              ]
            )}

          </div>


          <div class="panel">

            <h3>
              최근 용접검사
            </h3>

            ${tbl(
              CACHE.weld.slice(0, 6),
              [
                ["project_name", "Project"],
                ["joint_no", "Joint"],
                ["overall", "Result"]
              ]
            )}

          </div>

        </div>
        `;
    }

    renderTables(id);

  } catch (err) {

    console.error(
      "QCAI ERROR",
      err
    );

    content.innerHTML =
      h(
        "QCAI Engine 연결 오류",
        "Worker API 또는 D1 연결 상태를 확인하세요."
      )

      +

      `
      <div class="panel">

        <span class="badge ng">
          ERROR
        </span>

        <p>
          ${e(err.message)}
        </p>

      </div>
      `;
  }
}


/* =========================
   BACK BUTTON
========================= */

window.addEventListener(
  "popstate",
  () => {

    if (
      !app.classList.contains("hidden")
    ) {

      show("dash");

    }

  }
);


/* =========================
   INITIAL
========================= */

show("dash");

(function () {

  function getSite() {
    return document.getElementById("site");
  }

  function getApp() {
    return document.getElementById("app");
  }

  function getLogin() {
    return document.getElementById("login");
  }


  /* =======================================================
     메인 페이지용 섹션 자동 생성
  ======================================================= */

  function createMainSections() {

    const site = getSite();

    if (!site) {
      return;
    }


    /* HOME */

    const hero =
      site.querySelector(".portfolio-hero");

    if (hero && !hero.id) {
      hero.id = "home";
    }


    /* SYSTEM SCREEN */

    const wraps =
      site.querySelectorAll(".portfolio-wrap");

    if (
      wraps.length &&
      !document.getElementById("screens")
    ) {
      wraps[0].id = "screens";
    }


    /* QCAI 소개 */

    if (
      !document.getElementById("about")
    ) {

      const section =
        document.createElement("section");

      section.id = "about";
      section.className =
        "portfolio-wrap";

      section.innerHTML = `
        <div class="portfolio-title">
          <h3>QCAI 소개</h3>
          <span>ABOUT QCAI</span>
        </div>

        <div class="panel">
          <h2>
            Semiconductor Construction Quality AI Platform
          </h2>

          <p class="note" style="font-size:15px;line-height:1.9">
            QCAI Professional은 반도체 건설현장의
            도면, FIELD WELD, WIR, 용접검사,
            자재관리, 생산성, 공정률, 사진대지,
            Punch/NCR 및 품질보고서를 하나의
            시스템으로 통합하는 AI 품질관리 플랫폼입니다.
          </p>
        </div>
      `;

      const screens =
        document.getElementById("screens");

      if (screens) {
        screens.before(section);
      } else {
        site.appendChild(section);
      }
    }


    /* 주요기능 */

    if (
      !document.getElementById("features")
    ) {

      const section =
        document.createElement("section");

      section.id = "features";
      section.className =
        "portfolio-wrap";

      section.innerHTML = `
        <div class="portfolio-title">
          <h3>주요기능</h3>
          <span>CORE FEATURES</span>
        </div>

        <div class="screen-grid">

          <div
            class="screen-card"
            onclick="openProduct('drawing')">

            <div class="screen-caption">
              <span class="screen-no">AI</span>

              <div>
                <b>AI 도면분석</b>
                <small>도면 파일 분석 및 데이터 추출</small>
              </div>
            </div>

          </div>


          <div
            class="screen-card"
            onclick="openProduct('field')">

            <div class="screen-caption">
              <span class="screen-no">FW</span>

              <div>
                <b>FIELD WELD</b>
                <small>Joint / Spool / Welder 관리</small>
              </div>
            </div>

          </div>


          <div
            class="screen-card"
            onclick="openProduct('wir')">

            <div class="screen-caption">
              <span class="screen-no">W</span>

              <div>
                <b>WIR 자동작성</b>
                <small>검사요청 데이터 통합 관리</small>
              </div>
            </div>

          </div>


          <div
            class="screen-card"
            onclick="openProduct('weld')">

            <div class="screen-caption">
              <span class="screen-no">QC</span>

              <div>
                <b>용접 AI검사</b>
                <small>사진기반 용접 외관검사</small>
              </div>
            </div>

          </div>


          <div
            class="screen-card"
            onclick="openProduct('progress')">

            <div class="screen-caption">
              <span class="screen-no">%</span>

              <div>
                <b>실시간 공정률</b>
                <small>계획 대비 실적 관리</small>
              </div>
            </div>

          </div>


          <div
            class="screen-card"
            onclick="openProduct('report')">

            <div class="screen-caption">
              <span class="screen-no">R</span>

              <div>
                <b>보고서 자동화</b>
                <small>D1 품질 데이터 통합 집계</small>
              </div>
            </div>

          </div>

        </div>
      `;

      const screens =
        document.getElementById("screens");

      if (screens) {
        screens.before(section);
      } else {
        site.appendChild(section);
      }
    }


    /* AI 품질검사 */

    if (
      !document.getElementById("ai-quality")
    ) {

      const section =
        document.createElement("section");

      section.id = "ai-quality";
      section.className =
        "portfolio-wrap";

      section.innerHTML = `
        <div class="portfolio-title">
          <h3>AI 품질검사</h3>
          <span>AI QUALITY INSPECTION</span>
        </div>

        <div class="grid2">

          <div class="panel">

            <h3>
              용접 AI 외관검사
            </h3>

            <p class="note">
              검사사진 추가 → 미리보기 →
              검사 실행 → 검사결과 저장
            </p>

            <button
              class="btn primary"
              onclick="openProduct('weld')">

              용접 AI검사 시작 →

            </button>

          </div>


          <div class="panel">

            <h3>
              검사 표준
            </h3>

            <div class="row">
              <span>비드</span>
              <span class="badge ok">CHECK</span>
            </div>

            <div class="row">
              <span>언더컷</span>
              <span class="badge ok">CHECK</span>
            </div>

            <div class="row">
              <span>오버랩</span>
              <span class="badge ok">CHECK</span>
            </div>

            <div class="row">
              <span>기공 / 크랙</span>
              <span class="badge ok">CHECK</span>
            </div>

          </div>

        </div>
      `;

      const screens =
        document.getElementById("screens");

      if (screens) {
        screens.before(section);
      } else {
        site.appendChild(section);
      }
    }


    /* 도입문의 */

    if (
      !document.getElementById("contact")
    ) {

      const section =
        document.createElement("section");

      section.id = "contact";
      section.className =
        "portfolio-wrap";

      section.innerHTML = `
        <div class="portfolio-title">
          <h3>도입문의</h3>
          <span>CONTACT</span>
        </div>

        <div class="panel">

          <h3>
            QCAI Professional 도입문의
          </h3>

          <p class="note">
            반도체 건설현장 품질관리 시스템,
            기업용 QCAI 구축 및 현장 적용 문의
          </p>

          <a
            class="btn primary"
            href="mailto:kdd0916@naver.com?subject=QCAI%20Professional%20도입문의">

            이메일 문의 →

          </a>

        </div>
      `;

      site.appendChild(section);
    }


    /* 고객지원 */

    if (
      !document.getElementById("support")
    ) {

      const section =
        document.createElement("section");

      section.id = "support";
      section.className =
        "portfolio-wrap";

      section.innerHTML = `
        <div class="portfolio-title">
          <h3>고객지원</h3>
          <span>SUPPORT</span>
        </div>

        <div class="panel">

          <h3>
            QCAI 고객지원
          </h3>

          <p class="note">
            계정 · 시스템 사용 · 프로젝트 설정 ·
            품질 데이터 관리 · 기술지원 문의
          </p>

          <a
            class="btn ghost"
            href="mailto:kdd0916@naver.com?subject=QCAI%20고객지원">

            고객지원 문의 →

          </a>

        </div>
      `;

      site.appendChild(section);
    }

  }


  /* =======================================================
     메인 페이지 표시
  ======================================================= */

  window.showQCAIHome =
  function () {

    const site =
      getSite();

    const app =
      getApp();

    const login =
      getLogin();


    if (app) {
      app.classList.add(
        "hidden"
      );
    }


    if (login) {
      login.classList.add(
        "hidden"
      );
    }


    if (site) {
      site.classList.remove(
        "hidden"
      );
    }


    history.replaceState(
      {
        qcai: true,
        page: "home"
      },
      "",
      location.pathname
    );


    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });


    setActiveTopMenu(
      "home"
    );

  };


  /* =======================================================
     상단 메뉴 이동
  ======================================================= */

  window.siteNavigate =
  function (sectionId) {

    createMainSections();


    const site =
      getSite();

    const app =
      getApp();

    const login =
      getLogin();


    if (app) {
      app.classList.add(
        "hidden"
      );
    }


    if (login) {
      login.classList.add(
        "hidden"
      );
    }


    if (site) {
      site.classList.remove(
        "hidden"
      );
    }


    if (
      sectionId === "home"
    ) {

      window.showQCAIHome();

      return;
    }


    const target =
      document.getElementById(
        sectionId
      );


    if (target) {

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    }


    setActiveTopMenu(
      sectionId
    );


    history.replaceState(
      {
        qcai: true,
        page: sectionId
      },
      "",
      "#" + sectionId
    );

  };


  /* =======================================================
     상단 active 메뉴
  ======================================================= */

  function setActiveTopMenu(
    section
  ) {

    const links =
      document.querySelectorAll(
        ".site-nav a"
      );


    links.forEach(
      link => {

        link.classList.remove(
          "active"
        );

      }
    );


    const map = {
      home: 0,
      about: 1,
      features: 2,
      "ai-quality": 3,
      screens: 4,
      contact: 5,
      support: 6
    };


    const index =
      map[section];


    if (
      index !== undefined &&
      links[index]
    ) {

      links[index]
        .classList
        .add(
          "active"
        );

    }

  }


  /* =======================================================
     기존 상단 메뉴 강제 연결
  ======================================================= */

  function connectTopNavigation() {

    const links =
      document.querySelectorAll(
        ".site-nav a"
      );


    const sections = [
      "home",
      "about",
      "features",
      "ai-quality",
      "screens",
      "contact",
      "support"
    ];


    links.forEach(
      (link, index) => {

        const target =
          sections[index];


        if (!target) {
          return;
        }


        link.href =
          target === "home"
            ? "#"
            : "#" + target;


        link.onclick =
          function (event) {

            event.preventDefault();

            siteNavigate(
              target
            );

          };

      }
    );

  }


  /* =======================================================
     시스템 내부 홈 버튼 강제 수정
  ======================================================= */

  window.goHome =
  function () {

    showQCAIHome();

  };


  /* =======================================================
     홈 로고 클릭
  ======================================================= */

  function connectLogo() {

    const logo =
      document.querySelector(
        ".site-logo"
      );


    if (!logo) {
      return;
    }


    logo.style.cursor =
      "pointer";


    logo.onclick =
      function () {

        showQCAIHome();

      };

  }


  /* =======================================================
     시스템 화면 카드
  ======================================================= */

  function connectSystemCards() {

    const cards =
      document.querySelectorAll(
        "#screens .screen-card"
      );


    cards.forEach(
      card => {

        card.style.cursor =
          "pointer";

      }
    );

  }


  /* =======================================================
     브라우저 뒤로가기
  ======================================================= */

  window.addEventListener(
    "popstate",
    function () {

      const app =
        getApp();


      if (
        app &&
        !app.classList.contains(
          "hidden"
        )
      ) {

        showQCAIHome();

      }

    }
  );


  /* =======================================================
     START
  ======================================================= */

  function initMainNavigation() {

    createMainSections();

    connectTopNavigation();

    connectLogo();

    connectSystemCards();

  }


  if (
    document.readyState ===
    "loading"
  ) {

    document.addEventListener(
      "DOMContentLoaded",
      initMainNavigation
    );

  } else {

    initMainNavigation();

  }


  console.log(
    "QCAI MAIN NAVIGATION FIX v1.5 READY"
  );

})();
