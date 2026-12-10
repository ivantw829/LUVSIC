/** 紀錄類型：solo = 自慰（一個人），partner = 多人（做愛） */
export type RecordKind = "solo" | "partner";

// 一条记录
export interface RecordEntry {
  id: string;
  timestamp: number; // 发生时间戳（毫秒）
  kind: RecordKind; // 紀錄類型；v7 之前的舊資料一律視為 solo
  duration: number; // 时长（分钟）
  forms: string[]; // 刺激形式：视频、音频、文字、想象…
  tools: string[]; // 辅助道具：手、玩具、其他…
  partners: string[]; // 對象（暱稱），僅多人紀錄使用
  acts: string[]; // 行為：親吻、愛撫、口交…，僅多人紀錄使用
  note?: string; // 备注，可选
  createdAt: number; // 记录创建时间戳
  /**
   * true = 计时按钮产生的（真实使用时长）
   * false = "记录一次"表单手动补录的
   */
  isTimerEntry: boolean;
}

export type ReminderMode = "daily" | "weekly" | "interval";

export interface ReminderConfig {
  enabled: boolean;
  sound: boolean; // 是否播放提示音
  mode: ReminderMode; // 提醒频率模式
  time: string; // "HH:mm" 格式，daily / weekly 模式用
  weekdays: number[]; // weekly 模式：0=周日,1=周一...6=周六
  intervalHours: number; // interval 模式：每隔 N 小时提醒一次
}

export interface Preset {
  id: string;
  name: string;
  forms: string[];
  tools: string[];
}

export interface LockConfig {
  enabled: boolean;
  /** 4~8 位数字密码（SHA-256 hex 摘要存储，不保存明文） */
  passwordHash?: string;
}

export interface Settings {
  forms: string[]; // 形式库（含默认 + 自定义）
  tools: string[]; // 道具库（含默认 + 自定义）
  partners: string[]; // 對象庫（多人紀錄用，使用者自行新增）
  acts: string[]; // 行為庫（多人紀錄用，含預設 + 自訂）
  presets: Preset[]; // 快捷预设组合
  reminder: ReminderConfig; // 每日提醒
  lock: LockConfig; // 密码锁
  showFloatingTimer: boolean; // 是否显示右下角浮动计时按钮
  overlayTimer: boolean; // 计时时是否显示全局悬浮窗（应用外，仅原生）
}

export type ViewKey = "overview" | "record" | "profile";
