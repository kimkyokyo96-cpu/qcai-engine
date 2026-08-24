const APP_ORIGIN = "https://qcaii.store";
const enc = new TextEncoder();
const dec = new TextDecoder();

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra
    }
  });
}

function error(message, status = 400) {
  return json({ ok: false, error: message }, status);
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

function getCookie(request, name) {
  const raw = request.headers.get("cookie") || "";

  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");

    if (key === name) {
      return rest.join("=");
    }
  }

  return null;
}

function b64url(bytes) {
  let text = "";

  for (const byte of bytes) {
    text += String.fromCharCode(byte);
  }

  return btoa(text)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromB64url(value) {
  value = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  while (value.length % 4) {
    value += "=";
  }

  const raw = atob(value);

  const result =
    new Uint8Array(raw.length);

  for (
    let i = 0;
    i < raw.length;
    i++
  ) {
    result[i] =
      raw.charCodeAt(i);
  }

  return result;
}

async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256"
    },
    false,
    [
      "sign",
      "verify"
    ]
  );
}

async function createSession(
  env,
  username
) {
  const now =
    Math.floor(
      Date.now() / 1000
    );

  const payload = {
    sub: username,
    role: "admin",
    iat: now,
    exp: now + 28800
  };

  const body =
    b64url(
      enc.encode(
        JSON.stringify(payload)
      )
    );

  const key =
    await hmacKey(
      env.SESSION_SECRET
    );

  const signature =
    new Uint8Array(
      await crypto.subtle.sign(
        "HMAC",
        key,
        enc.encode(body)
      )
    );

  return (
    body +
    "." +
    b64url(signature)
  );
}

async function verifySession(
  request,
  env
) {
  const token =
    getCookie(
      request,
      "qcai_session"
    );

  if (
    !token ||
    !env.SESSION_SECRET
  ) {
    return null;
  }

  const parts =
    token.split(".");

  if (parts.length !== 2) {
    return null;
  }

  const [
    body,
    signature
  ] = parts;

  try {
    const key =
      await hmacKey(
        env.SESSION_SECRET
      );

    const valid =
      await crypto.subtle.verify(
        "HMAC",
        key,
        fromB64url(signature),
        enc.encode(body)
      );

    if (!valid) {
      return null;
    }

    const payload =
      JSON.parse(
        dec.decode(
          fromB64url(body)
        )
      );

    if (
      !payload.exp ||
      payload.exp <
        Math.floor(
          Date.now() / 1000
        )
    ) {
      return null;
    }

    return payload;

  } catch {
    return null;
  }
}

function setSessionCookie(token) {
  return [
    `qcai_session=${token}`,
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Strict",
    "Max-Age=28800"
  ].join("; ");
}

function clearSessionCookie() {
  return [
    "qcai_session=",
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Strict",
    "Max-Age=0"
  ].join("; ");
}

function validOrigin(request) {
  const origin =
    request.headers.get(
      "origin"
    );

  return (
    !origin ||
    origin === APP_ORIGIN
  );
}

function securityHeaders(
  response
) {
  const headers =
    new Headers(
      response.headers
    );

  headers.set(
    "X-Content-Type-Options",
    "nosniff"
  );

  headers.set(
    "X-Frame-Options",
    "DENY"
  );

  headers.set(
    "Referrer-Policy",
    "strict-origin-when-cross-origin"
  );

  headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );

  headers.set(
    "Permissions-Policy",
    "camera=(self), microphone=(), geolocation=()"
  );

  headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' blob: data:",
      "connect-src 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join("; ")
  );

  return new Response(
    response.body,
    {
      status: response.status,
      statusText:
        response.statusText,
      headers
    }
  );
}

async function listRows(
  env,
  table,
  limit = 500
) {
  const result =
    await env.DB
      .prepare(
        `SELECT *
         FROM ${table}
         ORDER BY id DESC
         LIMIT ?1`
      )
      .bind(limit)
      .all();

  return (
    result.results || []
  );
}

async function countRows(
  env,
  table
) {
  const result =
    await env.DB
      .prepare(
        `SELECT COUNT(*) AS c
         FROM ${table}`
      )
      .first();

  return Number(
    result?.c || 0
  );
}


/* =========================================================
   AUTH
========================================================= */

async function handleAuth(
  request,
  env,
  url
) {
  const method =
    request.method
      .toUpperCase();


  if (
    url.pathname ===
      "/api/auth/login" &&
    method === "POST"
  ) {

    if (!validOrigin(request)) {
      return error(
        "허용되지 않은 요청입니다.",
        403
      );
    }

    if (
      !env.ADMIN_USER ||
      !env.ADMIN_PASSWORD ||
      !env.SESSION_SECRET
    ) {
      return error(
        "ADMIN_USER / ADMIN_PASSWORD / SESSION_SECRET 설정이 필요합니다.",
        503
      );
    }

    const body =
      await readJson(request);

    const username =
      String(
        body.username || ""
      );

    const password =
      String(
        body.password || ""
      );

    if (
      username !==
        env.ADMIN_USER ||
      password !==
        env.ADMIN_PASSWORD
    ) {
      return error(
        "아이디 또는 비밀번호가 올바르지 않습니다.",
        401
      );
    }

    const token =
      await createSession(
        env,
        username
      );

    return json(
      {
        ok: true,
        user: username,
        role: "admin"
      },
      200,
      {
        "Set-Cookie":
          setSessionCookie(token)
      }
    );
  }


  if (
    url.pathname ===
      "/api/auth/logout" &&
    method === "POST"
  ) {

    return json(
      {
        ok: true
      },
      200,
      {
        "Set-Cookie":
          clearSessionCookie()
      }
    );
  }


  if (
    url.pathname ===
      "/api/auth/me" &&
    method === "GET"
  ) {

    const session =
      await verifySession(
        request,
        env
      );

    if (!session) {
      return error(
        "로그인이 필요합니다.",
        401
      );
    }

    return json({
      ok: true,
      user: session.sub,
      role: session.role
    });
  }


  return null;
}


/* =========================================================
   API
========================================================= */

async function handleApi(
  request,
  env,
  url
) {

  const method =
    request.method
      .toUpperCase();

  const path =
    url.pathname;


  /* PROJECTS */

  if (
    path ===
    "/api/projects"
  ) {

    if (
      method === "GET"
    ) {

      return json({
        ok: true,
        data:
          await listRows(
            env,
            "projects"
          )
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );

      if (!body.name) {
        return error(
          "프로젝트명이 필요합니다."
        );
      }


      const result =
        await env.DB
          .prepare(`
            INSERT INTO projects
            (
              name,
              client,
              site,
              status,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              datetime('now')
            )
          `)
          .bind(
            String(
              body.name
            ).slice(
              0,
              200
            ),

            String(
              body.client || ""
            ).slice(
              0,
              200
            ),

            String(
              body.site || ""
            ).slice(
              0,
              200
            ),

            String(
              body.status ||
              "진행중"
            ).slice(
              0,
              50
            )
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id
        },
        201
      );
    }
  }


  /* FIELD WELD */

  if (
    path ===
    "/api/field-welds"
  ) {

    if (
      method === "GET"
    ) {

      const result =
        await env.DB
          .prepare(`
            SELECT
              fw.*,
              p.name
              AS project_name
            FROM
              field_welds fw
            LEFT JOIN
              projects p
            ON
              fw.project_id
              =
              p.id
            ORDER BY
              fw.id DESC
            LIMIT 1000
          `)
          .all();


      return json({
        ok: true,
        data:
          result.results ||
          []
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );


      if (
        !body.joint_no
      ) {
        return error(
          "Joint No.가 필요합니다."
        );
      }


      const result =
        await env.DB
          .prepare(`
            INSERT INTO
            field_welds
            (
              project_id,
              line_no,
              spool_no,
              joint_no,
              size,
              weld_type,
              welder_no,
              weld_date,
              status,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              ?5,
              ?6,
              ?7,
              ?8,
              ?9,
              datetime('now')
            )
          `)
          .bind(
            body.project_id ||
            null,

            String(
              body.line_no ||
              ""
            ).slice(
              0,
              100
            ),

            String(
              body.spool_no ||
              ""
            ).slice(
              0,
              100
            ),

            String(
              body.joint_no
            ).slice(
              0,
              100
            ),

            String(
              body.size ||
              ""
            ).slice(
              0,
              50
            ),

            String(
              body.weld_type ||
              ""
            ).slice(
              0,
              50
            ),

            String(
              body.welder_no ||
              ""
            ).slice(
              0,
              100
            ),

            String(
              body.weld_date ||
              ""
            ).slice(
              0,
              30
            ),

            String(
              body.status ||
              "대기"
            ).slice(
              0,
              50
            )
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id
        },
        201
      );
    }
  }


  /* WIR */

  if (
    path ===
    "/api/wirs"
  ) {

    if (
      method === "GET"
    ) {

      const result =
        await env.DB
          .prepare(`
            SELECT
              w.*,
              p.name
              AS project_name
            FROM wirs w
            LEFT JOIN projects p
            ON w.project_id = p.id
            ORDER BY
              w.id DESC
            LIMIT 1000
          `)
          .all();


      return json({
        ok: true,
        data:
          result.results ||
          []
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );


      const result =
        await env.DB
          .prepare(`
            INSERT INTO wirs
            (
              project_id,
              wir_no,
              line_no,
              spool_no,
              joint_no,
              size,
              matl_spec,
              shop_field,
              welding_date,
              welder_no,
              welder_name,
              rt_result,
              remark,
              status,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              ?5,
              ?6,
              ?7,
              ?8,
              ?9,
              ?10,
              ?11,
              ?12,
              ?13,
              ?14,
              datetime('now')
            )
          `)
          .bind(
            body.project_id ||
            null,

            String(
              body.wir_no ||
              ""
            ).slice(0,100),

            String(
              body.line_no ||
              ""
            ).slice(0,100),

            String(
              body.spool_no ||
              ""
            ).slice(0,100),

            String(
              body.joint_no ||
              ""
            ).slice(0,100),

            String(
              body.size ||
              ""
            ).slice(0,50),

            String(
              body.matl_spec ||
              ""
            ).slice(0,100),

            String(
              body.shop_field ||
              ""
            ).slice(0,50),

            String(
              body.welding_date ||
              ""
            ).slice(0,30),

            String(
              body.welder_no ||
              ""
            ).slice(0,100),

            String(
              body.welder_name ||
              ""
            ).slice(0,100),

            String(
              body.rt_result ||
              ""
            ).slice(0,100),

            String(
              body.remark ||
              ""
            ).slice(0,500),

            String(
              body.status ||
              "작성중"
            ).slice(0,50)
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id
        },
        201
      );
    }
  }


  /* INSPECTIONS */

  if (
    path ===
    "/api/inspections"
  ) {

    if (
      method === "GET"
    ) {

      const result =
        await env.DB
          .prepare(`
            SELECT
              i.*,
              p.name
              AS project_name
            FROM
              weld_inspections i
            LEFT JOIN
              projects p
            ON
              i.project_id
              =
              p.id
            ORDER BY
              i.id DESC
            LIMIT 1000
          `)
          .all();


      return json({
        ok: true,
        data:
          result.results ||
          []
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );


      const allowed =
        [
          "확인 필요",
          "OK",
          "WARNING",
          "NG"
        ];


      const overall =
        allowed.includes(
          body.overall
        )
          ?
          body.overall
          :
          "확인 필요";


      const result =
        await env.DB
          .prepare(`
            INSERT INTO
            weld_inspections
            (
              project_id,
              joint_no,
              file_key,
              bead,
              undercut,
              overlap,
              porosity,
              crack,
              discoloration,
              spatter,
              overall,
              cause,
              action,
              quality_score,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              ?5,
              ?6,
              ?7,
              ?8,
              ?9,
              ?10,
              ?11,
              ?12,
              ?13,
              ?14,
              datetime('now')
            )
          `)
          .bind(
            body.project_id ||
            null,

            String(
              body.joint_no ||
              ""
            ).slice(0,100),

            String(
              body.file_key ||
              ""
            ).slice(0,255),

            String(
              body.bead ||
              "확인 필요"
            ).slice(0,50),

            String(
              body.undercut ||
              "확인 필요"
            ).slice(0,50),

            String(
              body.overlap ||
              "확인 필요"
            ).slice(0,50),

            String(
              body.porosity ||
              "확인 필요"
            ).slice(0,50),

            String(
              body.crack ||
              "확인 필요"
            ).slice(0,50),

            String(
              body.discoloration ||
              "확인 필요"
            ).slice(0,50),

            String(
              body.spatter ||
              "확인 필요"
            ).slice(0,50),

            overall,

            String(
              body.cause ||
              ""
            ).slice(
              0,
              1000
            ),

            String(
              body.action ||
              ""
            ).slice(
              0,
              1000
            ),

            Math.max(
              0,
              Math.min(
                100,
                Number(
                  body.quality_score ||
                  0
                )
              )
            )
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id
        },
        201
      );
    }
  }


  /* MATERIAL */

  if (
    path ===
    "/api/materials"
  ) {

    if (
      method === "GET"
    ) {
      return json({
        ok: true,
        data:
          await listRows(
            env,
            "materials"
          )
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );


      const result =
        await env.DB
          .prepare(`
            INSERT INTO materials
            (
              project_id,
              item_name,
              item_no,
              specification,
              quantity,
              status,
              received_date,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              ?5,
              ?6,
              ?7,
              datetime('now')
            )
          `)
          .bind(
            body.project_id ||
            null,

            String(
              body.item_name ||
              ""
            ).slice(0,200),

            String(
              body.item_no ||
              ""
            ).slice(0,200),

            String(
              body.specification ||
              ""
            ).slice(0,200),

            Math.max(
              0,
              Number(
                body.quantity ||
                0
              )
            ),

            String(
              body.status ||
              ""
            ).slice(0,50),

            String(
              body.received_date ||
              ""
            ).slice(0,30)
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id
        },
        201
      );
    }
  }


  /* PRODUCTIVITY */

  if (
    path ===
    "/api/productivity"
  ) {

    if (
      method === "GET"
    ) {
      return json({
        ok: true,
        data:
          await listRows(
            env,
            "productivity"
          )
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );


      const manpower =
        Math.max(
          0,
          Number(
            body.manpower ||
            0
          )
        );


      const qty =
        Math.max(
          0,
          Number(
            body.work_qty ||
            0
          )
        );


      const productivity =
        manpower > 0
          ?
          qty /
          manpower
          :
          0;


      const result =
        await env.DB
          .prepare(`
            INSERT INTO productivity
            (
              project_id,
              work_date,
              manpower,
              work_qty,
              productivity,
              remark,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              ?5,
              ?6,
              datetime('now')
            )
          `)
          .bind(
            body.project_id ||
            null,

            String(
              body.work_date ||
              ""
            ).slice(0,30),

            manpower,

            qty,

            productivity,

            String(
              body.remark ||
              ""
            ).slice(0,500)
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id,
          productivity
        },
        201
      );
    }
  }


  /* PROGRESS */

  if (
    path ===
    "/api/progress"
  ) {

    if (
      method === "GET"
    ) {
      return json({
        ok: true,
        data:
          await listRows(
            env,
            "progress"
          )
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );


      const planned =
        Math.max(
          0,
          Math.min(
            100,
            Number(
              body.planned ||
              0
            )
          )
        );


      const actual =
        Math.max(
          0,
          Math.min(
            100,
            Number(
              body.actual ||
              0
            )
          )
        );


      const result =
        await env.DB
          .prepare(`
            INSERT INTO progress
            (
              project_id,
              category,
              planned,
              actual,
              record_date,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              ?5,
              datetime('now')
            )
          `)
          .bind(
            body.project_id ||
            null,

            String(
              body.category ||
              ""
            ).slice(0,200),

            planned,

            actual,

            String(
              body.record_date ||
              ""
            ).slice(0,30)
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id
        },
        201
      );
    }
  }


  /* PUNCH */

  if (
    path ===
    "/api/punch"
  ) {

    if (
      method === "GET"
    ) {

      return json({
        ok: true,
        data:
          await listRows(
            env,
            "punch_ncr"
          )
      });
    }


    if (
      method === "POST"
    ) {

      const body =
        await readJson(
          request
        );


      const type =
        body.type === "NCR"
          ?
          "NCR"
          :
          "Punch";


      const allowedStatus =
        [
          "OPEN",
          "ACTION",
          "CLOSE"
        ];


      const status =
        allowedStatus.includes(
          body.status
        )
          ?
          body.status
          :
          "OPEN";


      const result =
        await env.DB
          .prepare(`
            INSERT INTO punch_ncr
            (
              project_id,
              type,
              item_no,
              description,
              owner,
              status,
              created_at
            )
            VALUES
            (
              ?1,
              ?2,
              ?3,
              ?4,
              ?5,
              ?6,
              datetime('now')
            )
          `)
          .bind(
            body.project_id ||
            null,

            type,

            String(
              body.item_no ||
              ""
            ).slice(0,100),

            String(
              body.description ||
              ""
            ).slice(
              0,
              2000
            ),

            String(
              body.owner ||
              ""
            ).slice(0,100),

            status
          )
          .run();


      return json(
        {
          ok: true,
          id:
            result.meta
              .last_row_id
        },
        201
      );
    }
  }


  /* DASHBOARD */

  if (
    path ===
      "/api/dashboard" &&
    method === "GET"
  ) {

    const [
      projects,
      field_welds,
      wirs,
      inspections,
      materials,
      punch_ncr,
      productivity,
      progress
    ] =
      await Promise.all([
        countRows(
          env,
          "projects"
        ),

        countRows(
          env,
          "field_welds"
        ),

        countRows(
          env,
          "wirs"
        ),

        countRows(
          env,
          "weld_inspections"
        ),

        countRows(
          env,
          "materials"
        ),

        countRows(
          env,
          "punch_ncr"
        ),

        countRows(
          env,
          "productivity"
        ),

        countRows(
          env,
          "progress"
        )
      ]);


    const openPunch =
      await env.DB
        .prepare(`
          SELECT
            COUNT(*)
            AS c
          FROM
            punch_ncr
          WHERE
            UPPER(status)
            !=
            'CLOSE'
        `)
        .first();


    return json({
      ok: true,

      data: {
        projects,
        field_welds,
        wirs,
        inspections,
        materials,
        punch_ncr,
        productivity,
        progress,

        open_punch:
          Number(
            openPunch?.c ||
            0
          )
      }
    });
  }


  /* R2 아직 미사용 */

  if (
    path ===
      "/api/files" ||
    path.startsWith(
      "/api/files/"
    )
  ) {

    return json(
      {
        ok: false,

        status:
          "R2_NOT_ENABLED",

        message:
          "R2 활성화 후 원본 파일 저장 기능을 사용할 수 있습니다."
      },
      501
    );
  }


  /* AI 아직 미연결 */

  if (
    path.startsWith(
      "/api/ai/"
    )
  ) {

    return json(
      {
        ok: false,

        status:
          "AI_NOT_CONNECTED",

        message:
          "AI API 연결 전 상태입니다."
      },
      501
    );
  }


  return error(
    "QCAI API 경로를 찾을 수 없습니다.",
    404
  );
}


/* =========================================================
   ★ ES MODULE WORKER
========================================================= */

export default {

  async fetch(
    request,
    env,
    ctx
  ) {

    const url =
      new URL(
        request.url
      );


    try {


      /* HEALTH */

      if (
        url.pathname ===
        "/api/health"
      ) {

        return securityHeaders(
          json({
            ok: true,

            service:
              "QCAI Engine",

            version:
              "2.1",

            module_worker:
              true,

            d1:
              !!env.DB,

            domain:
              env.APP_DOMAIN ||
              "qcaii.store"
          })
        );
      }


      /* AUTH */

      if (
        url.pathname.startsWith(
          "/api/auth/"
        )
      ) {

        const result =
          await handleAuth(
            request,
            env,
            url
          );


        if (result) {

          return securityHeaders(
            result
          );
        }
      }


      /* API */

      if (
        url.pathname.startsWith(
          "/api/"
        )
      ) {

        const method =
          request.method
            .toUpperCase();


        if (
          [
            "POST",
            "PUT",
            "PATCH",
            "DELETE"
          ].includes(method)
          &&
          !validOrigin(request)
        ) {

          return securityHeaders(
            error(
              "허용되지 않은 Origin입니다.",
              403
            )
          );
        }


        const session =
          await verifySession(
            request,
            env
          );


        if (!session) {

          return securityHeaders(
            error(
              "로그인이 필요합니다.",
              401
            )
          );
        }


        const result =
          await handleApi(
            request,
            env,
            url
          );


        return securityHeaders(
          result
        );
      }


      /* STATIC FRONTEND */

      const staticResponse =
        await env.ASSETS.fetch(
          request
        );


      return securityHeaders(
        staticResponse
      );


    } catch (err) {

      console.error(
        "QCAI Worker Error:",
        err
      );


      return securityHeaders(
        json(
          {
            ok: false,

            error:
              "서버 처리 중 오류가 발생했습니다."
          },
          500
        )
      );
    }
  }
};
