export type Sex = "male" | "female";

export interface Profile {
  weight: number;
  height: number;
  age: number;
  sex: Sex;
}

export interface Workout {
  id: string;
  type: string;
  duration: number;
  date: string;
}

export interface FitTrackState {
  profile: Profile;
  workouts: Workout[];
}

const STORE = "obsydia_fittrack";

export const ACTIVITIES = [
  "Running",
  "Cycling",
  "Walking",
  "Weightlifting",
  "Swimming",
  "Yoga",
  "HIIT"
] as const;

// MET (metabolic equivalent) per activity, used for the calorie estimate.
export const MET: Record<string, number> = {
  Running: 9.8,
  Cycling: 7.5,
  Walking: 3.5,
  Weightlifting: 5.0,
  Swimming: 8.0,
  Yoga: 2.5,
  HIIT: 8.5
};

export const emptyProfile: Profile = { weight: 0, height: 0, age: 0, sex: "male" };

export function loadState(): FitTrackState {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const data = JSON.parse(raw) as Partial<FitTrackState>;
      return {
        profile: { ...emptyProfile, ...(data.profile || {}) },
        workouts: Array.isArray(data.workouts) ? data.workouts : []
      };
    }
  } catch {
    /* ignore unreadable storage */
  }
  return { profile: { ...emptyProfile }, workouts: [] };
}

export function saveState(state: FitTrackState) {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    /* storage full or unavailable */
  }
}

export function bmi(weightKg: number, heightCm: number) {
  const m = heightCm / 100;
  return m > 0 ? weightKg / (m * m) : 0;
}

export function bmiTag(v: number): "Underweight" | "Normal" | "Overweight" | "Obese" {
  if (v < 18.5) return "Underweight";
  if (v < 25) return "Normal";
  if (v < 30) return "Overweight";
  return "Obese";
}

// Mifflin-St Jeor
export function bmr(p: Profile) {
  if (!p.weight || !p.height || !p.age) return 0;
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age;
  return p.sex === "male" ? base + 5 : base - 161;
}

// Moderate activity factor.
export function tdee(p: Profile) {
  return bmr(p) * 1.55;
}

export function caloriesBurned(workout: Workout, weightKg: number) {
  const met = MET[workout.type] || 5;
  return Math.round(met * (weightKg || 70) * (workout.duration / 60));
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function todayIso() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function shortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "2-digit" });
}
