import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { RecordEntry, RecordKind, Settings, Preset } from "@/types";

const DEFAULT_FORMS = ["视频", "图片", "文字", "音频", "想象"];
const DEFAULT_TOOLS = ["手", "玩具", "其他"];
/** 多人紀錄的預設行為選項（對象庫預設為空，由使用者自行新增暱稱） */
const DEFAULT_ACTS = ["親吻", "愛撫", "口交", "插入", "戴套"];

const DEFAULT_PRESETS: Preset[] = [
  { id: "p1", name: "视频 + 手", forms: ["视频"], tools: ["手"] },
  { id: "p2", name: "音频 + 玩具", forms: ["音频"], tools: ["玩具"] },
  { id: "p3", name: "小说 + 手", forms: ["文字"], tools: ["手"] },
];

const DEFAULT_SETTINGS: Settings = {
  forms: [...DEFAULT_FORMS],
  tools: [...DEFAULT_TOOLS],
  partners: [],
  acts: [...DEFAULT_ACTS],
  presets: DEFAULT_PRESETS,
  reminder: {
    enabled: false,
    sound: true,
    mode: "daily",
    time: "22:00",
    weekdays: [1, 2, 3, 4, 5],
    intervalHours: 24,
  },
  lock: { enabled: false },
  showFloatingTimer: true,
  overlayTimer: true,
};

// 旧材料 → 形式 / 道具 的最佳映射
const KNOWN_FORMS = new Set(DEFAULT_FORMS);

function classifyOldMaterial(name: string): "form" | "tool" {
  if (KNOWN_FORMS.has(name)) return "form";
  // 含"玩具""手""棒""环""杯""丹""药""其他" → tool
  if (/玩具|手|其他|棒|环|杯|丹|药/.test(name)) return "tool";
  return "tool"; // 默认归道具
}

function splitMaterials(materials: string[] | undefined): { forms: string[]; tools: string[] } {
  if (!Array.isArray(materials) || materials.length === 0) {
    return { forms: [], tools: [] };
  }
  const forms: string[] = [];
  const tools: string[] = [];
  for (const m of materials) {
    const bucket = classifyOldMaterial(m);
    if (bucket === "form") forms.push(m);
    else tools.push(m);
  }
  return { forms, tools };
}

/** 舊版或外部匯入的紀錄：欄位可能缺漏或型別不符 */
type LegacyRecord = Partial<Record<keyof RecordEntry, unknown>> & { materials?: unknown };

const toStringList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

/**
 * 把任意來源（舊版持久化資料 / 匯入的備份檔）的紀錄正規化為 RecordEntry。
 * 時間戳無效者回傳 null（交由呼叫端過濾），避免統計與圖表出現 NaN。
 */
function normalizeRecord(raw: unknown): RecordEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as LegacyRecord;
  const isValidTs = (v: number) => Number.isFinite(v) && v > 0;
  // 發生時間缺失時退回建立時間，盡量保住使用者的紀錄；兩者皆無效才捨棄
  const timestamp = isValidTs(Number(r.timestamp)) ? Number(r.timestamp) : Number(r.createdAt);
  if (!isValidTs(timestamp)) return null;
  // 兼容旧格式：只有 materials，拆分为 forms / tools
  const { forms: f2, tools: t2 } = splitMaterials(toStringList(r.materials));
  const createdAt = Number(r.createdAt);
  const duration = Number(r.duration);
  // v7 之前沒有類型欄位：一律視為自慰（solo）
  const kind: RecordKind = r.kind === "partner" ? "partner" : "solo";
  return {
    id: typeof r.id === "string" && r.id ? r.id : genId(),
    timestamp,
    kind,
    duration: Number.isFinite(duration) && duration > 0 ? duration : 0,
    forms: [...new Set([...toStringList(r.forms), ...f2])],
    tools: [...new Set([...toStringList(r.tools), ...t2])],
    partners: [...new Set(toStringList(r.partners))],
    acts: [...new Set(toStringList(r.acts))],
    note: typeof r.note === "string" && r.note ? r.note : undefined,
    createdAt: isValidTs(createdAt) ? createdAt : timestamp,
    // 旧数据（v5 之前）没有来源标记，一律按"补录"计
    isTimerEntry: r.isTimerEntry === true,
  };
}

function normalizeRecords(list: unknown): RecordEntry[] {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeRecord).filter((r): r is RecordEntry => r !== null);
}

interface RecordState {
  records: RecordEntry[];
  settings: Settings;

  addRecord: (input: Omit<RecordEntry, "id" | "createdAt">) => void;
  updateRecord: (id: string, patch: Partial<Omit<RecordEntry, "id" | "createdAt">>) => void;
  deleteRecord: (id: string) => void;
  restoreRecord: (record: RecordEntry) => void;
  clearAll: () => void;

  setReminder: (patch: Partial<Settings["reminder"]>) => void;

  setLock: (patch: Partial<Settings["lock"]>) => void;

  setShowFloatingTimer: (v: boolean) => void;

  setShowOverlayTimer: (v: boolean) => void;

  addForm: (name: string) => void;
  removeForm: (name: string) => void;
  addTool: (name: string) => void;
  removeTool: (name: string) => void;
  addPartner: (name: string) => void;
  addAct: (name: string) => void;

  addPreset: (name: string, forms: string[], tools: string[]) => void;
  removePreset: (id: string) => void;

  /** 以備份檔內容取代全部紀錄；回傳實際匯入（通過驗證）的筆數，0 筆有效時不覆蓋現有資料 */
  importData: (records: unknown[]) => number;
  exportData: () => RecordEntry[];

  /** 危险：彻底清空本地记录/设置/预设（并清除旧版遗留的 zwba_deleted） */
  resetAll: () => void;
}

function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const useRecordStore = create<RecordState>()(
  persist(
    (set, get) => ({
      records: [],
      settings: DEFAULT_SETTINGS,

      addRecord: (input) =>
        set((state) => ({
          records: [
            ...state.records,
            {
              ...input,
              id: genId(),
              createdAt: Date.now(),
              // 默认值：没传时按"补录"处理（false）。计时按钮来源会显式传 true
              isTimerEntry: input.isTimerEntry ?? false,
            },
          ],
        })),

      updateRecord: (id, patch) =>
        set((state) => ({
          records: state.records.map((r) =>
            r.id === id ? { ...r, ...patch } : r,
          ),
        })),

      deleteRecord: (id) =>
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        })),

      restoreRecord: (record) =>
        set((state) => {
          // 已存在则不重复插入
          if (state.records.some((r) => r.id === record.id)) return state;
          return { records: [...state.records, record] };
        }),

      clearAll: () => set({ records: [] }),

      setReminder: (patch) =>
        set((state) => ({
          settings: { ...state.settings, reminder: { ...state.settings.reminder, ...patch } },
        })),

      setLock: (patch) =>
        set((state) => ({
          settings: { ...state.settings, lock: { ...state.settings.lock, ...patch } },
        })),

      setShowFloatingTimer: (v) =>
        set((state) => ({
          settings: { ...state.settings, showFloatingTimer: v },
        })),

      setShowOverlayTimer: (v) =>
        set((state) => ({
          settings: { ...state.settings, overlayTimer: v },
        })),

      addForm: (name) =>
        set((state) => {
          const trimmed = name.trim();
          if (!trimmed || state.settings.forms.includes(trimmed)) return state;
          return {
            settings: { ...state.settings, forms: [...state.settings.forms, trimmed] },
          };
        }),

      removeForm: (name) =>
        set((state) => ({
          settings: { ...state.settings, forms: state.settings.forms.filter((f) => f !== name) },
        })),

      addTool: (name) =>
        set((state) => {
          const trimmed = name.trim();
          if (!trimmed || state.settings.tools.includes(trimmed)) return state;
          return {
            settings: { ...state.settings, tools: [...state.settings.tools, trimmed] },
          };
        }),

      removeTool: (name) =>
        set((state) => ({
          settings: { ...state.settings, tools: state.settings.tools.filter((t) => t !== name) },
        })),

      addPartner: (name) =>
        set((state) => {
          const trimmed = name.trim();
          if (!trimmed || state.settings.partners.includes(trimmed)) return state;
          return {
            settings: { ...state.settings, partners: [...state.settings.partners, trimmed] },
          };
        }),

      addAct: (name) =>
        set((state) => {
          const trimmed = name.trim();
          if (!trimmed || state.settings.acts.includes(trimmed)) return state;
          return {
            settings: { ...state.settings, acts: [...state.settings.acts, trimmed] },
          };
        }),

      addPreset: (name, forms, tools) =>
        set((state) => {
          const trimmed = name.trim();
          if (!trimmed) return state;
          const preset: Preset = { id: genId(), name: trimmed, forms, tools };
          return {
            settings: { ...state.settings, presets: [...state.settings.presets, preset] },
          };
        }),

      removePreset: (id) =>
        set((state) => ({
          settings: { ...state.settings, presets: state.settings.presets.filter((p) => p.id !== id) },
        })),

      importData: (records) => {
        const normalized = normalizeRecords(records);
        // 檔案裡有東西卻沒有任何有效紀錄 → 視為選錯檔，保留現有資料不覆蓋
        if (records.length > 0 && normalized.length === 0) return 0;
        set({ records: normalized });
        return normalized.length;
      },

      exportData: () => get().records,

      resetAll: () => {
        try {
          localStorage.removeItem("zwba_deleted");
        } catch {
          // 静默
        }
        set({
          records: [],
          settings: DEFAULT_SETTINGS,
        });
      },
    }),
    {
      name: "zwba_store",
      version: 7,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ records: state.records, settings: state.settings }),
      migrate: (persistedRaw: unknown) => {
        // 处理版本缺失或低版本（舊資料欄位型別不可信，逐一驗證）
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const persisted = (persistedRaw ?? {}) as { records?: unknown; settings?: any };
        const s = persisted.settings ?? {};
        // v4：移除已废弃的 dailyGoal 字段
        const { dailyGoal: _droppedGoal, ...restSettings } = s;

        // 合并默认设置（保障新增字段齐全）
        const mergedSettings: Settings = {
          ...DEFAULT_SETTINGS,
          ...restSettings,
          forms: Array.isArray(s.forms) && s.forms.length > 0 ? s.forms : [...DEFAULT_FORMS],
          tools: Array.isArray(s.tools) && s.tools.length > 0 ? s.tools : [...DEFAULT_TOOLS],
          // v7：新增多人紀錄的對象庫與行為庫
          partners: toStringList(s.partners),
          acts: Array.isArray(s.acts) && s.acts.length > 0 ? toStringList(s.acts) : [...DEFAULT_ACTS],
          presets: Array.isArray(s.presets) && s.presets.length > 0 ? s.presets : DEFAULT_PRESETS,
          showFloatingTimer: typeof s.showFloatingTimer === "boolean" ? s.showFloatingTimer : true,
          overlayTimer: typeof s.overlayTimer === "boolean" ? s.overlayTimer : true,
          lock: {
            ...DEFAULT_SETTINGS.lock,
            ...(s.lock ?? {}),
          },
          reminder: {
            ...DEFAULT_SETTINGS.reminder,
            ...(s.reminder ?? {}),
            mode: ((): Settings["reminder"]["mode"] => {
              const m = s.reminder?.mode;
              return m === "weekly" || m === "interval" ? m : "daily";
            })(),
            weekdays: Array.isArray(s.reminder?.weekdays) && s.reminder.weekdays.length > 0
              ? s.reminder.weekdays
              : [...DEFAULT_SETTINGS.reminder.weekdays],
            intervalHours:
              typeof s.reminder?.intervalHours === "number" && s.reminder.intervalHours > 0
                ? s.reminder.intervalHours
                : DEFAULT_SETTINGS.reminder.intervalHours,
          },
        };

        // 迁移 records：materials 拆分为 forms/tools、补齐 isTimerEntry（v5）、
        // 补齐 kind / partners / acts（v7）、过滤无效时间戳
        const migratedRecords = normalizeRecords(persisted.records);

        return {
          ...persisted,
          records: migratedRecords,
          settings: mergedSettings,
        };
      },
    },
  ),
);
