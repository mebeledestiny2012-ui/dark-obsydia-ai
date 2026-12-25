import { Copy, Share2, UserPlus, Users } from "lucide-react";
import { REFERRAL_REWARD_USD, usd, type AdSelectState } from "../../lib/adselect";

export function TeamTab({
  state,
  onCopy,
  onShare
}: {
  state: AdSelectState;
  onCopy: () => void;
  onShare: () => void;
}) {
  return (
    <div className="as-tab">
      <header className="as-page-head">
        <h1 className="as-hello">team</h1>
        <p>Grow your team and earn {usd(REFERRAL_REWARD_USD)} for every friend who joins.</p>
      </header>

      <section className="as-card as-invite">
        <span className="as-label">Your invite code</span>
        <div className="as-code">{state.referralCode}</div>
        <div className="as-invite-actions">
          <button className="as-btn ghost" type="button" onClick={onCopy} data-testid="copy-code">
            <Copy size={15} /> Copy link
          </button>
          <button className="as-btn gold" type="button" onClick={onShare}>
            <Share2 size={15} /> Share
          </button>
        </div>
      </section>

      <div className="as-stats">
        <div className="as-stat">
          <span className="as-label">Teammates</span>
          <strong>{state.teammates}</strong>
          <small>joined with your code</small>
        </div>
        <div className="as-stat">
          <span className="as-label">Referral earnings</span>
          <strong className="as-gold-text">{usd(state.referralEarningsUsd)}</strong>
          <small>paid to your balance</small>
        </div>
      </div>

      <h2 className="as-section">How it works</h2>
      <ol className="as-steps">
        <li>
          <span>1</span>
          <div>
            <strong>Share your code</strong>
            <small>Send your invite link to friends.</small>
          </div>
        </li>
        <li>
          <span>2</span>
          <div>
            <strong>They join AdSelect</strong>
            <small>Your code is applied when they sign up.</small>
          </div>
        </li>
        <li>
          <span>3</span>
          <div>
            <strong>You both get paid</strong>
            <small>{usd(REFERRAL_REWARD_USD)} lands in your balance per friend.</small>
          </div>
        </li>
      </ol>

      <h2 className="as-section">Teammates</h2>
      {state.teammates > 0 ? (
        <div className="as-card as-member">
          <span className="as-avatar"><Users size={17} /></span>
          <div>
            <strong>{state.teammates} teammate{state.teammates === 1 ? "" : "s"}</strong>
            <small>Earned {usd(state.referralEarningsUsd)} from referrals</small>
          </div>
        </div>
      ) : (
        <div className="as-empty">
          <span className="as-avatar"><UserPlus size={18} /></span>
          <strong>No teammates yet</strong>
          <p>Share your invite link and your first teammate will show up here.</p>
        </div>
      )}
    </div>
  );
}
