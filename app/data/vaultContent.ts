export type ExerciseItem = {
  id: string;
  name: string;
  sets: string;
  reps: string;
  rest: string;
  restSeconds: number;
  videoUrl: string;
  muscleGroup: string;
};

export type WorkoutSession = {
  id: string;
  title: string;
  focus: string;
  duration: string;
  exercises: ExerciseItem[];
};

export type WeeklyFreq = "4x" | "3x" | "2x";
export type ProgramTrack = "beginner" | "advanced" | "home";

export const PROGRAM_TRACK_LABELS: Record<ProgramTrack, string> = {
  beginner: "Beginner Gym Plan",
  advanced: "Advanced Gym Plan",
  home: "Home Workout Plan",
};

export const WEEK_DAYS = [
  { index: 0, short: "Mon", full: "Monday" },
  { index: 1, short: "Tue", full: "Tuesday" },
  { index: 2, short: "Wed", full: "Wednesday" },
  { index: 3, short: "Thu", full: "Thursday" },
  { index: 4, short: "Fri", full: "Friday" },
  { index: 5, short: "Sat", full: "Saturday" },
  { index: 6, short: "Sun", full: "Sunday" },
] as const;

// 1. BEGINNER GYM SESSIONS
const BEGINNER_SESSIONS: Record<string, WorkoutSession> = {
  day1: {
    id: "beg-upper-a",
    title: "Beginner Upper Body Foundation",
    focus: "Chest • Back • Shoulders",
    duration: "45 min",
    exercises: [
      {
        id: "b1-1",
        name: "Machine Chest Press",
        sets: "3",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Chest",
        videoUrl: "https://www.muscleandstrength.com/exercises/seated-machine-chest-press.html",
      },
      {
        id: "b1-2",
        name: "Lat Pulldown (Neutral Grip)",
        sets: "3",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Back",
        videoUrl: "https://www.muscleandstrength.com/exercises/lat-pull-down.html",
      },
      {
        id: "b1-3",
        name: "Seated Dumbbell Shoulder Press",
        sets: "3",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Shoulders",
        videoUrl: "https://www.muscleandstrength.com/exercises/seated-dumbbell-press.html",
      },
      {
        id: "b1-4",
        name: "Cable Tricep Pushdowns",
        sets: "3",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Triceps",
        videoUrl: "https://www.muscleandstrength.com/exercises/tricep-rope-pushdown.html",
      },
    ],
  },
  day2: {
    id: "beg-lower-a",
    title: "Beginner Lower Body & Core",
    focus: "Quads • Glutes • Abs",
    duration: "50 min",
    exercises: [
      {
        id: "b2-1",
        name: "Goblet Squat",
        sets: "3",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Quads",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-goblet-squat.html",
      },
      {
        id: "b2-2",
        name: "Leg Press Machine",
        sets: "3",
        reps: "12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Legs",
        videoUrl: "https://www.muscleandstrength.com/exercises/45-degree-leg-press.html",
      },
      {
        id: "b2-3",
        name: "Seated Leg Curl",
        sets: "3",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Hamstrings",
        videoUrl: "https://www.muscleandstrength.com/exercises/seated-leg-curl.html",
      },
      {
        id: "b2-4",
        name: "Plank Hold",
        sets: "3",
        reps: "45 sec",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Core",
        videoUrl: "https://www.muscleandstrength.com/exercises/hover.html",
      },
    ],
  },
  day3: {
    id: "beg-upper-b",
    title: "Beginner Push & Pull Balance",
    focus: "Back • Chest • Arms",
    duration: "45 min",
    exercises: [
      {
        id: "b3-1",
        name: "Incline Dumbbell Press",
        sets: "3",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Chest",
        videoUrl: "https://www.muscleandstrength.com/exercises/incline-dumbbell-bench-press.html",
      },
      {
        id: "b3-2",
        name: "Seated Cable Row",
        sets: "3",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Back",
        videoUrl: "https://www.muscleandstrength.com/exercises/seated-row.html",
      },
      {
        id: "b3-3",
        name: "Dumbbell Lateral Raises",
        sets: "3",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Shoulders",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-lateral-raise.html",
      },
      {
        id: "b3-4",
        name: "Dumbbell Bicep Curls",
        sets: "3",
        reps: "12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Biceps",
        videoUrl: "https://www.muscleandstrength.com/exercises/standing-dumbbell-curl.html",
      },
    ],
  },
  day4: {
    id: "beg-full",
    title: "Beginner Full Body Conditioning",
    focus: "Glutes • Back • Conditioning",
    duration: "45 min",
    exercises: [
      {
        id: "b4-1",
        name: "Dumbbell Romanian Deadlift",
        sets: "3",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Hamstrings",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-romanian-deadlift.html",
      },
      {
        id: "b4-2",
        name: "Walking Dumbbell Lunges",
        sets: "3",
        reps: "10 / leg",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Glutes",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-lunge.html",
      },
      {
        id: "b4-3",
        name: "Face Pulls",
        sets: "3",
        reps: "15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Rear Delts",
        videoUrl: "https://www.muscleandstrength.com/exercises/face-pull.html",
      },
    ],
  },
};

// 2. ADVANCED GYM SESSIONS
const ADVANCED_SESSIONS: Record<string, WorkoutSession> = {
  day1: {
    id: "adv-push",
    title: "Advanced Upper Push Hypertrophy",
    focus: "Chest • Shoulders • Triceps",
    duration: "60 min",
    exercises: [
      {
        id: "a1-1",
        name: "Incline Dumbbell Press",
        sets: "4",
        reps: "8–10",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Chest",
        videoUrl: "https://www.muscleandstrength.com/exercises/incline-dumbbell-bench-press.html",
      },
      {
        id: "a1-2",
        name: "Flat Barbell Bench Press",
        sets: "4",
        reps: "6–8",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Chest",
        videoUrl: "https://www.muscleandstrength.com/exercises/barbell-bench-press.html",
      },
      {
        id: "a1-3",
        name: "Dumbbell Lateral Raises (Drop Set)",
        sets: "4",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Shoulders",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-lateral-raise.html",
      },
      {
        id: "a1-4",
        name: "Overhead Cable Tricep Extension",
        sets: "4",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Triceps",
        videoUrl: "https://www.muscleandstrength.com/exercises/overhead-rope-tricep-extension.html",
      },
    ],
  },
  day2: {
    id: "adv-lower",
    title: "Advanced Lower Body Power",
    focus: "Quads • Glutes • Hamstrings",
    duration: "65 min",
    exercises: [
      {
        id: "a2-1",
        name: "Barbell Back Squat",
        sets: "4",
        reps: "6–8",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Quads",
        videoUrl: "https://www.muscleandstrength.com/exercises/squat.html",
      },
      {
        id: "a2-2",
        name: "Romanian Deadlift (RDL)",
        sets: "4",
        reps: "8–10",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Hamstrings",
        videoUrl: "https://www.muscleandstrength.com/exercises/romanian-deadlift.html",
      },
      {
        id: "a2-3",
        name: "Bulgarian Split Squats",
        sets: "4",
        reps: "10 / leg",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Glutes",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-split-squat.html",
      },
      {
        id: "a2-4",
        name: "Standing Calf Raises",
        sets: "4",
        reps: "15–20",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Calves",
        videoUrl: "https://www.muscleandstrength.com/exercises/standing-calf-raise.html",
      },
    ],
  },
  day3: {
    id: "adv-pull",
    title: "Advanced Upper Pull & Arms",
    focus: "Back • Rear Delts • Biceps",
    duration: "60 min",
    exercises: [
      {
        id: "a3-1",
        name: "Wide-Grip Lat Pulldown",
        sets: "4",
        reps: "8–10",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Back",
        videoUrl: "https://www.muscleandstrength.com/exercises/lat-pull-down.html",
      },
      {
        id: "a3-2",
        name: "Seated Cable Row (Heavy)",
        sets: "4",
        reps: "8–10",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Back",
        videoUrl: "https://www.muscleandstrength.com/exercises/seated-row.html",
      },
      {
        id: "a3-3",
        name: "Face Pulls",
        sets: "4",
        reps: "15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Rear Delts",
        videoUrl: "https://www.muscleandstrength.com/exercises/face-pull.html",
      },
      {
        id: "a3-4",
        name: "EZ-Bar Bicep Curls",
        sets: "4",
        reps: "10–12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Biceps",
        videoUrl: "https://www.muscleandstrength.com/exercises/ez-bar-curl.html",
      },
    ],
  },
  day4: {
    id: "adv-full",
    title: "Advanced Aesthetics & Weak Points",
    focus: "Delts • Glutes • Core",
    duration: "55 min",
    exercises: [
      {
        id: "a4-1",
        name: "Seated Dumbbell Shoulder Press",
        sets: "4",
        reps: "8–10",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Shoulders",
        videoUrl: "https://www.muscleandstrength.com/exercises/seated-dumbbell-press.html",
      },
      {
        id: "a4-2",
        name: "Walking Dumbbell Lunges",
        sets: "3",
        reps: "12 / leg",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Legs",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-lunge.html",
      },
      {
        id: "a4-3",
        name: "Single-Arm Dumbbell Row",
        sets: "4",
        reps: "10 / side",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Back",
        videoUrl: "https://www.muscleandstrength.com/exercises/one-arm-dumbbell-row.html",
      },
      {
        id: "a4-4",
        name: "Hanging Leg Raises",
        sets: "4",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Core",
        videoUrl: "https://www.muscleandstrength.com/exercises/hanging-leg-raise.html",
      },
    ],
  },
};

// 3. HOME WORKOUT SESSIONS
const HOME_SESSIONS: Record<string, WorkoutSession> = {
  day1: {
    id: "home-upper",
    title: "Home Upper Body Sculpt",
    focus: "Chest • Shoulders • Arms",
    duration: "40 min",
    exercises: [
      {
        id: "h1-1",
        name: "Push-Ups (Standard or Incline)",
        sets: "4",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Chest",
        videoUrl: "https://www.muscleandstrength.com/exercises/push-up.html",
      },
      {
        id: "h1-2",
        name: "Dumbbell Floor Press",
        sets: "3",
        reps: "12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Chest",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-floor-press.html",
      },
      {
        id: "h1-3",
        name: "Standing Dumbbell Shoulder Press",
        sets: "3",
        reps: "12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Shoulders",
        videoUrl: "https://www.muscleandstrength.com/exercises/standing-dumbbell-press.html",
      },
      {
        id: "h1-4",
        name: "Dumbbell Lateral Raises",
        sets: "3",
        reps: "15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Shoulders",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-lateral-raise.html",
      },
    ],
  },
  day2: {
    id: "home-lower",
    title: "Home Lower Body & Glutes",
    focus: "Quads • Glutes • Hamstrings",
    duration: "45 min",
    exercises: [
      {
        id: "h2-1",
        name: "Dumbbell Goblet Squat",
        sets: "4",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Quads",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-goblet-squat.html",
      },
      {
        id: "h2-2",
        name: "Bulgarian Split Squats (Chair/Couch)",
        sets: "3",
        reps: "10 / leg",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Glutes",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-split-squat.html",
      },
      {
        id: "h2-3",
        name: "Dumbbell Romanian Deadlift",
        sets: "4",
        reps: "12",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Hamstrings",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-romanian-deadlift.html",
      },
      {
        id: "h2-4",
        name: "Glute Bridges",
        sets: "4",
        reps: "15–20",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Glutes",
        videoUrl: "https://www.muscleandstrength.com/exercises/glute-bridge.html",
      },
    ],
  },
  day3: {
    id: "home-back-arms",
    title: "Home Back & Arms Tone",
    focus: "Back • Biceps • Triceps",
    duration: "40 min",
    exercises: [
      {
        id: "h3-1",
        name: "Single-Arm Dumbbell Row",
        sets: "4",
        reps: "12 / side",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Back",
        videoUrl: "https://www.muscleandstrength.com/exercises/one-arm-dumbbell-row.html",
      },
      {
        id: "h3-2",
        name: "Bent-Over Dumbbell Reverse Fly",
        sets: "3",
        reps: "15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Rear Delts",
        videoUrl: "https://www.muscleandstrength.com/exercises/bent-over-dumbbell-reverse-fly.html",
      },
      {
        id: "h3-3",
        name: "Hammer Curls",
        sets: "3",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Biceps",
        videoUrl: "https://www.muscleandstrength.com/exercises/hammer-curl.html",
      },
      {
        id: "h3-4",
        name: "Chair Tricep Dips",
        sets: "3",
        reps: "12–15",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Triceps",
        videoUrl: "https://www.muscleandstrength.com/exercises/bench-dips.html",
      },
    ],
  },
  day4: {
    id: "home-core-burn",
    title: "Home Full Body & Core Burn",
    focus: "Fat Loss • Abs • Conditioning",
    duration: "35 min",
    exercises: [
      {
        id: "h4-1",
        name: "Reverse Lunges",
        sets: "3",
        reps: "12 / leg",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Legs",
        videoUrl: "https://www.muscleandstrength.com/exercises/dumbbell-reverse-lunge.html",
      },
      {
        id: "h4-2",
        name: "Mountain Climbers",
        sets: "4",
        reps: "30 sec",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Conditioning",
        videoUrl: "https://www.muscleandstrength.com/exercises/mountain-climber.html",
      },
      {
        id: "h4-3",
        name: "Plank Hold",
        sets: "4",
        reps: "45–60 sec",
        rest: "2 min",
        restSeconds: 120,
        muscleGroup: "Core",
        videoUrl: "https://www.muscleandstrength.com/exercises/hover.html",
      },
    ],
  },
};

function buildSchedule(sessions: Record<string, WorkoutSession>): Record<WeeklyFreq, Record<number, WorkoutSession | null>> {
  return {
    // 4x Default: Одмор Среда (2), Петок (4), Недела (6)
    "4x": {
      0: sessions.day1,
      1: sessions.day2,
      2: null,
      3: sessions.day3,
      4: null,
      5: sessions.day4,
      6: null,
    },
    // 3x Busy: Понеделник (0), Среда (2), Петок (4)
    "3x": {
      0: sessions.day1,
      1: null,
      2: sessions.day2,
      3: null,
      4: sessions.day3,
      5: null,
      6: null,
    },
    // 2x Minimal: Вторник (1), Среда (2)
    "2x": {
      0: null,
      1: sessions.day1,
      2: sessions.day2,
      3: null,
      4: null,
      5: null,
      6: null,
    },
  };
}

export const PROGRAM_SCHEDULES: Record<
  ProgramTrack,
  Record<WeeklyFreq, Record<number, WorkoutSession | null>>
> = {
  beginner: buildSchedule(BEGINNER_SESSIONS),
  advanced: buildSchedule(ADVANCED_SESSIONS),
  home: buildSchedule(HOME_SESSIONS),
};

export const REST_DAY_HABITS = [
  { id: "rest-steps", label: "8,000 – 10,000 Daily Steps (Light Walk)" },
  { id: "rest-water", label: "Drink 3L+ Water & Electrolytes" },
  { id: "rest-sleep", label: "7–8 Hours Quality Sleep for Muscle Growth" },
];

export type MealOption = {
  name: string;
  ingredients: string;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
};

export type MealSlot = {
  id: string;
  mealNumber: string;
  slotName: string;
  time: string;
  options: MealOption[];
};

export type NutritionMode = "cutting" | "bulking" | "vegan";

export const NUTRITION_PLANS_DATA: Record<NutritionMode, MealSlot[]> = {
  cutting: [
    {
      id: "c-m1",
      mealNumber: "Meal 1",
      slotName: "Breakfast",
      time: "08:30",
      options: [
        {
          name: "Egg White & Whole Egg Veggie Omelette",
          ingredients: "2 whole eggs, 150ml egg whites, spinach, 1 slice wholegrain toast",
          kcal: 380,
          protein: 34,
          carbs: 28,
          fats: 13,
        },
        {
          name: "Greek Yogurt & Whey Berry Bowl",
          ingredients: "250g 0% Greek yogurt, 25g whey protein, 80g mixed berries, cinnamon",
          kcal: 350,
          protein: 42,
          carbs: 30,
          fats: 4,
        },
        {
          name: "High-Protein Cottage Cheese Toast",
          ingredients: "200g low-fat cottage cheese, 2 rye toasts, cherry tomatoes, cucumber",
          kcal: 370,
          protein: 32,
          carbs: 36,
          fats: 9,
        },
      ],
    },
    {
      id: "c-m2",
      mealNumber: "Meal 2",
      slotName: "Lunch",
      time: "13:30",
      options: [
        {
          name: "Grilled Chicken & Roasted Sweet Potato",
          ingredients: "180g chicken breast, 180g sweet potato, steamed broccoli, 1 tsp olive oil",
          kcal: 490,
          protein: 48,
          carbs: 44,
          fats: 11,
        },
        {
          name: "Turkey Breast & Jasmine Rice Bowl",
          ingredients: "180g lean turkey breast, 150g cooked rice, mixed green salad, lemon",
          kcal: 475,
          protein: 46,
          carbs: 48,
          fats: 9,
        },
        {
          name: "Tuna & Quinoa Mediterranean Salad",
          ingredients: "160g tuna in water, 140g cooked quinoa, peppers, olives, light dressing",
          kcal: 460,
          protein: 44,
          carbs: 40,
          fats: 12,
        },
      ],
    },
    {
      id: "c-m3",
      mealNumber: "Meal 3",
      slotName: "Post-Workout Snack",
      time: "16:30",
      options: [
        {
          name: "Whey Shake & Green Apple",
          ingredients: "1 scoop whey isolate, cold water, 1 medium green apple",
          kcal: 215,
          protein: 27,
          carbs: 24,
          fats: 1,
        },
        {
          name: "Skyr Yogurt & Rice Cakes",
          ingredients: "170g plain Skyr, 2 plain rice cakes, pinch of stevia",
          kcal: 220,
          protein: 22,
          carbs: 28,
          fats: 2,
        },
      ],
    },
    {
      id: "c-m4",
      mealNumber: "Meal 4",
      slotName: "Dinner",
      time: "19:30",
      options: [
        {
          name: "Baked White Fish & Asparagus",
          ingredients: "200g cod or sea bass, 150g boiled potatoes, grilled asparagus, garlic",
          kcal: 420,
          protein: 44,
          carbs: 34,
          fats: 10,
        },
        {
          name: "Lean Beef Stir-Fry & Zucchini",
          ingredients: "160g 5% lean beef strips, bell peppers, zucchini, soy sauce, 100g rice",
          kcal: 450,
          protein: 42,
          carbs: 36,
          fats: 13,
        },
        {
          name: "Crispy Air-Fryer Chicken Salad",
          ingredients: "180g spiced chicken breast, arugula, 40g avocado, balsamic glaze",
          kcal: 430,
          protein: 46,
          carbs: 18,
          fats: 18,
        },
      ],
    },
  ],

  bulking: [
    {
      id: "b-m1",
      mealNumber: "Meal 1",
      slotName: "Breakfast",
      time: "08:30",
      options: [
        {
          name: "Anabolic Peanut Butter & Banana Oats",
          ingredients: "100g rolled oats, 1 scoop whey, 1 banana, 20g peanut butter, milk",
          kcal: 740,
          protein: 46,
          carbs: 92,
          fats: 20,
        },
        {
          name: "3-Egg Avocado Toast & Cheese Omelette",
          ingredients: "3 whole eggs, 2 egg whites, 50g feta, 2 slices sourdough, 1/2 avocado",
          kcal: 710,
          protein: 44,
          carbs: 54,
          fats: 32,
        },
      ],
    },
    {
      id: "b-m2",
      mealNumber: "Meal 2",
      slotName: "Lunch",
      time: "13:30",
      options: [
        {
          name: "Lean Beef & Jasmine Rice Power Skillet",
          ingredients: "200g lean ground beef, 250g cooked jasmine rice, peppers, olive oil",
          kcal: 780,
          protein: 52,
          carbs: 86,
          fats: 22,
        },
        {
          name: "Creamy Chicken Pesto Pasta",
          ingredients: "200g chicken breast, 120g dry pasta, 1 tbsp pesto, parmesan, spinach",
          kcal: 790,
          protein: 56,
          carbs: 90,
          fats: 21,
        },
      ],
    },
    {
      id: "b-m3",
      mealNumber: "Meal 3",
      slotName: "Mass Shake / Snack",
      time: "16:30",
      options: [
        {
          name: "Evolution Mass Smoothie",
          ingredients: "1 scoop whey, 50g oats, 1 banana, 250ml milk, 15g honey",
          kcal: 540,
          protein: 38,
          carbs: 76,
          fats: 9,
        },
        {
          name: "Greek Yogurt, Granola & Almonds",
          ingredients: "250g full-fat Greek yogurt, 60g granola, 20g roasted almonds",
          kcal: 560,
          protein: 32,
          carbs: 54,
          fats: 24,
        },
      ],
    },
    {
      id: "b-m4",
      mealNumber: "Meal 4",
      slotName: "Dinner",
      time: "19:30",
      options: [
        {
          name: "Grilled Salmon & Sweet Potato Mash",
          ingredients: "200g Atlantic salmon, 280g sweet potato, green beans, butter",
          kcal: 720,
          protein: 46,
          carbs: 64,
          fats: 28,
        },
        {
          name: "Chicken Thighs & Potato Wedges",
          ingredients: "220g skinless chicken thighs, 300g baked potatoes, Greek salad",
          kcal: 730,
          protein: 50,
          carbs: 72,
          fats: 24,
        },
      ],
    },
  ],

  vegan: [
    {
      id: "v-m1",
      mealNumber: "Meal 1",
      slotName: "Breakfast",
      time: "08:30",
      options: [
        {
          name: "Tofu Scramble & Avocado Sourdough",
          ingredients: "200g firm tofu, turmeric, spinach, 2 slices sourdough, 1/2 avocado",
          kcal: 510,
          protein: 30,
          carbs: 48,
          fats: 21,
        },
        {
          name: "Pea Protein Berry Overnight Oats",
          ingredients: "80g oats, 1 scoop vegan protein, soy milk, chia seeds, berries",
          kcal: 495,
          protein: 34,
          carbs: 62,
          fats: 12,
        },
      ],
    },
    {
      id: "v-m2",
      mealNumber: "Meal 2",
      slotName: "Lunch",
      time: "13:30",
      options: [
        {
          name: "Crispy Tempeh & Quinoa Buddha Bowl",
          ingredients: "160g marinated tempeh, 180g cooked quinoa, edamame, tahini drizzle",
          kcal: 620,
          protein: 38,
          carbs: 62,
          fats: 22,
        },
        {
          name: "Red Lentil Bolognese & Wholewheat Pasta",
          ingredients: "100g dry red lentils, 100g wholewheat pasta, tomato sauce, nutritional yeast",
          kcal: 610,
          protein: 35,
          carbs: 96,
          fats: 8,
        },
      ],
    },
    {
      id: "v-m3",
      mealNumber: "Meal 3",
      slotName: "Dinner",
      time: "19:00",
      options: [
        {
          name: "Seitan & Roasted Sweet Potato Stir-Fry",
          ingredients: "150g seitan strips, 200g sweet potato, broccoli, sesame oil",
          kcal: 540,
          protein: 42,
          carbs: 58,
          fats: 14,
        },
        {
          name: "Chickpea Coconut Curry & Basmati Rice",
          ingredients: "200g cooked chickpeas, light coconut milk, spinach, 180g cooked rice",
          kcal: 560,
          protein: 24,
          carbs: 78,
          fats: 16,
        },
      ],
    },
  ],
};