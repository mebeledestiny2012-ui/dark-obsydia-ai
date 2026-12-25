import { BookOpen, Check, ClipboardList, Gift, PlayCircle } from "lucide-react";
import {
  TASKS,
  bonusForDay,
  claimedToday,
  dayNumber,
  earnedToday,
  ngn,
  taskCount,
  usd,
  type AdSelectState,
  type Task
} from "../../lib/adselect";

const ICONS: Record<string, typeof PlayCircle> = {
  ad: PlayCircle,
  story: BookOpen,
  survey: ClipboardList
};

export function EarnTab({
  state,
  onStart,
  onClaim
}: {
  state: AdSelectState;
  onStart: (task: Task) => void;
  onClaim: () => void;
}) {
  const today = earnedToday(state);
  const day = dayNumber(state.streak);
  const claimed = claimedToday(state);

  return (
    <div className="as-tab">
      <header className="as-page-head">
        <h1 className="as-hello">earn</h1>
        <p>Pick an offer. Rewards land in your balance as soon as it finishes.</p>
      </header>

      <div className="as-summary">
        <span className="as-label">Earned today</span>
        <strong>
          {usd(today)} <em>USD</em>
        </strong>
        <span className="as-summary-alt">= {ngn(today)} NGN</span>
      </div>

      <button className="as-mini-bonus" type="button" onClick={onClaim} disabled={claimed}>
        <span className="as-mini-icon"><Gift size={17} /></span>
        <span className="as-mini-text">
          <strong>Daily bonus · Day {day}</strong>
          <small>{usd(bonusForDay(day))} USD · ≈ {ngn(bonusForDay(day))} NGN</small>
        </span>
        <span className={`as-mini-cta${claimed ? " done" : ""}`}>
          {claimed ? <><Check size={14} /> Claimed</> : "Claim"}
        </span>
      </button>

      <h2 className="as-section">Offers today</h2>
      <div className="as-tasks">
        {TASKS.map((task) => {
          const count = taskCount(state, task.id);
          const full = count >= task.limit;
          const Icon = ICONS[task.id] || PlayCircle;
          return (
            <div className="as-task" key={task.id}>
              <span className="as-task-icon"><Icon size={19} /></span>
              <div className="as-task-text">
                <div className="as-task-title">{task.title}</div>
                <div className="as-task-note">
                  {task.note} · {count}/{task.limit} today
                </div>
              </div>
              <div className="as-task-right">
                <span className="as-task-reward">{usd(task.reward)}</span>
                <button
                  className="as-task-btn"
                  type="button"
                  disabled={full}
                  onClick={() => onStart(task)}
                  data-testid={`start-${task.id}`}
                >
                  {full ? "Done" : "Start"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p className="as-hint">
        Offer limits reset every day at midnight. Payouts are simulated in this demo.
      </p>
    </div>
  );
}
