let QCAI_FILE_STATE = {
  drawing: null,
  weld: null,
  photos: [],
  field: null,
  wir: null,
  material: null
};


/* =========================================================
   공통 파일 함수
========================================================= */

function qFileSize(bytes) {

  const n = Number(bytes || 0);

  if (n < 1024) {
    return n + " B";
  }

  if (n < 1024 * 1024) {
    return (n / 1024).toFixed(1) + " KB";
  }

  return (
    n / (1024 * 1024)
  ).toFixed(1) + " MB";
}


function qFileInfo(file) {

  if (!file) {

    return `
      <p class="note">
        선택된 파일이 없습니다.
      </p>
    `;

  }

  return `
    <div class="row">
      <span>파일명</span>
      <b>${e(file.name)}</b>
    </div>

    <div class="row">
      <span>형식</span>
      <b>${e(file.type || "알 수 없음")}</b>
    </div>

    <div class="row">
      <span>크기</span>
      <b>${qFileSize(file.size)}</b>
    </div>
  `;
}


function qPreviewImage(file) {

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
        max-height:420px;
        object-fit:contain;
        border-radius:12px;
        border:1px solid #29435b;
        background:#08121e;
      "
    >
  `;
}


/* =========================================================
   도면 AI
========================================================= */

window.previewDrawingFile =
function(input) {

  const file =
    input.files?.[0] || null;

  QCAI_FILE_STATE.drawing =
    file;

  const box =
    document.getElementById(
      "drawingFilePreview"
    );

  if (!box) {
    return;
  }

  box.innerHTML =
    qFileInfo(file)

    +

    (
      file &&
      file.type.startsWith("image/")
        ? qPreviewImage(file)
        : ""
    );

};


window.registerDrawing =
function() {

  const project =
    document.getElementById(
      "drProject"
    );

  const drawingNo =
    document.getElementById(
      "drNo"
    );

  const rev =
    document.getElementById(
      "drRev"
    );

  const file =
    QCAI_FILE_STATE.drawing;


  if (!file) {

    alert(
      "도면 파일을 먼저 선택하세요."
    );

    return;
  }


  const result =
    document.getElementById(
      "drawingResult"
    );


  if (!result) {
    return;
  }


  result.innerHTML = `
    <div class="panel">

      <h3>
        도면 등록 완료
      </h3>

      ${row(
        "프로젝트",
        project?.selectedOptions?.[0]
          ?.textContent || "-",
        "ok"
      )}

      ${row(
        "Drawing No.",
        drawingNo?.value || "-",
        "info"
      )}

      ${row(
        "REV",
        rev?.value || "-",
        "info"
      )}

      ${row(
        "파일",
        file.name,
        "ok"
      )}

      ${row(
        "원본 서버저장",
        "R2 활성화 후",
        "warn"
      )}

      <p class="note">
        현재 파일 선택과 파일정보 확인까지
        사용할 수 있습니다.
        R2 활성화 후 PDF/DWG/DXF 원본도
        서버에 저장됩니다.
      </p>

    </div>
  `;

};


drawingPage =
function() {

  return (

    h(
      "도면 AI",
      "PDF · DWG · DXF · 이미지 파일을 선택하고 도면 정보를 등록합니다."
    )

    +

    `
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

          <input
            id="drNo"
            placeholder="예: 711-001">

        </div>


        <div class="field">

          <label>
            REV
          </label>

          <input
            id="drRev"
            placeholder="예: Rev.1">

        </div>


        <div class="field">

          <label>
            도면 파일
          </label>

          <input
            id="drFile"
            type="file"
            accept=".pdf,.dwg,.dxf,.xlsx,.xls,image/*"
            onchange="previewDrawingFile(this)">

        </div>

      </div>


      <button
        class="btn primary"
        onclick="registerDrawing()">

        도면 등록

      </button>

    </div>


    <div class="grid2">

      <div class="panel">

        <h3>
          선택 파일
        </h3>

        <div id="drawingFilePreview">

          <p class="note">
            PDF / DWG / DXF / 이미지 파일을
            선택하세요.
          </p>

        </div>

      </div>


      <div id="drawingResult">
      </div>

    </div>


    <div class="panel">

      ${row(
        "도면 파일 선택",
        "사용 가능",
        "ok"
      )}

      ${row(
        "이미지 미리보기",
        "사용 가능",
        "ok"
      )}

      ${row(
        "AI 도면 분석",
        "API 연결 예정",
        "info"
      )}

      ${row(
        "원본 파일 영구저장",
        "R2 활성화 후",
        "warn"
      )}

    </div>
    `
  );

};


/* =========================================================
   용접 AI 검사
========================================================= */

window.previewWeldPhoto =
function(input) {

  const file =
    input.files?.[0] || null;

  QCAI_FILE_STATE.weld =
    file;


  const box =
    document.getElementById(
      "weldPhotoPreview"
    );


  if (!box) {
    return;
  }


  if (!file) {

    box.innerHTML = `
      <p class="note">
        사진을 선택하세요.
      </p>
    `;

    return;
  }


  box.innerHTML =

    qPreviewImage(file)

    +

    `
    <p class="note">
      ${e(file.name)}
      ·
      ${qFileSize(file.size)}
    </p>
    `;

};


window.runWeldInspection =
function() {

  const file =
    QCAI_FILE_STATE.weld;


  if (!file) {

    alert(
      "검사사진을 먼저 선택하세요."
    );

    return;
  }


  const result =
    document.getElementById(
      "weldInspectionResult"
    );


  if (!result) {
    return;
  }


  result.innerHTML = `

    <div class="panel">

      <h3>
        ②~⑥ 용접 외관검사 표준 결과
      </h3>


      <div class="grid2">


        <div>

          ${row(
            "비드 형상",
            "확인 필요",
            "warn"
          )}

          ${row(
            "언더컷",
            "확인 필요",
            "warn"
          )}

          ${row(
            "오버랩",
            "확인 필요",
            "warn"
          )}

          ${row(
            "기공",
            "확인 필요",
            "warn"
          )}

          ${row(
            "크랙",
            "확인 필요",
            "warn"
          )}

          ${row(
            "변색 / 산화",
            "확인 필요",
            "warn"
          )}

          ${row(
            "스패터",
            "확인 필요",
            "warn"
          )}

        </div>


        <div>

          ${row(
            "용입",
            "사진 확인 불가",
            "info"
          )}

          ${row(
            "Root Gap",
            "현장 확인 필요",
            "info"
          )}

          ${row(
            "Misalignment",
            "현장 확인 필요",
            "info"
          )}


          <h4
            style="margin-top:18px">

            ④ 종합판정

          </h4>


          <span class="badge warn">

            현장 확인 필요

          </span>


          <h4>
            ⑤ 불량 원인
          </h4>

          <p class="note">

            현재 AI Vision API 연결 전이므로
            사진 결함을 임의 확정하지 않습니다.

          </p>


          <h4>
            ⑥ 조치사항
          </h4>

          <p class="note">

            의심부 육안 확인
            →
            치수 / Gap 측정
            →
            기준 대조
            →
            필요 시 보수
            →
            재검사 후 Close

          </p>

        </div>

      </div>

    </div>
  `;

};


weldPage =
function() {

  return (

    h(
      "용접검사 AI",
      "검사사진 추가 → 미리보기 → 검사 실행 → 결과 D1 저장"
    )

    +

    `
    <div class="grid2">


      <div class="panel">

        <h3>
          ① 검사사진
        </h3>


        <div class="field">

          <label>
            프로젝트
          </label>

          <select id="wiProject">

            ${projectOptions()}

          </select>

        </div>


        <div class="field">

          <label>
            Joint No.
          </label>

          <input
            id="wiJoint"
            placeholder="Joint No. 입력">

        </div>


        <div class="field">

          <label>
            사진 추가
          </label>

          <input
            id="wiPhoto"
            type="file"
            accept="image/*"
            onchange="previewWeldPhoto(this)">

        </div>


        <div
          id="weldPhotoPreview"
          style="margin-top:12px">

          <p class="note">

            JPG / PNG 사진을 선택하세요.

          </p>

        </div>


        <button
          class="btn primary"
          style="
            width:100%;
            margin-top:12px
          "
          onclick="runWeldInspection()">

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

            <option>
              확인 필요
            </option>

            <option>
              OK
            </option>

            <option>
              WARNING
            </option>

            <option>
              NG
            </option>

          </select>

        </div>


        <div class="field">

          <label>
            불량 원인
          </label>

          <input
            id="wiCause"
            placeholder="원인 또는 확인사항">

        </div>


        <div class="field">

          <label>
            조치사항
          </label>

          <input
            id="wiAction"
            placeholder="보수 / 재검사 / 현장확인">

        </div>


        <button
          class="btn primary"
          onclick="saveInspection()">

          검사결과 D1 저장

        </button>


        <div
          style="margin-top:16px">

          ${row(
            "사진 선택",
            "활성",
            "ok"
          )}

          ${row(
            "미리보기",
            "활성",
            "ok"
          )}

          ${row(
            "검사결과 D1 저장",
            "활성",
            "ok"
          )}

          ${row(
            "AI Vision",
            "연결 예정",
            "warn"
          )}

          ${row(
            "R2 원본저장",
            "보류",
            "info"
          )}

        </div>

      </div>

    </div>


    <div
      id="weldInspectionResult">
    </div>


    <div class="panel">

      <h3>
        저장된 검사 이력
      </h3>

      <div id="wiTable">
      </div>

    </div>
    `
  );

};


saveInspection =
async function() {

  const projectEl =
    document.getElementById(
      "wiProject"
    );

  const jointEl =
    document.getElementById(
      "wiJoint"
    );

  const overallEl =
    document.getElementById(
      "wiOverall"
    );

  const causeEl =
    document.getElementById(
      "wiCause"
    );

  const actionEl =
    document.getElementById(
      "wiAction"
    );


  if (
    !jointEl ||
    !jointEl.value.trim()
  ) {

    alert(
      "Joint No.를 입력하세요."
    );

    return;
  }


  const file =
    QCAI_FILE_STATE.weld;


  await API.addInspection({

    project_id:
      projectEl?.value || null,

    joint_no:
      jointEl.value,

    file_key:
      file
        ? file.name
        : "",

    overall:
      overallEl?.value ||
      "확인 필요",

    cause:
      causeEl?.value || "",

    action:
      actionEl?.value || "",

    quality_score:
      0

  });


  alert(
    "용접검사 결과가 D1에 저장되었습니다."
  );


  await show(
    "weld"
  );

};


/* =========================================================
   사진대지
========================================================= */

window.previewPhotoSheet =
function(input) {

  const files =
    [
      ...(input.files || [])
    ];


  QCAI_FILE_STATE.photos =
    files;


  const box =
    document.getElementById(
      "photoSheetPreview"
    );


  if (!box) {
    return;
  }


  if (!files.length) {

    box.innerHTML = `
      <p class="note">
        선택된 사진이 없습니다.
      </p>
    `;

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
          border:1px solid #29435b;
          border-radius:12px;
          padding:8px;
          background:#0b1725;
        ">

          <img
            src="${URL.createObjectURL(file)}"
            style="
              width:100%;
              height:120px;
              object-fit:cover;
              border-radius:8px;
            "
          >

          <small style="
            display:block;
            margin-top:7px;
            word-break:break-all;
          ">

            ${index + 1}.
            ${e(file.name)}

          </small>

        </div>

      `).join("")}

    </div>
  `;

};


window.registerPhotoSheet =
function() {

  const files =
    QCAI_FILE_STATE.photos || [];


  if (!files.length) {

    alert(
      "사진을 먼저 선택하세요."
    );

    return;
  }


  const category =
    document.getElementById(
      "phCat"
    )?.value || "";


  const caption =
    document.getElementById(
      "phCaption"
    )?.value || "";


  const result =
    document.getElementById(
      "photoSheetResult"
    );


  if (!result) {
    return;
  }


  result.innerHTML = `

    <div class="panel">

      <h3>
        사진대지 준비 완료
      </h3>

      ${row(
        "사진 수",
        files.length + "장",
        "ok"
      )}

      ${row(
        "구분",
        category || "-",
        "info"
      )}

      ${row(
        "설명",
        caption || "-",
        "info"
      )}

      ${row(
        "원본 서버저장",
        "R2 활성화 후",
        "warn"
      )}

      <p class="note">

        현재는 여러 사진 선택,
        미리보기,
        사진대지 구성까지 사용할 수 있습니다.

      </p>

    </div>
  `;

};


photosPage =
function() {

  return (

    h(
      "사진대지",
      "현장사진 여러 장을 선택하고 사진대지를 구성합니다."
    )

    +

    `
    <div class="panel">


      <div class="grid4">


        <div class="field">

          <label>
            프로젝트
          </label>

          <select id="phProject">

            ${projectOptions()}

          </select>

        </div>


        <div class="field">

          <label>
            구분
          </label>

          <input
            id="phCat"
            placeholder="예: 용접 / 자재 / 앙카">

        </div>


        <div class="field">

          <label>
            설명
          </label>

          <input
            id="phCaption"
            placeholder="사진대지 설명">

        </div>


        <div class="field">

          <label>
            사진 추가
          </label>

          <input
            id="phFiles"
            type="file"
            accept="image/*"
            multiple
            onchange="previewPhotoSheet(this)">

        </div>

      </div>


      <button
        class="btn primary"
        onclick="registerPhotoSheet()">

        사진대지 생성

      </button>

    </div>


    <div class="panel">

      <h3>
        사진 미리보기
      </h3>

      <div id="photoSheetPreview">

        <p class="note">

          사진을 여러 장 선택할 수 있습니다.

        </p>

      </div>

    </div>


    <div id="photoSheetResult">
    </div>
    `
  );

};


/* =========================================================
   FIELD WELD 첨부파일
========================================================= */

window.previewFieldAttach =
function(input) {

  const file =
    input.files?.[0] || null;


  QCAI_FILE_STATE.field =
    file;


  const box =
    document.getElementById(
      "fieldAttachInfo"
    );


  if (box) {

    box.innerHTML =
      qFileInfo(file);

  }

};


const QCAI_ORIGINAL_FIELD_PAGE =
  fieldPage;


fieldPage =
function() {

  return (

    h(
      "FIELD WELD",
      "Joint · Spool · Welder 데이터를 D1에 저장하고 근거파일을 선택합니다."
    )

    +

    `
    <div class="panel">

      <div class="grid4">


        <div class="field">

          <label>
            프로젝트
          </label>

          <select id="fwProject">

            ${projectOptions()}

          </select>

        </div>


        <div class="field">

          <label>
            Line No.
          </label>

          <input id="fwLine">

        </div>


        <div class="field">

          <label>
            Spool No.
          </label>

          <input id="fwSpool">

        </div>


        <div class="field">

          <label>
            Joint No.
          </label>

          <input id="fwJoint">

        </div>


        <div class="field">

          <label>
            Size
          </label>

          <input id="fwSize">

        </div>


        <div class="field">

          <label>
            Welder No.
          </label>

          <input id="fwWelder">

        </div>


        <div class="field">

          <label>
            Welding Date
          </label>

          <input
            id="fwDate"
            type="date">

        </div>


        <div class="field">

          <label>
            Status
          </label>

          <select id="fwStatus">

            <option>
              대기
            </option>

            <option>
              완료
            </option>

            <option>
              검사중
            </option>

          </select>

        </div>

      </div>


      <div class="field">

        <label>
          검사 / 근거파일 첨부
        </label>

        <input
          type="file"
          accept=".xlsx,.xls,.csv,.pdf,image/*"
          onchange="previewFieldAttach(this)">

        <div id="fieldAttachInfo">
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

};


/* =========================================================
   WIR 첨부파일
========================================================= */

window.previewWirAttach =
function(input) {

  const file =
    input.files?.[0] || null;


  QCAI_FILE_STATE.wir =
    file;


  const box =
    document.getElementById(
      "wirAttachInfo"
    );


  if (box) {

    box.innerHTML =
      qFileInfo(file);

  }

};


wirPage =
function() {

  return (

    h(
      "WIR 자동작성",
      "WIR 데이터를 D1에 저장하고 검사 근거파일을 선택합니다."
    )

    +

    `
    <div class="panel">

      <div class="grid4">


        <div class="field">

          <label>
            프로젝트
          </label>

          <select id="wrProject">

            ${projectOptions()}

          </select>

        </div>


        <div class="field">

          <label>
            WIR No.
          </label>

          <input id="wrNo">

        </div>


        <div class="field">

          <label>
            Line No.
          </label>

          <input id="wrLine">

        </div>


        <div class="field">

          <label>
            Spool No.
          </label>

          <input id="wrSpool">

        </div>


        <div class="field">

          <label>
            Joint No.
          </label>

          <input id="wrJoint">

        </div>


        <div class="field">

          <label>
            Welder No.
          </label>

          <input id="wrWelder">

        </div>


        <div class="field">

          <label>
            RT Result
          </label>

          <input id="wrRt">

        </div>


        <div class="field">

          <label>
            Status
          </label>

          <select id="wrStatus">

            <option>
              작성중
            </option>

            <option>
              검토중
            </option>

            <option>
              승인
            </option>

          </select>

        </div>

      </div>


      <div class="field">

        <label>
          WIR 근거파일 첨부
        </label>

        <input
          type="file"
          accept=".xlsx,.xls,.csv,.pdf,image/*"
          onchange="previewWirAttach(this)">

        <div id="wirAttachInfo">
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

};


/* =========================================================
   자재관리 첨부파일
========================================================= */

window.previewMaterialAttach =
function(input) {

  const file =
    input.files?.[0] || null;


  QCAI_FILE_STATE.material =
    file;


  const box =
    document.getElementById(
      "materialAttachInfo"
    );


  if (box) {

    box.innerHTML =
      qFileInfo(file);

  }

};


materialPage =
function() {

  return (

    h(
      "자재관리 · Traceability",
      "자재정보를 D1에 저장하고 Mill Sheet / 검사자료를 선택합니다."
    )

    +

    `
    <div class="panel">


      <div class="grid4">


        <div class="field">

          <label>
            프로젝트
          </label>

          <select id="mtProject">

            ${projectOptions()}

          </select>

        </div>


        <div class="field">

          <label>
            품목
          </label>

          <input id="mtItem">

        </div>


        <div class="field">

          <label>
            부재번호
          </label>

          <input id="mtNo">

        </div>


        <div class="field">

          <label>
            규격
          </label>

          <input id="mtSpec">

        </div>


        <div class="field">

          <label>
            수량
          </label>

          <input
            id="mtQty"
            type="number">

        </div>


        <div class="field">

          <label>
            상태
          </label>

          <input
            id="mtStatus"
            value="입고">

        </div>


        <div class="field">

          <label>
            입고일
          </label>

          <input
            id="mtDate"
            type="date">

        </div>

      </div>


      <div class="field">

        <label>
          Mill Sheet / 검사자료 첨부
        </label>

        <input
          type="file"
          accept=".pdf,.xlsx,.xls,image/*"
          onchange="previewMaterialAttach(this)">

        <div id="materialAttachInfo">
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

};


/* =========================================================
   QCAI Extension Ready
========================================================= */

console.log(
  "QCAI Active File / Photo Extension v1.3 loaded"
);
/* =========================================================
   QCAI SECURITY + MENU FIX v1.4
   보안 적용 후 메뉴/API 구동 복구
========================================================= */


/* =========================================================
   API 요청에 보안 세션 쿠키 자동 포함
========================================================= */

API.request = async function(path, options = {}) {

  const config = {
    credentials: "same-origin",
    ...options
  };


  if (!(options.body instanceof FormData)) {

    config.headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    };

  } else {

    config.headers = {
      ...(options.headers || {})
    };

  }


  const response =
    await fetch(
      path,
      config
    );


  const contentType =
    response.headers.get(
      "content-type"
    ) || "";


  let data;


  if (
    contentType.includes(
      "application/json"
    )
  ) {

    data =
      await response.json();

  } else {

    data =
      await response.text();

  }


  if (!response.ok) {

    if (
      response.status === 401
    ) {

      throw new Error(
        "로그인이 필요합니다."
      );

    }


    throw new Error(
      data?.error ||
      data?.message ||
      `HTTP ${response.status}`
    );

  }


  return data;
};


/* =========================================================
   실제 서버 로그인
========================================================= */

window.doLogin =
async function() {

  const userInput =
    document.getElementById(
      "uid"
    );

  const passwordInput =
    document.getElementById(
      "pw"
    );


  const username =
    userInput?.value.trim() || "";

  const password =
    passwordInput?.value || "";


  if (
    !username ||
    !password
  ) {

    alert(
      "아이디와 비밀번호를 입력하세요."
    );

    return;
  }


  const button =
    document.querySelector(
      ".login-submit"
    );


  const oldText =
    button?.textContent;


  try {

    if (button) {

      button.disabled =
        true;

      button.textContent =
        "로그인 확인 중...";

    }


    const response =
      await fetch(
        "/api/auth/login",
        {
          method: "POST",

          credentials:
            "same-origin",

          headers: {
            "Content-Type":
              "application/json"
          },

          body:
            JSON.stringify({
              username,
              password
            })
        }
      );


    const data =
      await response.json();


    if (!response.ok) {

      throw new Error(
        data.error ||
        "로그인 실패"
      );

    }


    /* 로그인 창 닫기 */

    document
      .getElementById(
        "login"
      )
      ?.classList
      .add(
        "hidden"
      );


    /* 홈페이지 숨기기 */

    document
      .getElementById(
        "site"
      )
      ?.classList
      .add(
        "hidden"
      );


    /* QCAI 시스템 표시 */

    document
      .getElementById(
        "app"
      )
      ?.classList
      .remove(
        "hidden"
      );


    /*
      사용자가 홈페이지에서
      용접검사/도면AI 등을 눌렀다면
      해당 메뉴로 바로 이동
    */

    const target =
      window.pendingPage ||
      pendingPage ||
      "dash";


    await show(
      target
    );


  } catch (error) {

    console.error(
      "QCAI LOGIN ERROR",
      error
    );


    alert(
      error.message ||
      "로그인에 실패했습니다."
    );


  } finally {

    if (button) {

      button.disabled =
        false;

      button.textContent =
        oldText ||
        "QCAI 접속 →";

    }

  }

};


/* =========================================================
   로그아웃
========================================================= */

window.logout =
async function() {

  try {

    await fetch(
      "/api/auth/logout",
      {
        method: "POST",
        credentials:
          "same-origin"
      }
    );

  } catch (error) {

    console.error(
      "LOGOUT ERROR",
      error
    );

  }


  document
    .getElementById(
      "app"
    )
    ?.classList
    .add(
      "hidden"
    );


  document
    .getElementById(
      "login"
    )
    ?.classList
    .add(
      "hidden"
    );


  document
    .getElementById(
      "site"
    )
    ?.classList
    .remove(
      "hidden"
    );


  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

};


/* =========================================================
   HOME → 각 기능 메뉴 연결
========================================================= */

window.openProduct =
function(page) {

  /*
    index.html에서 사용하는 메뉴명과
    실제 app.js 메뉴명을 통일
  */

  const map = {

    dashboard:
      "dash",

    dash:
      "dash",

    project:
      "project",

    drawing:
      "drawing",

    field:
      "field",

    wir:
      "wir",

    weld:
      "weld",

    material:
      "material",

    inventory:
      "material",

    prod:
      "prod",

    productivity:
      "prod",

    progress:
      "progress",

    photo:
      "photos",

    photos:
      "photos",

    punch:
      "punch",

    report:
      "report",

    admin:
      "admin"

  };


  pendingPage =
    map[page] ||
    page ||
    "dash";


  const loginBox =
    document.getElementById(
      "login"
    );


  loginBox
    ?.classList
    .remove(
      "hidden"
    );

};


/* =========================================================
   MENU 이동 함수 안전화
========================================================= */

window.qcaiMenu =
async function(page) {

  try {

    await show(
      page
    );

  } catch (error) {

    console.error(
      "MENU ERROR",
      error
    );


    if (
      String(
        error.message
      ).includes(
        "로그인"
      )
    ) {

      document
        .getElementById(
          "app"
        )
        ?.classList
        .add(
          "hidden"
        );


      document
        .getElementById(
          "login"
        )
        ?.classList
        .remove(
          "hidden"
        );

    }

  }

};


/* =========================================================
   기존 메뉴 버튼 다시 연결
========================================================= */

function reconnectQCAIMenu() {

  document
    .querySelectorAll(
      "#menu button"
    )
    .forEach(
      button => {

        button.onclick =
          async function() {

            const page =
              button.dataset.id;

            if (!page) {
              return;
            }


            await qcaiMenu(
              page
            );

          };

      }
    );

}


/* =========================================================
   현재 로그인 여부 확인
========================================================= */

async function checkQCAISession() {

  try {

    const response =
      await fetch(
        "/api/auth/me",
        {
          method: "GET",

          credentials:
            "same-origin"
        }
      );


    if (!response.ok) {

      return false;

    }


    const data =
      await response.json();


    return (
      data.ok === true
    );


  } catch {

    return false;

  }

}


/* =========================================================
   이미 로그인되어 있다면 세션 복구
========================================================= */

window.restoreQCAISession =
async function() {

  const loggedIn =
    await checkQCAISession();


  if (!loggedIn) {

    return false;

  }


  document
    .getElementById(
      "login"
    )
    ?.classList
    .add(
      "hidden"
    );


  document
    .getElementById(
      "site"
    )
    ?.classList
    .add(
      "hidden"
    );


  document
    .getElementById(
      "app"
    )
    ?.classList
    .remove(
      "hidden"
    );


  reconnectQCAIMenu();


  await show(
    "dash"
  );


  return true;

};


/* =========================================================
   show() 실행 후 메뉴 이벤트 재연결
========================================================= */

const QCAI_SHOW_ORIGINAL =
  window.show || show;


window.show =
show =
async function(page) {

  try {

    await QCAI_SHOW_ORIGINAL(
      page
    );


    reconnectQCAIMenu();


  } catch (error) {

    console.error(
      "QCAI SHOW ERROR",
      error
    );


    if (
      String(
        error.message
      ).includes(
        "로그인"
      )
    ) {

      document
        .getElementById(
          "app"
        )
        ?.classList
        .add(
          "hidden"
        );


      document
        .getElementById(
          "login"
        )
        ?.classList
        .remove(
          "hidden"
        );


      return;

    }


    const box =
      document.getElementById(
        "content"
      );


    if (box) {

      box.innerHTML = `

        <div class="pagehead">

          <div>

            <h1>
              QCAI Engine
            </h1>

            <p>
              메뉴 데이터를 불러오지 못했습니다.
            </p>

          </div>

        </div>


        <div class="panel">

          <span class="badge ng">
            ERROR
          </span>

          <p style="margin-top:12px">

            ${e(
              error.message ||
              "Unknown error"
            )}

          </p>

        </div>
      `;

    }

  }

};


/* =========================================================
   DOM 준비 완료
========================================================= */

document.addEventListener(
  "DOMContentLoaded",
  function() {

    reconnectQCAIMenu();

  }
);


/* =========================================================
   QCAI FIX READY
========================================================= */

console.log(
  "QCAI Security/Menu Fix v1.4 READY"
);
