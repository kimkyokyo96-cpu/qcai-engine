const QCAI = {
  version: "2.0",
  domain: "qcaii.store",
  pendingPage: "dash",

  cache: {
    projects: [],
    field: [],
    wir: [],
    weld: [],
    materials: [],
    productivity: [],
    progress: [],
    punch: [],
    dashboard: {}
  },

  files: {
    drawing: null,
    weld: null,
    photos: [],
    field: null,
    wir: null,
    material: null
  }
};


/* =========================================================
   DOM HELPERS
========================================================= */

function el(id) {
  return document.getElementById(id);
}

function siteEl() {
  return el("site");
}

function appEl() {
  return el("app");
}

function loginEl() {
  return el("login");
}

function contentEl() {
  return el("content");
}


/* =========================================================
   HTML ESCAPE
========================================================= */

function esc(value) {

  return String(value ?? "")
    .replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));

}


/* =========================================================
   API
========================================================= */

const API = {

  async request(path, options = {}) {

    const config = {
      credentials: "same-origin",
      ...options
    };

    if (!(options.body instanceof FormData)) {

      config.headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
      };

    }

    const response =
      await fetch(path, config);


    const contentType =
      response.headers.get("content-type") || "";


    let data;

    if (contentType.includes("application/json")) {

      data = await response.json();

    } else {

      data = await response.text();

    }


    if (!response.ok) {

      const message =
        data?.error ||
        data?.message ||
        `HTTP ${response.status}`;


      const error =
        new Error(message);

      error.status =
        response.status;

      throw error;
    }


    return data;
  },


  health() {
    return this.request("/api/health");
  },

  session() {
    return this.request("/api/auth/me");
  },

  login(username, password) {

    return this.request(
      "/api/auth/login",
      {
        method: "POST",

        body:
          JSON.stringify({
            username,
            password
          })
      }
    );
  },

  logout() {

    return this.request(
      "/api/auth/logout",
      {
        method: "POST"
      }
    );
  },


  dashboard() {
    return this.request("/api/dashboard");
  },


  projects() {
    return this.request("/api/projects");
  },

  addProject(data) {

    return this.request(
      "/api/projects",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  },


  fieldWelds() {
    return this.request("/api/field-welds");
  },

  addFieldWeld(data) {

    return this.request(
      "/api/field-welds",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  },


  wirs() {
    return this.request("/api/wirs");
  },

  addWir(data) {

    return this.request(
      "/api/wirs",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  },


  inspections() {
    return this.request("/api/inspections");
  },

  addInspection(data) {

    return this.request(
      "/api/inspections",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  },


  materials() {
    return this.request("/api/materials");
  },

  addMaterial(data) {

    return this.request(
      "/api/materials",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  },


  productivity() {
    return this.request("/api/productivity");
  },

  addProductivity(data) {

    return this.request(
      "/api/productivity",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  },


  progress() {
    return this.request("/api/progress");
  },

  addProgress(data) {

    return this.request(
      "/api/progress",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  },


  punch() {
    return this.request("/api/punch");
  },

  addPunch(data) {

    return this.request(
      "/api/punch",
      {
        method: "POST",
        body: JSON.stringify(data)
      }
    );
  }

};


window.QCAI_API = API;


/* =========================================================
   UI HELPERS
========================================================= */

function pageHead(title, description) {

  return `
    <div class="pagehead">

      <div>
        <h1>${esc(title)}</h1>
        <p>${esc(description)}</p>
      </div>

      <span class="badge info">
        Y1 FAB · F02
      </span>

    </div>
  `;
}


function badgeRow(label, value, type = "ok") {

  return `
    <div class="row">

      <span>
        ${esc(label)}
      </span>

      <span class="badge ${type}">
        ${esc(value)}
      </span>

    </div>
  `;
}


function kpi(label, value, type = "ok") {

  return `
    <div class="card kpi">

      <small>
        ${esc(label)}
      </small>

      <b>
        ${esc(value)}
      </b>

      <span class="badge ${type}">
        LIVE
      </span>

    </div>
  `;
}


function table(rows, columns) {

  if (!rows || rows.length === 0) {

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
          ${columns.map(col =>
            `<th>${esc(col[1])}</th>`
          ).join("")}
        </tr>

        ${rows.map(row => `

          <tr>

            ${columns.map(col => `

              <td>
                ${esc(row[col[0]])}
              </td>

            `).join("")}

          </tr>

        `).join("")}

      </table>

    </div>
  `;
}


function projectOptions() {

  const projects =
    QCAI.cache.projects;


  if (!projects.length) {

    return `
      <option value="">
        프로젝트 먼저 등록
      </option>
    `;
  }


  return projects
    .map(project => `

      <option value="${project.id}">
        ${esc(project.name)}
      </option>

    `)
    .join("");
}


/* =========================================================
   FILE HELPERS
========================================================= */

function fileSize(bytes) {

  const n =
    Number(bytes || 0);


  if (n < 1024) {
    return `${n} B`;
  }

  if (n < 1024 * 1024) {
    return `${(n / 1024).toFixed(1)} KB`;
  }

  return `${(
    n /
    (1024 * 1024)
  ).toFixed(1)} MB`;
}


function fileInfo(file) {

  if (!file) {

    return `
      <p class="note">
        선택된 파일이 없습니다.
      </p>
    `;
  }


  return `

    ${badgeRow(
      "파일명",
      file.name,
      "ok"
    )}

    ${badgeRow(
      "크기",
      fileSize(file.size),
      "info"
    )}

  `;
}


function imagePreview(file) {

  if (!file) {
    return "";
  }


  const url =
    URL.createObjectURL(file);


  return `
    <img
      src="${url}"
      style="
        width:100%;
        max-height:430px;
        object-fit:contain;
        background:#07131f;
        border:1px solid #29435b;
        border-radius:12px;
      "
    >
  `;
}


/* =========================================================
   DATA REFRESH
========================================================= */

async function refreshData() {

  const results =
    await Promise.all([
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


  QCAI.cache.projects =
    results[0].data || [];

  QCAI.cache.field =
    results[1].data || [];

  QCAI.cache.wir =
    results[2].data || [];

  QCAI.cache.weld =
    results[3].data || [];

  QCAI.cache.materials =
    results[4].data || [];

  QCAI.cache.productivity =
    results[5].data || [];

  QCAI.cache.progress =
    results[6].data || [];

  QCAI.cache.punch =
    results[7].data || [];

  QCAI.cache.dashboard =
    results[8].data || {};

}


/* =========================================================
   MAIN TOP NAVIGATION
========================================================= */

function createPublicSections() {

  const site =
    siteEl();


  if (!site) {
    return;
  }


  const hero =
    site.querySelector(
      ".portfolio-hero"
    );


  if (hero) {
    hero.id = "home";
  }


  const system =
    site.querySelector(
      ".portfolio-wrap"
    );


  if (system) {
    system.id = "screens";
  }


  function addSection(
    id,
    title,
    subtitle,
    html
  ) {

    if (el(id)) {
      return;
    }


    const section =
      document.createElement(
        "section"
      );


    section.id =
      id;

    section.className =
      "portfolio-wrap";


    section.innerHTML = `

      <div class="portfolio-title">

        <h3>
          ${title}
        </h3>

        <span>
          ${subtitle}
        </span>

      </div>

      ${html}
    `;


    if (
      system &&
      id !== "contact" &&
      id !== "support"
    ) {

      system.before(section);

    } else {

      site.appendChild(section);

    }

  }


  addSection(
    "about",
    "QCAI 소개",
    "ABOUT QCAI",
    `
      <div class="panel">

        <h2>
          QCAI Professional
        </h2>

        <p class="note"
           style="
             font-size:15px;
             line-height:1.9
           ">

          반도체 건설현장의
          도면, FIELD WELD,
          WIR, 용접검사,
          자재, 공정률,
          Punch/NCR 및
          품질보고서를
          하나의 시스템으로
          통합 관리합니다.

        </p>

      </div>
    `
  );


  addSection(
    "features",
    "주요기능",
    "CORE FEATURES",
    `
      <div class="screen-grid">

        ${publicFeature(
          "drawing",
          "AI",
          "AI 도면분석",
          "PDF / DWG / DXF"
        )}

        ${publicFeature(
          "field",
          "FW",
          "FIELD WELD",
          "Joint / Spool 관리"
        )}

        ${publicFeature(
          "wir",
          "W",
          "WIR 자동작성",
          "검사요청 데이터"
        )}

        ${publicFeature(
          "weld",
          "QC",
          "용접 AI검사",
          "사진 기반 검사"
        )}

        ${publicFeature(
          "progress",
          "%",
          "실시간 공정률",
          "계획 대비 실적"
        )}

        ${publicFeature(
          "report",
          "R",
          "보고서",
          "품질 데이터 집계"
        )}

      </div>
    `
  );


  addSection(
    "ai-quality",
    "AI 품질검사",
    "AI INSPECTION",
    `
      <div class="grid2">

        <div class="panel">

          <h3>
            용접검사
          </h3>

          <p class="note">

            사진 추가 →
            미리보기 →
            검사 →
            판정 →
            D1 저장

          </p>

          <button
            class="btn primary"
            onclick="openProduct('weld')">

            용접검사 시작 →

          </button>

        </div>


        <div class="panel">

          ${badgeRow(
            "비드",
            "검사",
            "ok"
          )}

          ${badgeRow(
            "언더컷",
            "검사",
            "ok"
          )}

          ${badgeRow(
            "오버랩",
            "검사",
            "ok"
          )}

          ${badgeRow(
            "기공 / 크랙",
            "검사",
            "ok"
          )}

        </div>

      </div>
    `
  );


  addSection(
    "contact",
    "도입문의",
    "CONTACT",
    `
      <div class="panel">

        <h3>
          QCAI 도입문의
        </h3>

        <a
          class="btn primary"
          href="mailto:kdd0916@naver.com?subject=QCAI%20Professional%20도입문의">

          이메일 문의 →

        </a>

      </div>
    `
  );


  addSection(
    "support",
    "고객지원",
    "SUPPORT",
    `
      <div class="panel">

        <h3>
          QCAI 고객지원
        </h3>

        <a
          class="btn ghost"
          href="mailto:kdd0916@naver.com?subject=QCAI%20고객지원">

          고객지원 →

        </a>

      </div>
    `
  );

}


function publicFeature(
  page,
  number,
  title,
  description
) {

  return `

    <div
      class="screen-card"
      onclick="openProduct('${page}')">

      <div class="screen-caption">

        <span class="screen-no">
          ${number}
        </span>

        <div>

          <b>
            ${title}
          </b>

          <small>
            ${description}
          </small>

        </div>

      </div>

    </div>
  `;
}


function showPublicSite() {

  appEl()
    ?.classList
    .add("hidden");


  loginEl()
    ?.classList
    .add("hidden");


  siteEl()
    ?.classList
    .remove("hidden");

}


function goSection(id) {

  showPublicSite();

  createPublicSections();


  if (id === "home") {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    return;
  }


  el(id)
    ?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

}


function connectTopNav() {

  const nav =
    document.querySelectorAll(
      ".site-nav a"
    );


  const routes = [
    "home",
    "about",
    "features",
    "ai-quality",
    "screens",
    "contact",
    "support"
  ];


  nav.forEach(
    (link, index) => {

      const route =
        routes[index];


      if (!route) {
        return;
      }


      link.href =
        route === "home"
          ? "#"
          : `#${route}`;


      link.onclick =
        event => {

          event.preventDefault();

          goSection(route);

      };

    }
  );

}


/* =========================================================
   LOGIN
========================================================= */

window.openLogin =
function () {

  loginEl()
    ?.classList
    .remove("hidden");

};


window.closeLogin =
function () {

  loginEl()
    ?.classList
    .add("hidden");

};


window.openProduct =
function (page = "dash") {

  const aliases = {

    dashboard:
      "dash",

    inventory:
      "material",

    productivity:
      "prod",

    photo:
      "photos"

  };


  QCAI.pendingPage =
    aliases[page] ||
    page ||
    "dash";


  openLogin();

};


window.doLogin =
async function () {

  const username =
    el("uid")
      ?.value
      .trim() || "";


  const password =
    el("pw")
      ?.value || "";


  if (!username || !password) {

    alert(
      "아이디와 비밀번호를 입력하세요."
    );

    return;
  }


  try {

    await API.login(
      username,
      password
    );


    loginEl()
      ?.classList
      .add("hidden");


    siteEl()
      ?.classList
      .add("hidden");


    appEl()
      ?.classList
      .remove("hidden");


    await show(
      QCAI.pendingPage
    );


  } catch (error) {

    alert(
      error.message ||
      "로그인 실패"
    );

  }

};


window.logout =
async function () {

  try {

    await API.logout();

  } catch (error) {

    console.error(error);

  }


  showPublicSite();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

};


window.goHome =
function () {

  showPublicSite();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

};


/* =========================================================
   SIDEBAR MENU
========================================================= */

const menuItems = [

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


function buildMenu() {

  const menu =
    el("menu");


  if (!menu) {
    return;
  }


  menu.innerHTML =
    "";


  menuItems.forEach(
    item => {

      const button =
        document.createElement(
          "button"
        );


      button.dataset.id =
        item[0];

      button.textContent =
        item[1];


      button.onclick =
        () =>
          show(item[0]);


      menu.appendChild(
        button
      );

    }
  );

}


/* =========================================================
   DASHBOARD
========================================================= */

function dashboardPage() {

  const d =
    QCAI.cache.dashboard;


  return `

    ${pageHead(
      "Project Quality Dashboard",
      "Cloudflare D1 실데이터 기준 현황"
    )}


    <div class="grid4">

      ${kpi(
        "프로젝트",
        d.projects || 0
      )}

      ${kpi(
        "FIELD WELD",
        d.field_welds || 0
      )}

      ${kpi(
        "WIR",
        d.wirs || 0
      )}

      ${kpi(
        "OPEN PUNCH",
        d.open_punch || 0,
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

        ${table(
          QCAI.cache.projects,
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

        ${table(
          QCAI.cache.weld.slice(0, 8),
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


/* =========================================================
   PROJECT
========================================================= */

function projectPage() {

  return `

    ${pageHead(
      "프로젝트 관리",
      "프로젝트 기준정보를 D1에 저장합니다."
    )}


    <div class="panel">

      <div class="grid4">

        <div class="field">

          <label>
            프로젝트명
          </label>

          <input id="pjName">

        </div>


        <div class="field">

          <label>
            고객사
          </label>

          <input id="pjClient">

        </div>


        <div class="field">

          <label>
            현장
          </label>

          <input id="pjSite">

        </div>


        <div class="field">

          <label>
            상태
          </label>

          <input
            id="pjStatus"
            value="진행중">

        </div>

      </div>


      <button
        class="btn primary"
        onclick="saveProject()">

        프로젝트 저장

      </button>

    </div>


    <div class="panel">

      ${table(
        QCAI.cache.projects,
        [
          ["name", "Project"],
          ["client", "Client"],
          ["site", "Site"],
          ["status", "Status"],
          ["created_at", "등록"]
        ]
      )}

    </div>
  `;
}


window.saveProject =
async function () {

  const name =
    el("pjName")
      ?.value
      .trim();


  if (!name) {

    alert(
      "프로젝트명을 입력하세요."
    );

    return;
  }


  await API.addProject({

    name,

    client:
      el("pjClient")
        ?.value || "",

    site:
      el("pjSite")
        ?.value || "",

    status:
      el("pjStatus")
        ?.value || "진행중"

  });


  await show("project");

};


/* =========================================================
   DRAWING
========================================================= */

function drawingPage() {

  return `

    ${pageHead(
      "도면 AI",
      "PDF / DWG / DXF 파일을 선택합니다."
    )}


    <div class="panel">

      <div class="grid4">

        <div class="field">

          <label>
            프로젝트
          </label>

          <select id="drProject">
            ${projectOptions()}
          </select>

        </div>


        <div class="field">

          <label>
            Drawing No.
          </label>

          <input id="drNo">

        </div>


        <div class="field">

          <label>
            REV
          </label>

          <input id="drRev">

        </div>


        <div class="field">

          <label>
            도면 파일
          </label>

          <input
            type="file"
            id="drFile"
            accept=".pdf,.dwg,.dxf,.xlsx,.xls,image/*"
            onchange="previewDrawing(this)">

        </div>

      </div>

    </div>


    <div class="panel">

      <h3>
        선택 파일
      </h3>

      <div id="drawingPreview">

        <p class="note">
          도면 파일을 선택하세요.
        </p>

      </div>

    </div>


    <div class="panel">

      ${badgeRow(
        "파일선택",
        "사용 가능",
        "ok"
      )}

      ${badgeRow(
        "AI 도면분석",
        "연결 예정",
        "warn"
      )}

      ${badgeRow(
        "원본 영구저장",
        "R2 활성화 후",
        "info"
      )}

    </div>
  `;
}


window.previewDrawing =
function (input) {

  const file =
    input.files?.[0];


  QCAI.files.drawing =
    file || null;


  const box =
    el("drawingPreview");


  if (!box) {
    return;
  }


  box.innerHTML =
    fileInfo(file);


  if (
    file &&
    file.type.startsWith("image/")
  ) {

    box.innerHTML +=
      imagePreview(file);

  }

};


/* =========================================================
   FIELD WELD
========================================================= */

function fieldPage() {

  return `

    ${pageHead(
      "FIELD WELD",
      "Joint / Spool / Welder 관리"
    )}


    <div class="panel">

      <div class="grid4">

        ${projectSelect("fwProject")}

        ${inputField(
          "Line No.",
          "fwLine"
        )}

        ${inputField(
          "Spool No.",
          "fwSpool"
        )}

        ${inputField(
          "Joint No.",
          "fwJoint"
        )}

        ${inputField(
          "Size",
          "fwSize"
        )}

        ${inputField(
          "Welder No.",
          "fwWelder"
        )}

        ${dateField(
          "Welding Date",
          "fwDate"
        )}


        <div class="field">

          <label>
            Status
          </label>

          <select id="fwStatus">

            <option>대기</option>
            <option>검사중</option>
            <option>완료</option>

          </select>

        </div>

      </div>


      <button
        class="btn primary"
        onclick="saveField()">

        FIELD WELD 저장

      </button>

    </div>


    <div class="panel">

      ${table(
        QCAI.cache.field,
        [
          ["project_name", "Project"],
          ["line_no", "Line"],
          ["spool_no", "Spool"],
          ["joint_no", "Joint"],
          ["size", "Size"],
          ["welder_no", "Welder"],
          ["status", "Status"]
        ]
      )}

    </div>
  `;
}


window.saveField =
async function () {

  const joint =
    el("fwJoint")
      ?.value
      .trim();


  if (!joint) {

    alert(
      "Joint No.를 입력하세요."
    );

    return;
  }


  await API.addFieldWeld({

    project_id:
      el("fwProject")
        ?.value || null,

    line_no:
      el("fwLine")
        ?.value || "",

    spool_no:
      el("fwSpool")
        ?.value || "",

    joint_no:
      joint,

    size:
      el("fwSize")
        ?.value || "",

    welder_no:
      el("fwWelder")
        ?.value || "",

    weld_date:
      el("fwDate")
        ?.value || "",

    status:
      el("fwStatus")
        ?.value || "대기"

  });


  await show("field");

};


/* =========================================================
   WIR
========================================================= */

function wirPage() {

  return `

    ${pageHead(
      "WIR 자동작성",
      "WIR 데이터를 D1에 저장합니다."
    )}


    <div class="panel">

      <div class="grid4">

        ${projectSelect("wrProject")}

        ${inputField(
          "WIR No.",
          "wrNo"
        )}

        ${inputField(
          "Line No.",
          "wrLine"
        )}

        ${inputField(
          "Spool No.",
          "wrSpool"
        )}

        ${inputField(
          "Joint No.",
          "wrJoint"
        )}

        ${inputField(
          "Welder No.",
          "wrWelder"
        )}

        ${inputField(
          "RT Result",
          "wrRt"
        )}


        <div class="field">

          <label>
            Status
          </label>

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


    <div class="panel">

      ${table(
        QCAI.cache.wir,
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
      )}

    </div>
  `;
}


window.saveWir =
async function () {

  await API.addWir({

    project_id:
      el("wrProject")
        ?.value || null,

    wir_no:
      el("wrNo")
        ?.value || "",

    line_no:
      el("wrLine")
        ?.value || "",

    spool_no:
      el("wrSpool")
        ?.value || "",

    joint_no:
      el("wrJoint")
        ?.value || "",

    welder_no:
      el("wrWelder")
        ?.value || "",

    rt_result:
      el("wrRt")
        ?.value || "",

    status:
      el("wrStatus")
        ?.value || "작성중"

  });


  await show("wir");

};


/* =========================================================
   WELD INSPECTION
========================================================= */

function weldPage() {

  return `

    ${pageHead(
      "용접검사 AI",
      "사진 → 미리보기 → 검사 → D1 저장"
    )}


    <div class="grid2">


      <div class="panel">

        <h3>
          ① 검사사진
        </h3>

        ${projectSelect(
          "wiProject"
        )}

        ${inputField(
          "Joint No.",
          "wiJoint"
        )}


        <div class="field">

          <label>
            검사사진
          </label>

          <input
            type="file"
            id="wiPhoto"
            accept="image/*"
            onchange="previewWeld(this)">

        </div>


        <div id="weldPreview">

          <p class="note">
            사진을 선택하세요.
          </p>

        </div>


        <button
          class="btn primary"
          style="
            width:100%;
            margin-top:12px
          "
          onclick="runInspection()">

          검사 실행

        </button>

      </div>


      <div class="panel">

        <h3>
          검사결과 저장
        </h3>


        <div class="field">

          <label>
            종합판정
          </label>

          <select id="wiOverall">

            <option>확인 필요</option>
            <option>OK</option>
            <option>WARNING</option>
            <option>NG</option>

          </select>

        </div>


        ${inputField(
          "불량 원인",
          "wiCause"
        )}

        ${inputField(
          "조치사항",
          "wiAction"
        )}


        <button
          class="btn primary"
          onclick="saveInspection()">

          검사결과 저장

        </button>


        <div style="margin-top:15px">

          ${badgeRow(
            "사진 미리보기",
            "활성",
            "ok"
          )}

          ${badgeRow(
            "D1 결과저장",
            "활성",
            "ok"
          )}

          ${badgeRow(
            "AI Vision",
            "연결 예정",
            "warn"
          )}

        </div>

      </div>

    </div>


    <div id="inspectionResult">
    </div>


    <div class="panel">

      <h3>
        검사 이력
      </h3>

      ${table(
        QCAI.cache.weld,
        [
          ["project_name", "Project"],
          ["joint_no", "Joint"],
          ["overall", "Result"],
          ["created_at", "Date"]
        ]
      )}

    </div>
  `;
}


window.previewWeld =
function (input) {

  const file =
    input.files?.[0];


  QCAI.files.weld =
    file || null;


  const box =
    el("weldPreview");


  if (!box) {
    return;
  }


  if (!file) {

    box.innerHTML =
      "사진을 선택하세요.";

    return;
  }


  box.innerHTML =

    imagePreview(file)

    +

    `<p class="note">
       ${esc(file.name)}
       ·
       ${fileSize(file.size)}
     </p>`;

};


window.runInspection =
function () {

  if (!QCAI.files.weld) {

    alert(
      "사진을 먼저 선택하세요."
    );

    return;
  }


  el("inspectionResult")
    .innerHTML = `

      <div class="panel">

        <h3>
          ②~⑥ 검사 결과
        </h3>


        <div class="grid2">

          <div>

            ${badgeRow(
              "비드 형상",
              "확인 필요",
              "warn"
            )}

            ${badgeRow(
              "언더컷",
              "확인 필요",
              "warn"
            )}

            ${badgeRow(
              "오버랩",
              "확인 필요",
              "warn"
            )}

            ${badgeRow(
              "기공",
              "확인 필요",
              "warn"
            )}

            ${badgeRow(
              "크랙",
              "확인 필요",
              "warn"
            )}

            ${badgeRow(
              "변색",
              "확인 필요",
              "warn"
            )}

            ${badgeRow(
              "스패터",
              "확인 필요",
              "warn"
            )}

          </div>


          <div>

            ${badgeRow(
              "용입",
              "사진 확인 불가",
              "info"
            )}

            ${badgeRow(
              "Root Gap",
              "현장 확인 필요",
              "info"
            )}

            ${badgeRow(
              "Misalignment",
              "현장 확인 필요",
              "info"
            )}


            <h4>
              종합판정
            </h4>

            <span class="badge warn">
              현장 확인 필요
            </span>


            <h4>
              조치사항
            </h4>

            <p class="note">

              육안 확인 →
              치수 측정 →
              기준 대조 →
              필요 시 보수 →
              재검사

            </p>

          </div>

        </div>

      </div>
    `;

};


window.saveInspection =
async function () {

  const joint =
    el("wiJoint")
      ?.value
      .trim();


  if (!joint) {

    alert(
      "Joint No.를 입력하세요."
    );

    return;
  }


  await API.addInspection({

    project_id:
      el("wiProject")
        ?.value || null,

    joint_no:
      joint,

    file_key:
      QCAI.files.weld
        ?.name || "",

    overall:
      el("wiOverall")
        ?.value ||
      "확인 필요",

    cause:
      el("wiCause")
        ?.value || "",

    action:
      el("wiAction")
        ?.value || "",

    quality_score:
      0

  });


  alert(
    "검사결과가 저장되었습니다."
  );


  await show("weld");

};


/* =========================================================
   MATERIAL
========================================================= */

function materialPage() {

  return `

    ${pageHead(
      "자재관리",
      "Material Traceability"
    )}


    <div class="panel">

      <div class="grid4">

        ${projectSelect(
          "mtProject"
        )}

        ${inputField(
          "품목",
          "mtItem"
        )}

        ${inputField(
          "부재번호",
          "mtNo"
        )}

        ${inputField(
          "규격",
          "mtSpec"
        )}

        ${numberField(
          "수량",
          "mtQty"
        )}

        ${inputField(
          "상태",
          "mtStatus",
          "입고"
        )}

        ${dateField(
          "입고일",
          "mtDate"
        )}

      </div>


      <button
        class="btn primary"
        onclick="saveMaterial()">

        자재 저장

      </button>

    </div>


    <div class="panel">

      ${table(
        QCAI.cache.materials,
        [
          ["item_name", "Item"],
          ["item_no", "No."],
          ["specification", "Spec"],
          ["quantity", "Qty"],
          ["status", "Status"],
          ["received_date", "Date"]
        ]
      )}

    </div>
  `;
}


window.saveMaterial =
async function () {

  await API.addMaterial({

    project_id:
      el("mtProject")
        ?.value || null,

    item_name:
      el("mtItem")
        ?.value || "",

    item_no:
      el("mtNo")
        ?.value || "",

    specification:
      el("mtSpec")
        ?.value || "",

    quantity:
      Number(
        el("mtQty")
          ?.value || 0
      ),

    status:
      el("mtStatus")
        ?.value || "",

    received_date:
      el("mtDate")
        ?.value || ""

  });


  await show("material");

};


/* =========================================================
   PRODUCTIVITY
========================================================= */

function productivityPage() {

  return `

    ${pageHead(
      "생산성관리",
      "인원 대비 시공 실적"
    )}


    <div class="panel">

      <div class="grid4">

        ${projectSelect(
          "pdProject"
        )}

        ${dateField(
          "작업일",
          "pdDate"
        )}

        ${numberField(
          "인원",
          "pdMan"
        )}

        ${numberField(
          "실적",
          "pdQty"
        )}

        ${inputField(
          "비고",
          "pdRemark"
        )}

      </div>


      <button
        class="btn primary"
        onclick="saveProductivity()">

        생산성 저장

      </button>

    </div>


    <div class="panel">

      ${table(
        QCAI.cache.productivity,
        [
          ["work_date", "Date"],
          ["manpower", "Manpower"],
          ["work_qty", "Qty"],
          ["productivity", "Productivity"],
          ["remark", "Remark"]
        ]
      )}

    </div>
  `;
}


window.saveProductivity =
async function () {

  await API.addProductivity({

    project_id:
      el("pdProject")
        ?.value || null,

    work_date:
      el("pdDate")
        ?.value || "",

    manpower:
      Number(
        el("pdMan")
          ?.value || 0
      ),

    work_qty:
      Number(
        el("pdQty")
          ?.value || 0
      ),

    remark:
      el("pdRemark")
        ?.value || ""

  });


  await show("prod");

};


/* =========================================================
   PROGRESS
========================================================= */

function progressPage() {

  return `

    ${pageHead(
      "공정률",
      "계획 대비 실적"
    )}


    <div class="panel">

      <div class="grid4">

        ${projectSelect(
          "pgProject"
        )}

        ${inputField(
          "공종",
          "pgItem"
        )}

        ${numberField(
          "계획 %",
          "pgPlan"
        )}

        ${numberField(
          "실적 %",
          "pgActual"
        )}

        ${dateField(
          "기준일",
          "pgDate"
        )}

      </div>


      <button
        class="btn primary"
        onclick="saveProgress()">

        공정률 저장

      </button>

    </div>


    <div class="panel">

      ${table(
        QCAI.cache.progress,
        [
          ["category", "Work"],
          ["planned", "Plan %"],
          ["actual", "Actual %"],
          ["record_date", "Date"]
        ]
      )}

    </div>
  `;
}


window.saveProgress =
async function () {

  await API.addProgress({

    project_id:
      el("pgProject")
        ?.value || null,

    category:
      el("pgItem")
        ?.value || "",

    planned:
      Number(
        el("pgPlan")
          ?.value || 0
      ),

    actual:
      Number(
        el("pgActual")
          ?.value || 0
      ),

    record_date:
      el("pgDate")
        ?.value || ""

  });


  await show("progress");

};


/* =========================================================
   PHOTO SHEET
========================================================= */

function photosPage() {

  return `

    ${pageHead(
      "사진대지",
      "현장사진 다중 선택 및 미리보기"
    )}


    <div class="panel">

      <div class="grid4">

        ${projectSelect(
          "phProject"
        )}

        ${inputField(
          "구분",
          "phCategory"
        )}

        ${inputField(
          "설명",
          "phCaption"
        )}


        <div class="field">

          <label>
            사진 추가
          </label>

          <input
            type="file"
            id="phFiles"
            accept="image/*"
            multiple
            onchange="previewPhotos(this)">

        </div>

      </div>

    </div>


    <div class="panel">

      <h3>
        사진 미리보기
      </h3>

      <div id="photoPreview">

        <p class="note">
          사진을 선택하세요.
        </p>

      </div>

    </div>


    <div class="panel">

      ${badgeRow(
        "다중 사진 선택",
        "활성",
        "ok"
      )}

      ${badgeRow(
        "서버 영구저장",
        "R2 활성화 후",
        "warn"
      )}

    </div>
  `;
}


window.previewPhotos =
function (input) {

  const files =
    Array.from(
      input.files || []
    );


  QCAI.files.photos =
    files;


  const box =
    el("photoPreview");


  if (!box) {
    return;
  }


  if (!files.length) {

    box.innerHTML =
      "사진을 선택하세요.";

    return;
  }


  box.innerHTML = `

    <div style="
      display:grid;
      grid-template-columns:
      repeat(
        auto-fill,
        minmax(150px,1fr)
      );
      gap:12px;
    ">

      ${files.map(
        (file, index) => `

          <div style="
            padding:8px;
            border:1px solid #29435b;
            border-radius:10px;
          ">

            <img
              src="${URL.createObjectURL(file)}"
              style="
                width:100%;
                height:120px;
                object-fit:cover;
                border-radius:7px;
              "
            >

            <small>
              ${index + 1}.
              ${esc(file.name)}
            </small>

          </div>

        `
      ).join("")}

    </div>
  `;

};


/* =========================================================
   PUNCH / NCR
========================================================= */

function punchPage() {

  return `

    ${pageHead(
      "Punch / NCR",
      "부적합 및 개선조치 관리"
    )}


    <div class="panel">

      <div class="grid4">

        ${projectSelect(
          "pnProject"
        )}

        ${inputField(
          "번호",
          "pnNo"
        )}


        <div class="field">

          <label>
            구분
          </label>

          <select id="pnType">

            <option>Punch</option>
            <option>NCR</option>

          </select>

        </div>


        <div class="field">

          <label>
            상태
          </label>

          <select id="pnStatus">

            <option>OPEN</option>
            <option>ACTION</option>
            <option>CLOSE</option>

          </select>

        </div>

      </div>


      ${inputField(
        "내용",
        "pnDescription"
      )}

      ${inputField(
        "담당자",
        "pnOwner"
      )}


      <button
        class="btn primary"
        onclick="savePunch()">

        Punch / NCR 저장

      </button>

    </div>


    <div class="panel">

      ${table(
        QCAI.cache.punch,
        [
          ["type", "Type"],
          ["item_no", "No."],
          ["description", "Description"],
          ["owner", "Owner"],
          ["status", "Status"]
        ]
      )}

    </div>
  `;
}


window.savePunch =
async function () {

  await API.addPunch({

    project_id:
      el("pnProject")
        ?.value || null,

    type:
      el("pnType")
        ?.value || "Punch",

    item_no:
      el("pnNo")
        ?.value || "",

    description:
      el("pnDescription")
        ?.value || "",

    owner:
      el("pnOwner")
        ?.value || "",

    status:
      el("pnStatus")
        ?.value || "OPEN"

  });


  await show("punch");

};


/* =========================================================
   REPORT
========================================================= */

function reportPage() {

  const d =
    QCAI.cache.dashboard;


  return `

    ${pageHead(
      "보고서",
      "D1 품질데이터 통합 현황"
    )}


    <div class="grid4">

      ${kpi(
        "프로젝트",
        d.projects || 0
      )}

      ${kpi(
        "FIELD WELD",
        d.field_welds || 0
      )}

      ${kpi(
        "WIR",
        d.wirs || 0
      )}

      ${kpi(
        "용접검사",
        d.inspections || 0
      )}

      ${kpi(
        "자재",
        d.materials || 0
      )}

      ${kpi(
        "OPEN PUNCH",
        d.open_punch || 0,
        "warn"
      )}

    </div>
  `;
}


/* =========================================================
   ADMIN
========================================================= */

function adminPage() {

  return `

    ${pageHead(
      "관리자",
      "QCAI Engine Status"
    )}


    <div class="grid2">

      <div class="panel">

        <h3>
          시스템
        </h3>

        ${badgeRow(
          "Website",
          "ONLINE",
          "ok"
        )}

        ${badgeRow(
          "Worker API",
          "ONLINE",
          "ok"
        )}

        ${badgeRow(
          "D1 Database",
          "CONNECTED",
          "ok"
        )}

        ${badgeRow(
          "R2 Storage",
          "미활성",
          "warn"
        )}

      </div>


      <div class="panel">

        <h3>
          환경
        </h3>

        ${badgeRow(
          "Domain",
          QCAI.domain,
          "info"
        )}

        ${badgeRow(
          "QCAI Version",
          QCAI.version,
          "ok"
        )}

      </div>

    </div>
  `;
}


/* =========================================================
   FORM HELPERS
========================================================= */

function projectSelect(id) {

  return `

    <div class="field">

      <label>
        프로젝트
      </label>

      <select id="${id}">
        ${projectOptions()}
      </select>

    </div>
  `;
}


function inputField(
  label,
  id,
  value = ""
) {

  return `

    <div class="field">

      <label>
        ${label}
      </label>

      <input
        id="${id}"
        value="${esc(value)}">

    </div>
  `;
}


function numberField(
  label,
  id
) {

  return `

    <div class="field">

      <label>
        ${label}
      </label>

      <input
        type="number"
        id="${id}">

    </div>
  `;
}


function dateField(
  label,
  id
) {

  return `

    <div class="field">

      <label>
        ${label}
      </label>

      <input
        type="date"
        id="${id}">

    </div>
  `;
}


/* =========================================================
   MAIN SHOW
========================================================= */

window.show =
async function (page = "dash") {

  const content =
    contentEl();


  if (!content) {
    return;
  }


  try {

    await refreshData();


    document
      .querySelectorAll(
        "#menu button"
      )
      .forEach(button => {

        button.classList.toggle(
          "active",
          button.dataset.id === page
        );

      });


    const menu =
      menuItems.find(
        item =>
          item[0] === page
      );


    if (el("title")) {

      el("title").textContent =
        menu
          ? menu[1]
          : "Dashboard";

    }


    switch (page) {

      case "project":

        content.innerHTML =
          projectPage();

        break;


      case "drawing":

        content.innerHTML =
          drawingPage();

        break;


      case "field":

        content.innerHTML =
          fieldPage();

        break;


      case "wir":

        content.innerHTML =
          wirPage();

        break;


      case "weld":

        content.innerHTML =
          weldPage();

        break;


      case "material":

        content.innerHTML =
          materialPage();

        break;


      case "prod":

        content.innerHTML =
          productivityPage();

        break;


      case "progress":

        content.innerHTML =
          progressPage();

        break;


      case "photos":

        content.innerHTML =
          photosPage();

        break;


      case "punch":

        content.innerHTML =
          punchPage();

        break;


      case "report":

        content.innerHTML =
          reportPage();

        break;


      case "admin":

        content.innerHTML =
          adminPage();

        break;


      default:

        content.innerHTML =
          dashboardPage();

    }


  } catch (error) {

    console.error(
      "QCAI SHOW ERROR",
      error
    );


    if (
      error.status === 401
    ) {

      appEl()
        ?.classList
        .add("hidden");


      loginEl()
        ?.classList
        .remove("hidden");


      return;
    }


    content.innerHTML = `

      ${pageHead(
        "QCAI Engine 오류",
        "데이터를 불러오지 못했습니다."
      )}

      <div class="panel">

        <span class="badge ng">
          ERROR
        </span>

        <p>
          ${esc(error.message)}
        </p>

      </div>
    `;

  }

};


/* =========================================================
   SESSION RESTORE
========================================================= */

async function restoreSession() {

  try {

    await API.session();

    return true;

  } catch {

    return false;

  }

}


/* =========================================================
   INITIALIZE
========================================================= */

async function initQCAI() {

  createPublicSections();

  connectTopNav();

  buildMenu();


  const logo =
    document.querySelector(
      ".site-logo"
    );


  if (logo) {

    logo.style.cursor =
      "pointer";

    logo.onclick =
      () => goHome();

  }



  showPublicSite();


  console.log(
    "QCAI Professional v2.0 READY"
  );

}


/* =========================================================
   START
========================================================= */

if (
  document.readyState ===
  "loading"
) {

  document.addEventListener(
    "DOMContentLoaded",
    initQCAI
  );

} else {

  initQCAI();

}
