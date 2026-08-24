
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS projects(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  client TEXT DEFAULT '',
  site TEXT DEFAULT '',
  status TEXT DEFAULT '진행중',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS field_welds(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER,
  line_no TEXT DEFAULT '',
  spool_no TEXT DEFAULT '',
  joint_no TEXT NOT NULL,
  size TEXT DEFAULT '',
  weld_type TEXT DEFAULT '',
  welder_no TEXT DEFAULT '',
  weld_date TEXT DEFAULT '',
  status TEXT DEFAULT '대기',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wirs(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER,
  wir_no TEXT DEFAULT '',
  line_no TEXT DEFAULT '',
  spool_no TEXT DEFAULT '',
  joint_no TEXT DEFAULT '',
  size TEXT DEFAULT '',
  matl_spec TEXT DEFAULT '',
  shop_field TEXT DEFAULT '',
  welding_date TEXT DEFAULT '',
  welder_no TEXT DEFAULT '',
  welder_name TEXT DEFAULT '',
  rt_result TEXT DEFAULT '',
  remark TEXT DEFAULT '',
  status TEXT DEFAULT '작성중',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS weld_inspections(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER,
  joint_no TEXT DEFAULT '',
  file_key TEXT DEFAULT '',
  bead TEXT DEFAULT '확인 필요',
  undercut TEXT DEFAULT '확인 필요',
  overlap TEXT DEFAULT '확인 필요',
  porosity TEXT DEFAULT '확인 필요',
  crack TEXT DEFAULT '확인 필요',
  discoloration TEXT DEFAULT '확인 필요',
  spatter TEXT DEFAULT '확인 필요',
  overall TEXT DEFAULT '확인 필요',
  cause TEXT DEFAULT '',
  action TEXT DEFAULT '',
  quality_score INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS files(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER,
  category TEXT DEFAULT '',
  original_name TEXT NOT NULL,
  r2_key TEXT NOT NULL UNIQUE,
  content_type TEXT DEFAULT '',
  size_bytes INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_field_joint ON field_welds(joint_no);
CREATE INDEX IF NOT EXISTS idx_wir_joint ON wirs(joint_no);
CREATE INDEX IF NOT EXISTS idx_insp_joint ON weld_inspections(joint_no);
