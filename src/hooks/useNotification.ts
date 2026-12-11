import { useCallback, useEffect, useRef } from "react";
import { create } from "zustand";
import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { useRecordStore } from "@/store/useRecordStore";
import type { ReminderConfig } from "@/types";
import { t } from "@/lib/i18n";

export type NotificationPermission = "default" | "granted" | "denied" | "unsupported";

/** 是否運行在 Capacitor 原生殼裡（APK） */
const isNative = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

// 後台提醒的通知 ID 區間
const ID_DAILY = 1001;
const ID_WEEKLY_BASE = 1100; // 1100 + weekday(0-6)
const ID_INTERVAL_BASE = 1200; // 1200..1299
const INTERVAL_SLOTS = 30; // interval 模式預調度未來 30 個時間點

// 通知文案於排程/觸發當下依目前語系取得
const reminderTitle = () => t("reminder.notifTitle");
const reminderBody = () => t("reminder.notifBody");

/** 把 "HH:mm" 拆成數字 */
function parseTime(time: string): [number, number] {
  const [h, m] = time.split(":").map(Number);
  return [Number.isNaN(h) ? 22 : h, Number.isNaN(m) ? 0 : m];
}

/** 計算下一次該觸發的時間戳（daily / weekly 共用） */
function nextDailyAt(time: string, base = new Date()): Date {
  const [hh, mm] = parseTime(time);
  const at = new Date(base);
  at.setHours(hh, mm, 0, 0);
  if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
  return at;
}

/** 計算指定 weekday 的下一次出現時間（0=週日…6=週六） */
function nextWeekdayAt(weekday: number, time: string): Date {
  const [hh, mm] = parseTime(time);
  const now = new Date();
  const at = new Date(now);
  at.setHours(hh, mm, 0, 0);
  const diff = (weekday - now.getDay() + 7) % 7;
  at.setDate(now.getDate() + diff);
  if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 7);
  return at;
}

/**
 * 通知 hook：
 * - 原生（APK）走 @capacitor/local-notifications，會觸發 Android 權限請求
 * - 瀏覽器走 window.Notification
 * - 支持三種頻率：每天 / 每週指定幾天 / 每隔 N 小時
 * - 前台定時檢查（達標則不提醒）；原生額外調度後台通知
 */
/** 通知權限為全域共享狀態：多個元件呼叫 useNotification 時看到同一份權限 */
const usePermissionStore = create<{
  permission: NotificationPermission;
  setPermission: (p: NotificationPermission) => void;
}>((set) => ({
  permission: (() => {
    if (typeof window === "undefined") return "unsupported";
    if (isNative()) return "default";
    if (!("Notification" in window)) return "unsupported";
    return Notification.permission as NotificationPermission;
  })(),
  setPermission: (permission) => set({ permission }),
}));

interface UseNotificationOptions {
  /**
   * 是否負責前景檢查與原生排程。整個 App 只應有一處（App.tsx）開啟，
   * 其他元件（如提醒設定頁）只讀取權限 / 發送測試通知，避免重複排程與重複提醒。
   */
  scheduler?: boolean;
}

export function useNotification({ scheduler = false }: UseNotificationOptions = {}) {
  const permission = usePermissionStore((s) => s.permission);
  const setPermission = usePermissionStore((s) => s.setPermission);

  // 前台已發標記：daily/weekly 用日期 key，interval 用時間戳
  const lastNotifiedKeyRef = useRef<string>("");
  const lastIntervalFireRef = useRef<number>(0);

  // 原生環境：啟動時查詢權限狀態
  useEffect(() => {
    if (!scheduler || !isNative()) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await LocalNotifications.checkPermissions();
        if (cancelled) return;
        const p = res.display;
        setPermission(p === "prompt" ? "default" : (p as NotificationPermission));
      } catch {
        if (!cancelled) setPermission("unsupported");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [scheduler, setPermission]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (isNative()) {
      try {
        const res = await LocalNotifications.requestPermissions();
        const granted = res.display === "granted";
        setPermission(granted ? "granted" : "denied");
        return granted;
      } catch {
        setPermission("unsupported");
        return false;
      }
    }
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return false;
    }
    if (Notification.permission === "granted") {
      setPermission("granted");
      return true;
    }
    if (Notification.permission === "denied") {
      setPermission("denied");
      return false;
    }
    const res = await Notification.requestPermission();
    setPermission(res as NotificationPermission);
    return res === "granted";
  }, [setPermission]);

  const fire = useCallback(async (title: string, body: string): Promise<void> => {
    if (isNative()) {
      try {
        await LocalNotifications.schedule({
          notifications: [{ id: Math.floor(Math.random() * 900000) + 100000, title, body }],
        });
      } catch {
        /* 忽略 */
      }
      return;
    }
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    try {
      // 相對於 base 的圖示路徑（相容 GitHub Pages 子路徑 /LUVSIC/）
      new Notification(title, { body, icon: `${import.meta.env.BASE_URL}favicon.svg`, tag: "zwba-reminder" });
    } catch {
      /* 忽略 */
    }
  }, []);

  /** 取消所有後台提醒通知 */
  const cancelAllReminders = useCallback(async (): Promise<void> => {
    if (!isNative()) return;
    const ids: { id: number }[] = [];
    ids.push({ id: ID_DAILY });
    for (let w = 0; w < 7; w++) ids.push({ id: ID_WEEKLY_BASE + w });
    for (let i = 0; i < INTERVAL_SLOTS; i++) ids.push({ id: ID_INTERVAL_BASE + i });
    try {
      await LocalNotifications.cancel({ notifications: ids });
      // pending 裡的也清掉
      await LocalNotifications.getPending().then((pending) => {
        const extra = pending.notifications
          .map((n) => n.id)
          .filter((id) => id >= 1000 && id < 2000)
          .map((id) => ({ id }));
        if (extra.length) return LocalNotifications.cancel({ notifications: extra });
      });
    } catch {
      /* 忽略 */
    }
  }, []);

  /** 根據 reminder 配置調度後台通知（僅原生） */
  const scheduleReminder = useCallback(async (reminder: ReminderConfig): Promise<void> => {
    if (!isNative()) return;
    await cancelAllReminders();

    if (reminder.mode === "daily") {
      const at = nextDailyAt(reminder.time);
      try {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: ID_DAILY,
              title: reminderTitle(),
              body: reminderBody(),
              schedule: { at, repeats: true, every: "day" as const },
            },
          ],
        });
      } catch {
        /* 忽略 */
      }
      return;
    }

    if (reminder.mode === "weekly") {
      const days = reminder.weekdays?.length ? reminder.weekdays : [1, 2, 3, 4, 5];
      const list = days
        .filter((w) => w >= 0 && w <= 6)
        .map((w) => ({
          id: ID_WEEKLY_BASE + w,
          title: reminderTitle(),
          body: reminderBody(),
          schedule: {
            at: nextWeekdayAt(w, reminder.time),
            repeats: true,
            every: "week" as const,
          },
        }));
      if (list.length) {
        try {
          await LocalNotifications.schedule({ notifications: list });
        } catch {
          /* 忽略 */
        }
      }
      return;
    }

    // interval：預調度未來 INTERVAL_SLOTS 個一次性時間點
    const hours = Math.max(1, Math.min(720, reminder.intervalHours || 24));
    const ms = hours * 3600_000;
    const list = Array.from({ length: INTERVAL_SLOTS }, (_, i) => {
      const at = new Date(Date.now() + ms * (i + 1));
      return {
        id: ID_INTERVAL_BASE + i,
        title: reminderTitle(),
        body: reminderBody(),
        schedule: { at, repeats: false },
      };
    });
    try {
      await LocalNotifications.schedule({ notifications: list });
    } catch {
      /* 忽略 */
    }
  }, [cancelAllReminders]);

  // 前台定時檢查（全平台）
  useEffect(() => {
    if (!scheduler) return;
    const check = () => {
      const store = useRecordStore.getState();
      const reminder = store.settings?.reminder;
      if (!reminder || !reminder.enabled) return;
      if (permission !== "granted") return;

      const now = new Date();

      if (reminder.mode === "interval") {
        const hours = Math.max(1, reminder.intervalHours || 24);
        const ms = hours * 3600_000;
        if (now.getTime() - lastIntervalFireRef.current < ms) return;
        lastIntervalFireRef.current = now.getTime();
        void fire(reminderTitle(), reminderBody());
        return;
      }

      // daily / weekly：命中 HH:mm 才發
      const [hh, mm] = parseTime(reminder.time);
      if (now.getHours() !== hh || now.getMinutes() !== mm) return;

      if (reminder.mode === "weekly") {
        const wd = now.getDay();
        if (!reminder.weekdays?.includes(wd)) return;
      }

      const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
      if (lastNotifiedKeyRef.current === todayKey) return;

      lastNotifiedKeyRef.current = todayKey;
      void fire(reminderTitle(), reminderBody());
    };

    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [scheduler, permission, fire]);

  // 原生：監聽提醒配置變化，調度或取消後台通知
  const reminder = useRecordStore((s) => s.settings.reminder);
  useEffect(() => {
    if (!scheduler || !isNative()) return;
    if (!reminder?.enabled) {
      void cancelAllReminders();
      return;
    }
    if (permission === "granted") {
      void scheduleReminder(reminder);
    } else {
      // 權限未授予時也先清掉舊的
      void cancelAllReminders();
    }
    // reminder 為不可變物件，只有提醒設定變動時才會換參考
    // （interval 模式也會在 App 啟動、權限授予時於此補排，避免一次性通知用完）
  }, [scheduler, reminder, permission, scheduleReminder, cancelAllReminders]);

  return {
    permission,
    requestPermission,
    fire,
    scheduleReminder,
    cancelAllReminders,
    isNative: isNative(),
  };
}
