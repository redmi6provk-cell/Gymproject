-- SQL Schema for Gym Client Management System (Supabase PostgreSQL)

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS trainer_notes CASCADE;
DROP TABLE IF EXISTS diet_plans CASCADE;
DROP TABLE IF EXISTS workout_plans CASCADE;
DROP TABLE IF EXISTS progress_photos CASCADE;
DROP TABLE IF EXISTS measurements CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

-- 3. Create Clients Table
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    age INTEGER,
    gender TEXT,
    height NUMERIC, -- in cm
    weight NUMERIC, -- in kg
    goal TEXT, -- e.g. "Fat Loss", "Muscle Gain", "Maintenance"
    joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
    medical_issues TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Create Measurements Table
CREATE TABLE measurements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    weight NUMERIC, -- in kg
    chest NUMERIC,  -- in inches
    waist NUMERIC,  -- in inches
    arms NUMERIC,   -- in inches
    thigh NUMERIC,  -- in inches
    body_fat NUMERIC, -- percentage
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Create Progress Photos Table
CREATE TABLE progress_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    image_url TEXT NOT NULL,
    photo_type TEXT NOT NULL CHECK (photo_type IN ('front', 'side', 'back')),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. Create Workout Plans Table
CREATE TABLE workout_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    day_name TEXT NOT NULL, -- "Monday", "Tuesday", etc.
    exercise_name TEXT NOT NULL,
    sets INTEGER,
    reps TEXT, -- e.g. "12", "10-12", "8/8/6"
    cardio TEXT, -- Cardio description
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. Create Diet Plans Table
CREATE TABLE diet_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    meal_1 TEXT,
    meal_2 TEXT,
    meal_3 TEXT,
    protein_target INTEGER, -- in grams
    calories INTEGER, -- in kcal
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. Create Trainer Notes Table
CREATE TABLE trainer_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    note TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 9. Create Indexes for optimization
CREATE INDEX idx_measurements_client_id ON measurements(client_id);
CREATE INDEX idx_progress_photos_client_id ON progress_photos(client_id);
CREATE INDEX idx_workout_plans_client_id ON workout_plans(client_id);
CREATE INDEX idx_diet_plans_client_id ON diet_plans(client_id);
CREATE INDEX idx_trainer_notes_client_id ON trainer_notes(client_id);
