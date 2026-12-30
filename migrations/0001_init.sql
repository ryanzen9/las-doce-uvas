-- Las Doce Uvas · 跨年 12 颗幸运葡萄
-- 全球完成榜：id 自增且不复用，天然作为“全球第 N 位”的先后名次。
CREATE TABLE IF NOT EXISTS completions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  share_code TEXT NOT NULL UNIQUE,
  nickname TEXT NOT NULL,
  edit_token_hash TEXT NOT NULL,
  duration_ms INTEGER NOT NULL CHECK (duration_ms BETWEEN 10000 AND 21600000),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_completions_created_at ON completions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_completions_duration ON completions (duration_ms ASC);
