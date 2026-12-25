export type Currency = "auto" | "usd" | "ngn";
export type TxnKind = "bonus" | "task" | "referral" | "cashout";
export type AdSelectTab = "home" | "earn" | "team" | "wallet" | "me";

export interface Txn {
  id: string;
  kind: TxnKind;
  label: string;
  /** Positive for earnings, negative for cash outs. */
  usd: number;
  at: number;
}

export interface AdSelectState {
  name: string;
  currency: Currency;
  balanceUsd: number;
  lifetimeUsd: number;
  streak: number;
  lastClaimDate: string | null;
  tasksDate: string;
  taskCounts: Record<string, number>;
  txns: Txn[];
  referralCode: string;
  referralEarningsUsd: number;
  teammates: number;
  notifications: boolean;
}

export interface Task {
  id: string;
  title: string;
  note: string;
  reward: number;
  limit: number;
  /** Simulated duration of the offer, in seconds. */
  seconds: number;
}

export const NGN_RATE = 1400;
export const MIN_CASHOUT_USD = 5;
export const REFERRAL_REWARD_USD = 0.5;

export const BONUS_BY_DAY = [1, 1.15, 1.3, 1.45, 1.6, 1.75, 2];

export const TASKS: Task[] = [
  { id: "ad", title: "Watch a sponsored ad", note: "30 second spot", reward: 0.25, limit: 10, seconds: 5 },
  { id: "story", title: "Read a sponsored story", note: "Short read", reward: 0.15, limit: 5, seconds: 4 },
  { id: "survey", title: "Answer a quick survey", note: "3 questions", reward: 0.75, limit: 2, seconds: 6 }
];

const STORE = "adselect_state";

const round = (v: number) => Math.round(v * 100) / 100;

export function todayIso() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function seed(): AdSelectState {
  return {
    name: "clef2",
    currency: "auto",
    balanceUsd: 15,
    lifetimeUsd: 15,
    streak: 0,
    lastClaimDate: null,
    tasksDate: todayIso(),
    taskCounts: {},
    txns: [{ id: newId(), kind: "bonus", label: "Welcome bonus", usd: 15, at: Date.now() }],
    referralCode: "CLEF2-4K9X",
    referralEarningsUsd: 0,
    teammates: 0,
    notifications: true
  };
}

export function loadState(): AdSelectState {
  const base = seed();
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const data = JSON.parse(raw) as Partial<AdSelectState>;
      return {
        ...base,
        ...data,
        taskCounts: data.taskCounts && typeof data.taskCounts === "object" ? data.taskCounts : {},
        txns: Array.isArray(data.txns) ? data.txns : base.txns
      };
    }
  } catch {
    /* ignore unreadable storage */
  }
  return base;
}

export function saveState(state: AdSelectState) {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    /* storage full or unavailable */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STORE);
  } catch {
    /* ignore */
  }
}

export function usd(v: number) {
  return `$${v.toFixed(2)}`;
}

export function ngn(v: number) {
  return `₦${Math.round(v * NGN_RATE).toLocaleString("en-US")}`;
}

/** Bonus day in the current 7-day cycle (1-7). */
export function dayNumber(streak: number) {
  return (streak % BONUS_BY_DAY.length) + 1;
}

export function bonusForDay(day: number) {
  return BONUS_BY_DAY[(day - 1) % BONUS_BY_DAY.length];
}

export function claimedToday(state: AdSelectState) {
  return state.lastClaimDate === todayIso();
}

export function earnedToday(state: AdSelectState) {
  const today = todayIso();
  return round(
    state.txns
      .filter((t) => t.usd > 0 && new Date(t.at).toISOString().slice(0, 10) === today)
      .reduce((sum, t) => sum + t.usd, 0)
  );
}

export function earnedTodayList(state: AdSelectState) {
  const today = todayIso();
  return state.txns.filter((t) => t.usd > 0 && new Date(t.at).toISOString().slice(0, 10) === today);
}

export function withdrawnTotal(state: AdSelectState) {
  return round(
    state.txns.filter((t) => t.kind === "cashout").reduce((sum, t) => sum + Math.abs(t.usd), 0)
  );
}

export function taskCount(state: AdSelectState, id: string) {
  if (state.tasksDate !== todayIso()) return 0;
  return state.taskCounts[id] || 0;
}

export function addEarning(state: AdSelectState, kind: TxnKind, label: string, amount: number): AdSelectState {
  return {
    ...state,
    balanceUsd: round(state.balanceUsd + amount),
    lifetimeUsd: round(state.lifetimeUsd + amount),
    txns: [{ id: newId(), kind, label, usd: round(amount), at: Date.now() }, ...state.txns]
  };
}

export function whenLabel(at: number) {
  const d = new Date(at);
  const time = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  if (d.toISOString().slice(0, 10) === todayIso()) return `Today · ${time}`;
  return `${d.toLocaleDateString(undefined, { day: "2-digit", month: "short" })} · ${time}`;
}
