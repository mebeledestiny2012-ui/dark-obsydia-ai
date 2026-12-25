import { ArrowLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import type { AdSelectState, Currency } from "../../lib/adselect";

const CURRENCIES: { id: Currency; label: string }[] = [
  { id: "auto", label: "Automatic" },
  { id: "usd", label: "USD only" },
  { id: "ngn", label: "NGN only" }
];

export function MeTab({
  state,
  onName,
  onCurrency,
  onNotifications,
  onReset
}: {
  state: AdSelectState;
  onName: (name: string) => void;
  onCurrency: (c: Currency) => void;
  onNotifications: (on: boolean) => void;
  onReset: () => void;
}) {
  return (
    <div className="as-tab">
      <header className="as-page-head">
        <h1 className="as-hello">me</h1>
        <p>Your AdSelect profile and payout preferences.</p>
      </header>

      <section className="as-card as-profile">
        <span className="as-profile-avatar">{(state.name || "guest").slice(0, 1).toUpperCase()}</span>
        <div className="as-profile-text">
          <label className="as-field flat">
            <span>Display name</span>
            <input
              className="as-input"
              value={state.name}
              maxLength={18}
              onChange={(e) => onName(e.target.value.replace(/\s+/g, " "))}
              data-testid="profile-name"
            />
          </label>
          <small>Shown on your balance card and invite link.</small>
        </div>
      </section>

      <div className="as-list">
        <div className="as-list-row">
          <span>Display currency</span>
          <select
            className="as-select"
            value={state.currency}
            onChange={(e) => onCurrency(e.target.value as Currency)}
            aria-label="Display currency"
          >
            {CURRENCIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
        <div className="as-list-row">
          <span>Payout method</span>
          <strong className="as-list-value">Bank transfer <ChevronRight size={15} /></strong>
        </div>
        <div className="as-list-row">
          <span>Reward reminders</span>
          <button
            className={`as-switch${state.notifications ? " on" : ""}`}
            type="button"
            role="switch"
            aria-checked={state.notifications}
            aria-label="Reward reminders"
            onClick={() => onNotifications(!state.notifications)}
          >
            <i />
          </button>
        </div>
      </div>

      <button className="as-reset" type="button" onClick={onReset} data-testid="reset-demo">
        <RotateCcw size={15} /> Reset demo data
      </button>

      <Link className="as-back" to="/">
        <ArrowLeft size={15} /> Back to OBSYDIA AI
      </Link>

      <p className="as-foot">AdSelect preview · v0.1 · balances and payouts are simulated</p>
    </div>
  );
}
