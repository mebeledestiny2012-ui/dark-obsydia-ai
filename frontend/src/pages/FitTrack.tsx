import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowLeft, Dumbbell, Trash2 } from "lucide-react";
import { useToast } from "../components/Toast";
import {
  ACTIVITIES,
  bmi,
  bmiTag,
  bmr,
  caloriesBurned,
  loadState,
  saveState,
  shortDate,
  tdee,
  todayIso,
  uid,
  type FitTrackState,
  type Profile
} from "../lib/fittrack";
import "../styles/fittrack.css";

const tagClass: Record<string, string> = {
  Underweight: "badge warning",
  Normal: "badge success",
  Overweight: "badge warning",
  Obese: "badge error"
};

export function FitTrack() {
  const toast = useToast();
  const initial = useMemo(loadState, []);
  const [data, setData] = useState<FitTrackState>(initial);
  const [draft, setDraft] = useState<Profile>(initial.profile);
  const [type, setType] = useState<string>(ACTIVITIES[0]);
  const [duration, setDuration] = useState("");
  const [date, setDate] = useState(todayIso());

  const { profile, workouts } = data;

  function commit(next: FitTrackState) {
    setData(next);
    saveState(next);
  }

  function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (!draft.weight || !draft.height || !draft.age) return;
    commit({ ...data, profile: draft });
    toast("Profile saved");
  }

  function addWorkout(e: FormEvent) {
    e.preventDefault();
    const minutes = parseInt(duration, 10);
    if (!minutes || !date) return;
    const workout = { id: uid(), type, duration: minutes, date };
    commit({ ...data, workouts: [...workouts, workout] });
    setDuration("");
    toast("Workout added");
  }

  function removeWorkout(id: string) {
    commit({ ...data, workouts: workouts.filter((w) => w.id !== id) });
    toast("Workout removed");
  }

  function clearAll() {
    if (!workouts.length) return;
    commit({ ...data, workouts: [] });
    toast("History cleared");
  }

  const bmiValue = bmi(profile.weight, profile.height);
  const bmrValue = bmr(profile);
  const tdeeValue = tdee(profile);
  const totalBurn = workouts.reduce((sum, w) => sum + caloriesBurned(w, profile.weight), 0);
  const sorted = [...workouts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return (
    <div className="ft">
      <div className="ft-wrap">
        <div className="ft-top">
          <div className="ft-brand">
            <div className="ft-mark"><Activity size={21} /></div>
            <div>
              <h1>FitTrack</h1>
              <p>Personal fitness dashboard · saved in this browser</p>
            </div>
          </div>
          <Link to="/" className="btn ghost sm"><ArrowLeft size={15} /> Back</Link>
        </div>

        <div className="ft-panel">
          <h2>Profile</h2>
          <form className="ft-form" onSubmit={saveProfile}>
            <label className="field">
              <span>Weight (kg)</span>
              <input
                className="input"
                type="number"
                step="0.1"
                min="20"
                max="400"
                required
                data-testid="profile-weight"
                value={draft.weight || ""}
                onChange={(e) => setDraft({ ...draft, weight: Number(e.target.value) })}
              />
            </label>
            <label className="field">
              <span>Height (cm)</span>
              <input
                className="input"
                type="number"
                min="80"
                max="260"
                required
                data-testid="profile-height"
                value={draft.height || ""}
                onChange={(e) => setDraft({ ...draft, height: Number(e.target.value) })}
              />
            </label>
            <label className="field">
              <span>Age</span>
              <input
                className="input"
                type="number"
                min="1"
                max="120"
                required
                data-testid="profile-age"
                value={draft.age || ""}
                onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })}
              />
            </label>
            <label className="field">
              <span>Sex</span>
              <select
                className="select"
                data-testid="profile-sex"
                value={draft.sex}
                onChange={(e) => setDraft({ ...draft, sex: e.target.value === "female" ? "female" : "male" })}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <button className="btn primary" type="submit" data-testid="profile-save">Save</button>
          </form>
        </div>

        <div className="ft-stats">
          <div className="ft-stat">
            <div className="label">BMI</div>
            <div className="val" data-testid="stat-bmi">{bmiValue ? bmiValue.toFixed(1) : "—"}</div>
            <div className="unit">
              {bmiValue ? <span className={tagClass[bmiTag(bmiValue)]}>{bmiTag(bmiValue)}</span> : "Save your profile"}
            </div>
          </div>
          <div className="ft-stat">
            <div className="label">BMR</div>
            <div className="val" data-testid="stat-bmr">{bmrValue ? Math.round(bmrValue) : "—"}</div>
            <div className="unit">kcal/day at rest</div>
          </div>
          <div className="ft-stat">
            <div className="label">TDEE</div>
            <div className="val" data-testid="stat-tdee">{tdeeValue ? Math.round(tdeeValue) : "—"}</div>
            <div className="unit">maintenance kcal</div>
          </div>
          <div className="ft-stat">
            <div className="label">Calories burned</div>
            <div className="val" data-testid="stat-burn">{totalBurn.toLocaleString()}</div>
            <div className="unit">across {workouts.length} workout{workouts.length === 1 ? "" : "s"}</div>
          </div>
        </div>

        <div className="ft-panel">
          <h2>Log workout</h2>
          <form className="ft-form log" onSubmit={addWorkout}>
            <label className="field">
              <span>Activity</span>
              <select className="select" data-testid="workout-type" value={type} onChange={(e) => setType(e.target.value)}>
                {ACTIVITIES.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Minutes</span>
              <input
                className="input"
                type="number"
                min="1"
                max="600"
                required
                data-testid="workout-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Date</span>
              <input className="input" type="date" required data-testid="workout-date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <button className="btn primary" type="submit" data-testid="workout-add">Add</button>
          </form>
        </div>

        <div className="ft-panel">
          <h2>Workout history</h2>
          {sorted.length ? (
            <div className="ft-list">
              <div className="ft-row head">
                <div>Date</div>
                <div>Activity</div>
                <div className="num">Min</div>
                <div className="num">Kcal</div>
                <div />
              </div>
              {sorted.map((w) => (
                <div className="ft-row" key={w.id} data-testid="workout-row">
                  <div className="mono" style={{ fontSize: 12.5 }}>{shortDate(w.date)}</div>
                  <div className="type"><Dumbbell size={14} /><span>{w.type}</span></div>
                  <div className="num">{w.duration}</div>
                  <div className="num">{caloriesBurned(w, profile.weight)}</div>
                  <button
                    className="ft-del"
                    type="button"
                    aria-label={`Delete ${w.type} on ${w.date}`}
                    onClick={() => removeWorkout(w.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="ft-empty">No workouts logged yet. Add one above to get started.</div>
          )}
          <div className="ft-actions">
            <button className="btn danger sm" type="button" data-testid="clear-all" onClick={clearAll} disabled={!workouts.length}>
              Clear all
            </button>
          </div>
        </div>

        <div className="ft-foot">
          <Link to="/" className="btn ghost sm"><ArrowLeft size={15} /> Back to OBSYDIA</Link>
        </div>
      </div>
    </div>
  );
}
