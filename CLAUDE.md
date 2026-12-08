# Claude Code 專案指引

@AGENTS.md

## Claude Code 專屬快捷指令（Slash Commands）

本專案已在 `.claude/commands/` 配置專用工作流指令（與 Antigravity `.agents/skills/` 共用底層規範）：

- `/release <version> [notes]`：依標準流程執行全專案 6 處版本同步、更新 `CHANGELOG.md`、執行型別/Lint/Build 驗證並準備發版。
- `/supabase-migration <description>`：依專案冪等與 RLS 隱私安全規範新增編號 SQL 遷移腳本至 `supabase/migrations/`。
- `/android-build`：檢查 macOS JDK 17 / Android SDK 環境、同步 Capacitor 並編譯產出 `ziweiba.apk`。
