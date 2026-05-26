# Gym Client Management System

## Project Overview

A simple Gym Client Management System built for a single admin (trainer/gym owner).

No client login.

Only admin can:

- Manage clients
- Track measurements
- Assign workouts
- Manage diet plans
- Upload progress photos
- Add trainer notes

---

# Tech Stack

## Frontend + Backend

- Next.js 15
- TypeScript
- Tailwind CSS

## Database

- Supabase PostgreSQL

## File Storage

- Supabase Storage

## Hosting

- Vercel

---

# Deployment Architecture

Admin
|
v
Next.js App (Vercel)
|
v
Supabase PostgreSQL
|
v
Supabase Storage

---

# MVP Features

## 1. Client Management

### Fields

- Name
- Phone Number
- Age
- Gender
- Height (cm)
- Weight (kg)
- Goal
  - Fat Loss
  - Muscle Gain
  - Maintenance
- Joining Date
- Medical Issues
- Notes

### Actions

- Create Client
- View Client
- Edit Client
- Delete Client
- Search Client

---

## 2. Body Measurements

Track client measurements weekly or monthly.

### Fields

- Date
- Weight
- Chest
- Waist
- Arms
- Thigh
- Body Fat %

### Actions

- Add Measurement
- Edit Measurement
- Delete Measurement
- View Measurement History

---

## 3. Progress Photos

Store client transformation photos.

### Photo Types

- Front
- Side
- Back

### Actions

- Upload Photo
- View Photo
- Delete Photo

Storage:
Supabase Storage

---

## 4. Workout Routine

Assign workout plans.

### Fields

- Day Name
- Workout Name
- Exercise Name
- Sets
- Reps
- Cardio Details

### Example

Monday
- Bench Press
- Incline Dumbbell Press
- Tricep Pushdown

Tuesday
- Lat Pulldown
- Seated Row
- Dumbbell Curl

Sunday
- Rest Day

---

## 5. Diet Plan

Assign diet plans.

### Fields

Meal 1

Meal 2

Meal 3

Protein Target (grams)

Calories

### Example

Meal 1
- Oats
- Whey Protein

Meal 2
- Rice
- Chicken Breast

Meal 3
- Eggs
- Salad

Protein Target
150g

Calories
2200 kcal

---

## 6. Trainer Notes

Private notes visible only to admin.

### Examples

- Low consistency
- Skipping cardio
- Diet cheating
- Injury issue
- Supplement recommendation

### Actions

- Add Note
- Edit Note
- Delete Note

---

# Database Schema

## clients

| Column | Type |
|----------|----------|
| id | UUID |
| name | TEXT |
| phone | TEXT |
| age | INTEGER |
| gender | TEXT |
| height | NUMERIC |
| weight | NUMERIC |
| goal | TEXT |
| joining_date | DATE |
| medical_issues | TEXT |
| notes | TEXT |
| created_at | TIMESTAMP |

---

## measurements

| Column | Type |
|----------|----------|
| id | UUID |
| client_id | UUID |
| date | DATE |
| weight | NUMERIC |
| chest | NUMERIC |
| waist | NUMERIC |
| arms | NUMERIC |
| thigh | NUMERIC |
| body_fat | NUMERIC |
| created_at | TIMESTAMP |

---

## progress_photos

| Column | Type |
|----------|----------|
| id | UUID |
| client_id | UUID |
| image_url | TEXT |
| uploaded_at | TIMESTAMP |

---

## workout_plans

| Column | Type |
|----------|----------|
| id | UUID |
| client_id | UUID |
| day_name | TEXT |
| exercise_name | TEXT |
| sets | INTEGER |
| reps | INTEGER |
| cardio | TEXT |

---

## diet_plans

| Column | Type |
|----------|----------|
| id | UUID |
| client_id | UUID |
| meal_1 | TEXT |
| meal_2 | TEXT |
| meal_3 | TEXT |
| protein_target | INTEGER |
| calories | INTEGER |

---

## trainer_notes

| Column | Type |
|----------|----------|
| id | UUID |
| client_id | UUID |
| note | TEXT |
| created_at | TIMESTAMP |

---

# Pages

## Login

Admin Login

---

## Dashboard

Show:

- Total Clients
- Recent Clients
- Latest Measurements
- Latest Notes

---

## Clients

- Client List
- Add Client
- Edit Client

---

## Client Profile

Tabs:

- Details
- Measurements
- Photos
- Workout Plan
- Diet Plan
- Notes

---

# Future Features

## Attendance

- Present
- Absent

---

## Payment Tracking

Fields:

- Amount
- Due Date
- Status

Status:

- Paid
- Pending

---

## WhatsApp Integration

Open WhatsApp directly from client profile.

Example:

https://wa.me/91XXXXXXXXXX

---

## BMI Calculator

Formula:

BMI = Weight(kg) / Height(m)^2

---

# Folder Structure

src/

├── app/

│ ├── dashboard/

│ ├── clients/

│ ├── login/

│ └── api/

│

├── components/

│ ├── ui/

│ ├── client/

│ ├── workout/

│ └── diet/

│

├── lib/

│ ├── supabase.ts

│ └── auth.ts

│

├── types/

│

└── utils/

---

# Free Hosting Plan

Frontend:
- Vercel

Database:
- Supabase PostgreSQL

File Storage:
- Supabase Storage

Total Cost:
₹0 (MVP Stage)

---

# Version Roadmap

## v1.0

- Client Management
- Measurements
- Progress Photos
- Workout Plans
- Diet Plans
- Trainer Notes

## v1.1

- Attendance

## v1.2

- Payment Tracking

## v1.3

- WhatsApp Integration

## v1.4

- BMI Calculator