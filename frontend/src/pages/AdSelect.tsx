import { useCallback, useEffect, useState } from "react";
import { CircleDollarSign, House, User, Users, Wallet } from "lucide-react";
import { useToast } from "../components/Toast";
import {
  MIN_CASHOUT_USD,
  addEarning,
  bonusForDay,
  claimedToday,
  clearState,
  dayNumber,
  loadState,
  newId,
  saveState,
  taskCount,
  todayIso,
  usd,
  type AdSelectState,
  type AdSelectTab,
  type Currency,
  type Task
} from "../lib/adselect";
import { HomeTab } from "./adselect/HomeTab";
import { EarnTab } from "./adselect/EarnTab";
import { TeamTab } from "./adselect/TeamTab";
import { WalletTab } from "./adselect/WalletTab";
import { MeTab } from "./adselect/MeTab";
import { CashOutSheet, TaskSheet } from "./adselect/parts";
import "../styles/adselect.css";

const NAV: { id: AdSelectTab; label: string; icon: typeof House }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "earn", label: "Earn", icon: CircleDollarSign },
  { id: "team", label: "Team", icon: Users },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "me", label: "Me", icon: User }
];

export function AdSelect() {
  const toast = useToast();
  const [state, setState] = useState<AdSelectState>(loadState);
  const [tab, setTab] = useState<AdSelectTab>("home");
  const [cashOpen, setCashOpen] = useState(false);
  const [task, setTask] = useState<Task | null>(null);

  const commit = useCallback((fn: (s: AdSelectState) => AdSelectState) => {
    setState((prev) => {
      const next = fn(prev);
      saveState(next);
      return next;
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  const claim = useCallback(() => {
    if (claimedToday(state)) return;
    const day = dayNumber(state.streak);
    const amount = bonusForDay(day);
    commit((prev) => ({
      ...addEarning(prev, "bonus", `Daily bonus · Day ${day}`, amount),
      streak: prev.streak + 1,
      lastClaimDate: todayIso()
    }));
    toast(`Claimed ${usd(amount)} · Day ${day}`);
  }, [commit, state, toast]);

  const finishTask = useCallback(
    (t: Task) => {
      commit((prev) => {
        if (taskCount(prev, t.id) >= t.limit) return prev;
        const counts = prev.tasksDate === todayIso() ? prev.taskCounts : {};
        const next = addEarning(prev, "task", t.title, t.reward);
        return {
          ...next,
          tasksDate: todayIso(),
          taskCounts: { ...counts, [t.id]: (counts[t.id] || 0) + 1 }
        };
      });
      toast(`${usd(t.reward)} added to your balance`);
    },
    [commit, toast]
  );

  const cashOut = useCallback(
    (amount: number, method: string) => {
      commit((prev) => {
        if (amount < MIN_CASHOUT_USD || amount > prev.balanceUsd) return prev;
        const label = method === "wallet" ? "Cash out · USDT wallet" : "Cash out · Bank transfer";
        return {
          ...prev,
          balanceUsd: Math.round((prev.balanceUsd - amount) * 100) / 100,
          txns: [{ id: newId(), kind: "cashout", label, usd: -amount, at: Date.now() }, ...prev.txns]
        };
      });
      toast(`${usd(amount)} cash out requested`);
    },
    [commit, toast]
  );

  const inviteLink = `${window.location.origin}/adselect?ref=${state.referralCode}`;

  const copyInvite = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      toast("Invite link copied");
    } catch {
      toast("Copy failed — copy the code manually", "error");
    }
  }, [inviteLink, toast]);

  const shareInvite = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Join AdSelect", text: "Earn rewards with me on AdSelect", url: inviteLink });
        return;
      } catch {
        /* user dismissed the share sheet */
      }
    }
    void copyInvite();
  }, [copyInvite, inviteLink]);

  const setCurrency = useCallback((currency: Currency) => commit((prev) => ({ ...prev, currency })), [commit]);

  const setName = useCallback(
    (name: string) => commit((prev) => ({ ...prev, name })),
    [commit]
  );

  const setNotifications = useCallback(
    (notifications: boolean) => commit((prev) => ({ ...prev, notifications })),
    [commit]
  );

  const reset = useCallback(() => {
    clearState();
    setState(loadState());
    toast("Demo data reset");
  }, [toast]);

  return (
    <div className="as">
      <div className="as-shell">
        {tab === "home" && (
          <HomeTab
            state={state}
            onClaim={claim}
            onCashOut={() => setCashOpen(true)}
            onCurrency={setCurrency}
            onTab={setTab}
            onRefer={() => void copyInvite()}
          />
        )}
        {tab === "earn" && <EarnTab state={state} onStart={setTask} onClaim={claim} />}
        {tab === "team" && <TeamTab state={state} onCopy={() => void copyInvite()} onShare={() => void shareInvite()} />}
        {tab === "wallet" && <WalletTab state={state} onCashOut={() => setCashOpen(true)} />}
        {tab === "me" && (
          <MeTab
            state={state}
            onName={setName}
            onCurrency={setCurrency}
            onNotifications={setNotifications}
            onReset={reset}
          />
        )}
      </div>

      <nav className="as-nav" aria-label="AdSelect">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "active" : ""}
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => setTab(item.id)}
            data-testid={`nav-${item.id}`}
          >
            <item.icon size={20} strokeWidth={1.7} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <CashOutSheet
        open={cashOpen}
        balance={state.balanceUsd}
        onClose={() => setCashOpen(false)}
        onConfirm={cashOut}
      />
      {task && <TaskSheet task={task} onClose={() => setTask(null)} onDone={() => finishTask(task)} />}
    </div>
  );
}
