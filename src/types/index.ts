export interface Client {
  id: string;
  name: string;
  phone: string;
  age: number | null;
  gender: string | null;
  height: number | null; // cm
  weight: number | null; // kg
  goal: 'Fat Loss' | 'Muscle Gain' | 'Maintenance' | string;
  joining_date: string; // YYYY-MM-DD
  medical_issues: string | null;
  notes: string | null;
  created_at: string;
}

export interface Measurement {
  id: string;
  client_id: string;
  date: string; // YYYY-MM-DD
  weight: number | null;
  chest: number | null;
  waist: number | null;
  arms: number | null;
  thigh: number | null;
  body_fat: number | null;
  created_at: string;
}

export interface ProgressPhoto {
  id: string;
  client_id: string;
  image_url: string;
  photo_type: 'front' | 'side' | 'back';
  uploaded_at: string;
}

export interface WorkoutPlan {
  id: string;
  client_id: string;
  day_name: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday' | string;
  exercise_name: string;
  sets: number | null;
  reps: string | null;
  cardio: string | null;
  created_at: string;
}

export interface DietPlan {
  id: string;
  client_id: string;
  meal_1: string | null;
  meal_2: string | null;
  meal_3: string | null;
  protein_target: number | null;
  calories: number | null;
  created_at: string;
}

export interface TrainerNote {
  id: string;
  client_id: string;
  note: string;
  created_at: string;
}
