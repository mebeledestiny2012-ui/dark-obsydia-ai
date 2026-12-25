import { useState } from "react";
import { Bell, Check, ChevronDown, ChevronRight, Gift, Globe, Share2 } from "lucide-react";
import {
  BONUS_BY_DAY,
  bonusForDay,
  claimedToday,
  dayNumber,
  earnedToday,
  earnedTodayList,
  ngn,
  usd,
  type AdSelectState,
  type AdSelectTab,
  type Currency
} from "../../lib/adselect";
import { BalanceCard } from "./parts";

const CURRENCY_LABEL: Record<Currency, string> = {
  auto: "Automatic (NGN)",
  usd: "USD only",
  ngn: "NGN only"
};

export function HomeTab({
  state,
  onClaim,
  onCashOut,
  onCurrency,
  onTab,
  onRefer
}: {
  state: AdSelectState;
  onClaim: () => void;
  onCashOut: () => void;
  onCurrency: (c: Currency) => void;
  onTab: (t: AdSelectTab) => void;
  onRefer: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [breakdown, setBreakdown] = useState(false);
  const day = dayNumber(state.streak);
  const bonus = bonusForDay(day);
  const claimed = claimedToday(state);
  const filled = claimed ? ((state.streak - 1) % BONUS_BY_DAY.length) + 1 : state.streak % BONUS_BY_DAY.length;
  const today = earnedToday(state);
  const todayItems = earnedTodayList(state);

  return (
    <div className="as-tab">
      <header className="as-head">
        <h1 className="as-hello">hello, {state.name || "guest"}</h1>
        <div className="as-currency">
          <button
            className="as-pill"
            type="button"
            aria-expanded={menu}
            aria-label="Display currency"
            onClick={() => setMenu((v) => !v)}
          >
            <Globe size={16} />
            <span>{CURRENCY_LABEL[state.currency]}</span>
            <ChevronDown size={14} />
          </button>
          {menu && (
            <>
              <button className="as-menu-backdrop" type="button" aria-label="Close currency menu" onClick={() => setMenu(false)} />
              <div className="as-menu" role="menu">
                {(Object.keys(CURRENCY_LABEL) as Currency[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="menuitemradio"
                    aria-checked={state.currency === c}
                    className={state.currency === c ? "active" : ""}
                    onClick={() => {
                      onCurrency(c);
                      setMenu(false);
                    }}
                  >
                    <span>{CURRENCY_LABEL[c]}</span>
                    {state.currency === c && <Check size={14} />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      <BalanceCard state={state} />

      <button className="as-cashout" type="button" onClick={onCashOut} data-testid="home-cashout">
        Cash Out
      </button>

      <section className="as-card as-bonus">
        <div className="as-bonus-top">
          <span className="as-gift"><Gift size={20} /></span>
          <div className="as-bonus-text">
            <div className="as-bonus-title">Daily Bonus · Day {day}</div>
            <div className="as-bonus-sub">
              {usd(bonus)} USD <span>· ≈ {ngn(bonus)} NGN</span>
            </div>
          </div>
          <button
            className={`as-claim${claimed ? " done" : ""}`}
            type="button"
            onClick={onClaim}
            disabled={claimed}
            data-testid="claim-bonus"
          >
            {claimed ? <><Check size={15} /> Claimed</> : "Claim"}
          </button>
        </div>
        <div className="as-streak" aria-hidden="true">
          {BONUS_BY_DAY.map((_, i) => (
            <span
              key={i}
              className={`as-dash${i < filled ? " on" : ""}${!claimed && i === filled ? " current" : ""}`}
            />
          ))}
        </div>
        <p className="as-hint">
          Your bonus increases with every check-in. Missed days do not reset your progress.
        </p>
      </section>

      <button
        className="as-earned"
        type="button"
        aria-expanded={breakdown}
        onClick={() => setBreakdown((v) => !v)}
        data-testid="earned-today"
      >
        <span className="as-label">Earned today</span>
        <span className="as-earned-right">
          <span className="as-earned-usd">{usd(today)} USD</span>
          <span className="as-earned-ngn">= {ngn(today)} NGN</span>
        </span>
        <ChevronDown size={16} className={breakdown ? "rot" : ""} />
      </button>
      {breakdown && (
        <ul className="as-earned-list">
          {todayItems.length ? (
            todayItems.map((t) => (
              <li key={t.id}>
                <span>{t.label}</span>
                <span className="as-pos">+{usd(t.usd)}</span>
              </li>
            ))
          ) : (
            <li className="as-empty-row">Nothing earned yet today — claim your bonus to start.</li>
          )}
        </ul>
      )}

      <button className="as-notice" type="button" onClick={() => onTab("earn")}>
        <Bell size={17} />
        <span>Read today&apos;s story &amp; maximize your rewards</span>
        <ChevronRight size={16} />
      </button>

      <section className="as-refer">
        <button className="as-refer-body" type="button" onClick={() => onTab("team")}>
          <span className="as-refer-label">Refer &amp; Earn</span>
          <span className="as-refer-sub">Invite a friend, earn {usd(0.5)} each</span>
        </button>
        <button className="as-share" type="button" aria-label="Copy invite link" onClick={onRefer}>
          <Share2 size={19} />
        </button>
      </section>

      <p className="as-foot">AdSelect preview · balances and payouts are simulated</p>
    </div>
  );
}
