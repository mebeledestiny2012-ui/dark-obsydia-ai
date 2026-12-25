import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import { MIN_CASHOUT_USD, ngn, usd, type AdSelectState, type Task } from "../../lib/adselect";

export function BalanceCard({ state }: { state: AdSelectState }) {
  const showNgn = state.currency === "ngn";
  return (
    <div className="as-hero">
      <div className="as-hero-top">
        <span className="as-brand">AdSelect</span>
        <span className="as-chip" aria-hidden="true" />
      </div>
      <div className="as-balance">
        {showNgn ? ngn(state.balanceUsd) : usd(state.balanceUsd)}
        <span className="as-balance-cur">{showNgn ? "NGN" : "USD"}</span>
      </div>
      <div className="as-balance-alt">
        ≈ {showNgn ? `${usd(state.balanceUsd)} USD` : `${ngn(state.balanceUsd)} NGN`}
      </div>
      <div className="as-hero-name">{(state.name || "guest").toUpperCase()}</div>
    </div>
  );
}

export function Sheet({
  open,
  title,
  onClose,
  children
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="as-sheet-root" role="dialog" aria-modal="true" aria-label={title}>
      <button className="as-sheet-backdrop" aria-label="Close dialog" onClick={onClose} />
      <div className="as-sheet">
        <div className="as-sheet-head">
          <h2>{title}</h2>
          <button className="as-sheet-x" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function TaskSheet({ task, onClose, onDone }: { task: Task; onClose: () => void; onDone: () => void }) {
  const [left, setLeft] = useState(task.seconds);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!running || done) return;
    if (left <= 0) {
      setDone(true);
      doneRef.current();
      return;
    }
    const t = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left, done]);

  const progress = Math.round(((task.seconds - left) / task.seconds) * 100);

  return (
    <Sheet open title={task.title} onClose={onClose}>
      {done ? (
        <div className="as-task-done">
          <span className="as-check"><Check size={22} /></span>
          <h3>{usd(task.reward)} credited</h3>
          <p>Your reward is already in your balance.</p>
          <button className="as-btn gold block" type="button" onClick={onClose}>Done</button>
        </div>
      ) : (
        <>
          <p className="as-sheet-text">
            {running
              ? `Stay on the offer — your reward unlocks in ${Math.max(left, 0)}s.`
              : `${task.note} · keep this open for ${task.seconds} seconds to get paid.`}
          </p>
          <div className="as-progress" aria-hidden="true">
            <i style={{ width: `${progress}%` }} />
          </div>
          <div className="as-sheet-row">
            <span className="as-label">Reward</span>
            <strong className="as-gold-text">{usd(task.reward)} USD</strong>
          </div>
          <button
            className="as-btn gold block"
            type="button"
            disabled={running}
            onClick={() => setRunning(true)}
            data-testid="task-start"
          >
            {running ? `Finishing in ${Math.max(left, 0)}s…` : "Start offer"}
          </button>
        </>
      )}
    </Sheet>
  );
}

const METHODS = [
  { id: "bank", label: "Bank transfer", note: "1–2 business days" },
  { id: "wallet", label: "USDT wallet", note: "Instant" }
];

export function CashOutSheet({
  open,
  balance,
  onClose,
  onConfirm
}: {
  open: boolean;
  balance: number;
  onClose: () => void;
  onConfirm: (amount: number, method: string) => void;
}) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bank");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(0);

  useEffect(() => {
    if (!open) return;
    setAmount("");
    setMethod("bank");
    setError("");
    setSent(0);
  }, [open]);

  const value = Number(amount);
  const valid = Number.isFinite(value) && value >= MIN_CASHOUT_USD && value <= balance;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount to cash out.");
      return;
    }
    if (value < MIN_CASHOUT_USD) {
      setError(`The minimum cash out is ${usd(MIN_CASHOUT_USD)}.`);
      return;
    }
    if (value > balance) {
      setError("That is more than your available balance.");
      return;
    }
    onConfirm(Math.round(value * 100) / 100, method);
    setSent(value);
  }

  return (
    <Sheet open={open} title="Cash out" onClose={onClose}>
      {sent ? (
        <div className="as-task-done">
          <span className="as-check"><Check size={22} /></span>
          <h3>{usd(sent)} on its way</h3>
          <p>
            Sent to your {method === "bank" ? "bank account" : "USDT wallet"} · ≈ {ngn(sent)} NGN.
            Payouts are simulated in this demo.
          </p>
          <button className="as-btn gold block" type="button" onClick={onClose}>Done</button>
        </div>
      ) : (
        <form className="as-form" onSubmit={submit}>
          <label className="as-field">
            <span>Amount (USD)</span>
            <input
              className="as-input"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              data-testid="cashout-amount"
              autoFocus
            />
          </label>
          <div className="as-quick">
            {[5, 10].map((v) => (
              <button key={v} type="button" className="as-chip-btn" onClick={() => setAmount(String(v))}>
                {usd(v)}
              </button>
            ))}
            <button type="button" className="as-chip-btn" onClick={() => setAmount(String(balance))}>
              Max {usd(balance)}
            </button>
          </div>
          <div className="as-methods">
            {METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`as-method${method === m.id ? " active" : ""}`}
                aria-pressed={method === m.id}
                onClick={() => setMethod(m.id)}
              >
                <span>{m.label}</span>
                <small>{m.note}</small>
              </button>
            ))}
          </div>
          <div className="as-sheet-row">
            <span className="as-label">You receive</span>
            <strong>≈ {ngn(Number.isFinite(value) ? value : 0)} NGN</strong>
          </div>
          {error && <p className="as-error">{error}</p>}
          <button className="as-btn gold block" type="submit" disabled={!valid} data-testid="cashout-confirm">
            Confirm cash out
          </button>
          <p className="as-hint">Minimum {usd(MIN_CASHOUT_USD)}. Payouts are simulated in this demo.</p>
        </form>
      )}
    </Sheet>
  );
}
