const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });

const bad = (message, status = 400) =>
  json({ ok: false, error: message }, status);

async function bodyJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function listRows(env, table, limit = 500) {
  const r = await env.DB
    .prepare(`SELECT * FROM ${table} ORDER BY id DESC LIMIT ?1`)
    .bind(limit)
    .all();

  return r.results || [];
}

async function countRows(env, table) {
  const r = await env.DB
    .prepare(`SELECT COUNT(*) AS c FROM ${table}`)
    .first();

  return Number(r?.c || 0);
}

async function handleApi(request, env, url) {

  const path = url.pathname;
  const method = request.method.toUpperCase();

  // ============================
  // HEALTH
  // ============================

  if (path === "/api/health" && method === "GET") {
    return json({
      ok: true,
      service: "QCAI Engine",
      version: "1.2.0",
      d1: !!env.DB,
      r2: !!env.FILES,
      domain: env.APP_DOMAIN || "qcaii.store",
      time: new Date().toISOString()
    });
  }

  // ============================
  // PROJECTS
  // ============================

  if (path === "/api/projects") {

    if (method === "GET") {

      return json({
        ok: true,
        data: await listRows(env, "projects")
      });

    }

    if (method === "POST") {

      const b = await bodyJson(request);

      if (!b?.name) {
        return bad("프로젝트명이 필요합니다.");
      }

      const r = await env.DB.prepare(`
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
        b.name,
        b.client || "",
        b.site || "",
        b.status || "진행중"
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id
      }, 201);
    }
  }

  // ============================
  // FIELD WELD
  // ============================

  if (path === "/api/field-welds") {

    if (method === "GET") {

      const r = await env.DB.prepare(`
        SELECT
          fw.*,
          p.name AS project_name
        FROM field_welds fw
        LEFT JOIN projects p
          ON fw.project_id = p.id
        ORDER BY fw.id DESC
        LIMIT 1000
      `).all();

      return json({
        ok: true,
        data: r.results || []
      });
    }

    if (method === "POST") {

      const b = await bodyJson(request);

      if (!b?.joint_no) {
        return bad("Joint No.가 필요합니다.");
      }

      const r = await env.DB.prepare(`
        INSERT INTO field_welds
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
        b.project_id || null,
        b.line_no || "",
        b.spool_no || "",
        b.joint_no,
        b.size || "",
        b.weld_type || "",
        b.welder_no || "",
        b.weld_date || "",
        b.status || "대기"
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id
      }, 201);
    }
  }

  // ============================
  // WIR
  // ============================

  if (path === "/api/wirs") {

    if (method === "GET") {

      const r = await env.DB.prepare(`
        SELECT
          w.*,
          p.name AS project_name
        FROM wirs w
        LEFT JOIN projects p
          ON w.project_id = p.id
        ORDER BY w.id DESC
        LIMIT 1000
      `).all();

      return json({
        ok: true,
        data: r.results || []
      });
    }

    if (method === "POST") {

      const b = await bodyJson(request);

      const r = await env.DB.prepare(`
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
        b.project_id || null,
        b.wir_no || "",
        b.line_no || "",
        b.spool_no || "",
        b.joint_no || "",
        b.size || "",
        b.matl_spec || "",
        b.shop_field || "",
        b.welding_date || "",
        b.welder_no || "",
        b.welder_name || "",
        b.rt_result || "",
        b.remark || "",
        b.status || "작성중"
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id
      }, 201);
    }
  }

  // ============================
  // WELD INSPECTION
  // ============================

  if (path === "/api/inspections") {

    if (method === "GET") {

      const r = await env.DB.prepare(`
        SELECT
          i.*,
          p.name AS project_name
        FROM weld_inspections i
        LEFT JOIN projects p
          ON i.project_id = p.id
        ORDER BY i.id DESC
        LIMIT 1000
      `).all();

      return json({
        ok: true,
        data: r.results || []
      });
    }

    if (method === "POST") {

      const b = await bodyJson(request);

      const r = await env.DB.prepare(`
        INSERT INTO weld_inspections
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
        b.project_id || null,
        b.joint_no || "",
        b.file_key || "",
        b.bead || "확인 필요",
        b.undercut || "확인 필요",
        b.overlap || "확인 필요",
        b.porosity || "확인 필요",
        b.crack || "확인 필요",
        b.discoloration || "확인 필요",
        b.spatter || "확인 필요",
        b.overall || "확인 필요",
        b.cause || "",
        b.action || "",
        Number(b.quality_score || 0)
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id
      }, 201);
    }
  }

  // ============================
  // MATERIALS
  // ============================

  if (path === "/api/materials") {

    if (method === "GET") {
      return json({
        ok: true,
        data: await listRows(env, "materials")
      });
    }

    if (method === "POST") {

      const b = await bodyJson(request);

      const r = await env.DB.prepare(`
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
        b.project_id || null,
        b.item_name || "",
        b.item_no || "",
        b.specification || "",
        Number(b.quantity || 0),
        b.status || "",
        b.received_date || ""
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id
      }, 201);
    }
  }

  // ============================
  // PRODUCTIVITY
  // ============================

  if (path === "/api/productivity") {

    if (method === "GET") {
      return json({
        ok: true,
        data: await listRows(env, "productivity")
      });
    }

    if (method === "POST") {

      const b = await bodyJson(request);

      const manpower = Number(b.manpower || 0);
      const qty = Number(b.work_qty || 0);

      const productivity =
        Number(b.productivity || 0) ||
        (manpower > 0 ? qty / manpower : 0);

      const r = await env.DB.prepare(`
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
        b.project_id || null,
        b.work_date || "",
        manpower,
        qty,
        productivity,
        b.remark || ""
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id,
        productivity
      }, 201);
    }
  }

  // ============================
  // PROGRESS
  // ============================

  if (path === "/api/progress") {

    if (method === "GET") {

      return json({
        ok: true,
        data: await listRows(env, "progress")
      });
    }

    if (method === "POST") {

      const b = await bodyJson(request);

      const r = await env.DB.prepare(`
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
        b.project_id || null,
        b.category || "",
        Number(b.planned || 0),
        Number(b.actual || 0),
        b.record_date || ""
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id
      }, 201);
    }
  }

  // ============================
  // PUNCH / NCR
  // ============================

  if (path === "/api/punch") {

    if (method === "GET") {

      return json({
        ok: true,
        data: await listRows(env, "punch_ncr")
      });
    }

    if (method === "POST") {

      const b = await bodyJson(request);

      const r = await env.DB.prepare(`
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
        b.project_id || null,
        b.type || "Punch",
        b.item_no || "",
        b.description || "",
        b.owner || "",
        b.status || "OPEN"
      )
      .run();

      return json({
        ok: true,
        id: r.meta.last_row_id
      }, 201);
    }
  }

  // ============================
  // DASHBOARD
  // ============================

  if (path === "/api/dashboard" && method === "GET") {

    const [
      projects,
      field_welds,
      wirs,
      inspections,
      materials,
      punch_ncr,
      productivity,
      progress
    ] = await Promise.all([
      countRows(env, "projects"),
      countRows(env, "field_welds"),
      countRows(env, "wirs"),
      countRows(env, "weld_inspections"),
      countRows(env, "materials"),
      countRows(env, "punch_ncr"),
      countRows(env, "productivity"),
      countRows(env, "progress")
    ]);

    const openPunch =
      await env.DB.prepare(`
        SELECT COUNT(*) AS c
        FROM punch_ncr
        WHERE UPPER(status) != 'CLOSE'
      `).first();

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
        open_punch: Number(openPunch?.c || 0)
      }
    });
  }

  // ============================
  // FILES - R2 LATER
  // ============================

  if (
    path === "/api/files" ||
    path.startsWith("/api/files/")
  ) {
    return json({
      ok: false,
      status: "R2_NOT_ENABLED",
      message: "R2 활성화 후 파일 저장 기능을 사용할 수 있습니다."
    }, 501);
  }

  // ============================
  // AI LATER
  // ============================

  if (path.startsWith("/api/ai/")) {
    return json({
      ok: false,
      status: "AI_NOT_CONNECTED",
      message: "외부 AI API 연결 전 상태입니다."
    }, 501);
  }

  return bad(
    "QCAI API 경로를 찾을 수 없습니다.",
    404
  );
}

export default {

  async fetch(request, env) {

    const url =
      new URL(request.url);

    try {

      if (
        url.pathname.startsWith("/api/")
      ) {

        return await handleApi(
          request,
          env,
          url
        );

      }

      return env.ASSETS.fetch(request);

    } catch (err) {

      return json({
        ok: false,
        error:
          String(err?.message || err),
        engine:
          "QCAI"
      }, 500);

    }

  }

};
