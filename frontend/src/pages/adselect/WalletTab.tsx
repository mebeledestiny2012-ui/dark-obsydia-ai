import { ArrowUpRight, Gift, PlayCircle, Users, Wallet } from "lucide-react";
import {
  ngn,
  usd,
  whenLabel,
  withdrawnTotal,
  type AdSelectState,
  type TxnKind
} from "../../lib/adselect";

const ICONS: Record<TxnKind, typeof Gift> = {
  bonus: Gift,
  task: PlayCircle,
  referral: Users,
  cashout: ArrowUpRight
};

export function WalletTab({ state, onCashOut }: { state: AdSelectState; onCashOut: () => void }) {
  const withdrawn = withdrawnTotal(state);

  return (
    <div className="as-tab">
      <header className="as-page-head">
        <h1 className="as-hello">wallet</h1>
        <p>Everything you have earned, and everything you have taken out.</p>
      </header>

      <section className="as-card as-wallet">
        <span className="as-label"><Wallet size={13} /> Available balance</span>
        <div className="as-wallet-amount">{usd(state.balanceUsd)}<span>USD</span></div>
        <div className="as-wallet-alt">≈ {ngn(state.balanceUsd)} NGN</div>
        <button className="as-btn gold block" type="button" onClick={onCashOut} data-testid="wallet-cashout">
          Cash out
        </button>
      </section>

      <div className="as-stats">
        <div className="as-stat">
          <span className="as-label">Lifetime earned</span>
          <strong>{usd(state.lifetimeUsd)}</strong>
          <small>≈ {ngn(state.lifetimeUsd)} NGN</small>
        </div>
        <div className="as-stat">
          <span className="as-label">Withdrawn</span>
          <strong>{usd(withdrawn)}</strong>
          <small>
            {state.txns.filter((t) => t.kind === "cashout").length} cash out
            {state.txns.filter((t) => t.kind === "cashout").length === 1 ? "" : "s"}
          </small>
        </div>
      </div>

      <h2 className="as-section">Activity</h2>
      <div className="as-activity">
        {state.txns.map((t) => {
          const Icon = ICONS[t.kind] || Gift;
          return (
            <div className="as-row-item" key={t.id} data-testid="txn-row">
              <span className={`as-row-icon${t.kind === "cashout" ? " out" : ""}`}>
                <Icon size={16} />
              </span>
              <div className="as-row-text">
                <strong>{t.label}</strong>
                <small>{whenLabel(t.at)}</small>
              </div>
              <span className={t.usd < 0 ? "as-neg" : "as-pos"}>
                {t.usd < 0 ? "-" : "+"}
                {usd(Math.abs(t.usd))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
