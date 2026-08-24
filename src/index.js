
const json = (data, status=200, headers={}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });

const bad = (message, status=400) => json({ok:false, error:message}, status);

async function bodyJson(request) {
  try { return await request.json(); }
  catch { return null; }
}

function corsHeaders(request) {
  const origin = request.headers.get("Origin");
  return origin ? {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Vary": "Origin"
  } : {};
}

async function listRows(env, table) {
  const result = await env.DB.prepare(`SELECT * FROM ${table} ORDER BY id DESC LIMIT 500`).all();
  return result.results || [];
}

async function handleApi(request, env, url) {
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...corsHeaders(request),
        "Access-Control-Allow-Methods":"GET,POST,PUT,DELETE,OPTIONS",
        "Access-Control-Allow-Headers":"Content-Type,Authorization"
      }
    });
  }

  if (path === "/api/health" && method === "GET") {
    return json({
      ok:true,
      service:"QCAI Engine",
      version:"1.0",
      d1:!!env.DB,
      r2:!!env.FILES,
      time:new Date().toISOString()
    }, 200, corsHeaders(request));
  }

  if (path === "/api/projects") {
    if (method === "GET") return json(await listRows(env, "projects"), 200, corsHeaders(request));
    if (method === "POST") {
      const b = await bodyJson(request);
      if (!b?.name) return bad("project name required");
      const r = await env.DB.prepare(
        `INSERT INTO projects(name,client,site,status,created_at) VALUES(?1,?2,?3,?4,datetime('now'))`
      ).bind(b.name, b.client || "", b.site || "", b.status || "진행중").run();
      return json({ok:true,id:r.meta.last_row_id}, 201, corsHeaders(request));
    }
  }

  if (path === "/api/field-welds") {
    if (method === "GET") return json(await listRows(env, "field_welds"), 200, corsHeaders(request));
    if (method === "POST") {
      const b = await bodyJson(request);
      if (!b?.joint_no) return bad("joint_no required");
      const r = await env.DB.prepare(
        `INSERT INTO field_welds(project_id,line_no,spool_no,joint_no,size,weld_type,welder_no,weld_date,status,created_at)
         VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,datetime('now'))`
      ).bind(
        b.project_id || null, b.line_no || "", b.spool_no || "", b.joint_no,
        b.size || "", b.weld_type || "", b.welder_no || "", b.weld_date || "", b.status || "대기"
      ).run();
      return json({ok:true,id:r.meta.last_row_id}, 201, corsHeaders(request));
    }
  }

  if (path === "/api/wirs") {
    if (method === "GET") return json(await listRows(env, "wirs"), 200, corsHeaders(request));
    if (method === "POST") {
      const b = await bodyJson(request);
      const r = await env.DB.prepare(
        `INSERT INTO wirs(project_id,wir_no,line_no,spool_no,joint_no,size,matl_spec,shop_field,welding_date,
          welder_no,welder_name,rt_result,remark,status,created_at)
         VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,datetime('now'))`
      ).bind(
        b.project_id || null,b.wir_no||"",b.line_no||"",b.spool_no||"",b.joint_no||"",
        b.size||"",b.matl_spec||"",b.shop_field||"",b.welding_date||"",b.welder_no||"",
        b.welder_name||"",b.rt_result||"",b.remark||"",b.status||"작성중"
      ).run();
      return json({ok:true,id:r.meta.last_row_id}, 201, corsHeaders(request));
    }
  }

  if (path === "/api/inspections") {
    if (method === "GET") return json(await listRows(env, "weld_inspections"), 200, corsHeaders(request));
    if (method === "POST") {
      const b = await bodyJson(request);
      const r = await env.DB.prepare(
        `INSERT INTO weld_inspections(project_id,joint_no,file_key,bead,undercut,overlap,porosity,crack,
          discoloration,spatter,overall,cause,action,quality_score,created_at)
         VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,datetime('now'))`
      ).bind(
        b.project_id||null,b.joint_no||"",b.file_key||"",b.bead||"확인 필요",b.undercut||"확인 필요",
        b.overlap||"확인 필요",b.porosity||"확인 필요",b.crack||"확인 필요",
        b.discoloration||"확인 필요",b.spatter||"확인 필요",b.overall||"확인 필요",
        b.cause||"",b.action||"",b.quality_score||0
      ).run();
      return json({ok:true,id:r.meta.last_row_id}, 201, corsHeaders(request));
    }
  }

  if (path === "/api/files" && method === "POST") {
    if (!env.FILES) return bad("R2 binding FILES is not configured", 500);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return bad("file required");
    const key = `${new Date().toISOString().slice(0,10)}/${crypto.randomUUID()}-${file.name.replace(/[^\w.\-]+/g,"_")}`;
    await env.FILES.put(key, file.stream(), {
      httpMetadata: {contentType:file.type || "application/octet-stream"},
      customMetadata: {
        project_id:String(form.get("project_id") || ""),
        category:String(form.get("category") || "")
      }
    });
    await env.DB.prepare(
      `INSERT INTO files(project_id,category,original_name,r2_key,content_type,size_bytes,created_at)
       VALUES(?1,?2,?3,?4,?5,?6,datetime('now'))`
    ).bind(
      form.get("project_id") || null,
      form.get("category") || "",
      file.name,
      key,
      file.type || "application/octet-stream",
      file.size
    ).run();
    return json({ok:true,key,name:file.name,size:file.size}, 201, corsHeaders(request));
  }

  if (path.startsWith("/api/files/") && method === "GET") {
    if (!env.FILES) return bad("R2 binding FILES is not configured", 500);
    const key = decodeURIComponent(path.slice("/api/files/".length));
    const obj = await env.FILES.get(key);
    if (!obj) return new Response("Not found",{status:404});
    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set("etag", obj.httpEtag);
    return new Response(obj.body,{headers});
  }

  if (path === "/api/dashboard" && method === "GET") {
    const q = async (table) => {
      const r = await env.DB.prepare(`SELECT COUNT(*) c FROM ${table}`).first();
      return r?.c || 0;
    };
    return json({
      projects:await q("projects"),
      drawings:await q("files"),
      field_welds:await q("field_welds"),
      wirs:await q("wirs"),
      inspections:await q("weld_inspections")
    }, 200, corsHeaders(request));
  }

  if (path.startsWith("/api/ai/")) {
    return json({
      ok:false,
      status:"not_configured",
      message:"AI API connector placeholder. Configure secrets/provider before enabling."
    }, 501, corsHeaders(request));
  }

  return bad("API route not found", 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env, url);
      } catch (err) {
        return json({ok:false,error:String(err?.message || err)},500);
      }
    }

    // Static frontend assets
    return env.ASSETS.fetch(request);
  }
};
