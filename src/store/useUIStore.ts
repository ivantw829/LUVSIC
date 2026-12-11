import { create } from "zustand";
import type { RecordKind, ViewKey } from "@/types";

/** 計時開始時選定的內容（類型、形式、道具、對象、行為） */
export interface TimerSelection {
  kind: RecordKind;
  forms: string[];
  tools: string[];
  partners: string[];
  acts: string[];
}

interface TimerState extends TimerSelection {
  running: boolean;
  startTime: number | null;
}

const EMPTY_SELECTION: TimerSelection = { kind: "solo", forms: [], tools: [], partners: [], acts: [] };

const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

/** 把 localStorage 讀到的任意物件正規化為 TimerSelection（相容只有 forms/tools 的舊格式） */
function toSelection(p: Record<string, unknown>): TimerSelection {
  return {
    kind: p.kind === "partner" ? "partner" : "solo",
    forms: strList(p.forms),
    tools: strList(p.tools),
    partners: strList(p.partners),
    acts: strList(p.acts),
  };
}

/* ---------------------------------------------------------------------------
 * 計時狀態持久化：startTime 用牆鐘時間，App 被殺/退出後重開，
 * 依據 startTime 與當前時間差即可繼續"真實計時"。
 * ------------------------------------------------------------------------- */
const TIMER_STATE_KEY = "ziweiba_timer_state";
const TIMER_LAST_KEY = "ziweiba_timer_last"; // 上次計時用的形式/道具

function hydrateTimer(): TimerState {
  try {
    const raw = localStorage.getItem(TIMER_STATE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (
        p &&
        p.running === true &&
        typeof p.startTime === "number" &&
        Array.isArray(p.forms) &&
        Array.isArray(p.tools) &&
        p.startTime <= Date.now() + 5000
      ) {
        return { running: true, startTime: p.startTime, ...toSelection(p) };
      }
    }
  } catch {
    /* ignore */
  }
  return { running: false, startTime: null, ...EMPTY_SELECTION };
}

function persistTimer(timer: TimerState) {
  try {
    if (timer.running) localStorage.setItem(TIMER_STATE_KEY, JSON.stringify(timer));
    else localStorage.removeItem(TIMER_STATE_KEY);
  } catch {
    /* ignore */
  }
}

function persistLastSelection(selection: TimerSelection) {
  try {
    localStorage.setItem(TIMER_LAST_KEY, JSON.stringify(selection));
  } catch {
    /* ignore */
  }
}

/** 讀取上次計時使用的類型與選項（供開始計時時預填） */
export function getLastTimerSelection(): TimerSelection {
  try {
    const raw = localStorage.getItem(TIMER_LAST_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === "object") return toSelection(p);
    }
  } catch {
    /* ignore */
  }
  return { ...EMPTY_SELECTION };
}

interface UIState {
  view: ViewKey;
  editingId: string | null;
  /** 進入記錄頁時是否直接展開「補錄一條」表單 */
  manualIntent: boolean;
  /** 記錄頁目前的子分頁 */
  recordTab: "new" | "history";
  /** 進入編輯前所在的位置，編輯完成或取消後返回 */
  editReturn: { view: ViewKey; recordTab: "new" | "history" } | null;
  timer: TimerState;

  // 彈窗控制
  showTimerStart: boolean;
  showTimerStop: boolean;
  timerDuration: number; // 停止時的浮點分鐘

  // 記錄詳情彈窗（全局）
  detailRecordId: string | null;

  // 密碼鎖：本次會話是否已驗證通過
  lockVerified: boolean;

  setView: (v: ViewKey) => void;
  goRecord: (editingId?: string | null) => void;
  /** 前往記錄頁並展開手動補錄表單 */
  goManualRecord: () => void;
  consumeManualIntent: () => void;
  setRecordTab: (tab: "new" | "history") => void;
  /** 結束編輯（儲存或取消），回到進入編輯前的頁面 */
  finishEditing: () => void;
  /** 前往記錄頁的「歷史」分頁 */
  goHistory: () => void;
  /** 計時中：以目前經過時間開啟「記錄感受」頁 */
  finishTimer: () => void;

  openDetail: (id: string) => void;
  closeDetail: () => void;

  setLockVerified: (v: boolean) => void;

  openTimerStart: () => void;
  closeTimerStart: () => void;

  startTimerWithSelection: (selection: TimerSelection) => void;
  openTimerStop: (duration: number) => void;
  closeTimerStop: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  view: "overview",
  editingId: null,
  manualIntent: false,
  recordTab: "new",
  editReturn: null,
  timer: hydrateTimer(),

  showTimerStart: false,
  showTimerStop: false,
  timerDuration: 0,

  detailRecordId: null,
  lockVerified: false,

  setView: (v) => set({ view: v, editingId: null }),
  goRecord: (editingId = null) =>
    set((st) => ({
      view: "record",
      editingId,
      recordTab: "new",
      editReturn: editingId ? { view: st.view, recordTab: st.recordTab } : null,
    })),
  finishEditing: () =>
    set((st) => ({
      editingId: null,
      editReturn: null,
      view: st.editReturn?.view ?? "record",
      recordTab: st.editReturn?.recordTab ?? "new",
    })),
  goManualRecord: () => set({ view: "record", editingId: null, manualIntent: true, recordTab: "new" }),
  setRecordTab: (tab) => set({ recordTab: tab }),
  goHistory: () => set({ view: "record", editingId: null, recordTab: "history" }),
  consumeManualIntent: () => set({ manualIntent: false }),

  openDetail: (id) => set({ detailRecordId: id }),
  closeDetail: () => set({ detailRecordId: null }),

  setLockVerified: (v) => set({ lockVerified: v }),

  openTimerStart: () => set({ showTimerStart: true }),
  closeTimerStart: () => set({ showTimerStart: false }),

  startTimerWithSelection: (selection) => {
    const timer: TimerState = { running: true, startTime: Date.now(), ...selection };
    persistTimer(timer);
    persistLastSelection(selection);
    set({ showTimerStart: false, timer });
  },

  openTimerStop: (duration) =>
    set({ showTimerStop: true, timerDuration: duration }),

  finishTimer: () => {
    const start = get().timer.startTime;
    if (start === null) return;
    set({ showTimerStop: true, timerDuration: Math.max(0, Date.now() - start) / 60000 });
  },

  closeTimerStop: () => {
    const timer: TimerState = { running: false, startTime: null, ...EMPTY_SELECTION };
    persistTimer(timer);
    set({ showTimerStop: false, timer });
  },
}));
