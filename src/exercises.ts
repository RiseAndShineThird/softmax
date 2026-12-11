/**
 * Built-in exercise library: common gym lifts, searchable by name, muscle or equipment.
 * Written for softmax (exercise names are general knowledge). Custom exercises can always be added too.
 */
export interface LibraryExercise { name: string; muscle: string; equipment: string }

const raw: Record<string, Record<string, string[]>> = {
  chest: {
    barbell: ['Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Close-Grip Bench Press', 'Floor Press'],
    dumbbell: ['Dumbbell Bench Press', 'Incline Dumbbell Press', 'Decline Dumbbell Press', 'Dumbbell Fly', 'Incline Dumbbell Fly', 'Dumbbell Pullover'],
    machine: ['Chest Press Machine', 'Incline Chest Press Machine', 'Pec Deck', 'Smith Machine Bench Press', 'Smith Machine Incline Press'],
    cable: ['Cable Crossover', 'Low-to-High Cable Fly', 'High-to-Low Cable Fly'],
    bodyweight: ['Push-Up', 'Incline Push-Up', 'Decline Push-Up', 'Chest Dip'],
  },
  back: {
    barbell: ['Deadlift', 'Barbell Row', 'Pendlay Row', 'T-Bar Row', 'Rack Pull', 'Sumo Deadlift'],
    dumbbell: ['Dumbbell Row', 'Chest-Supported Dumbbell Row', 'Dumbbell Shrug'],
    machine: ['Seated Row Machine', 'Chest-Supported Row Machine', 'Assisted Pull-Up', 'Lat Pulldown Machine', 'Back Extension'],
    cable: ['Lat Pulldown', 'Close-Grip Lat Pulldown', 'Seated Cable Row', 'Straight-Arm Pulldown', 'Single-Arm Cable Row', 'Face Pull'],
    bodyweight: ['Pull-Up', 'Chin-Up', 'Inverted Row'],
    barbell_traps: ['Barbell Shrug'],
  },
  shoulders: {
    barbell: ['Overhead Press', 'Push Press', 'Behind-the-Neck Press', 'Upright Row'],
    dumbbell: ['Dumbbell Shoulder Press', 'Arnold Press', 'Lateral Raise', 'Front Raise', 'Rear Delt Fly', 'Seated Dumbbell Press'],
    machine: ['Shoulder Press Machine', 'Lateral Raise Machine', 'Reverse Pec Deck', 'Smith Machine Shoulder Press'],
    cable: ['Cable Lateral Raise', 'Cable Front Raise', 'Cable Rear Delt Fly'],
  },
  biceps: {
    barbell: ['Barbell Curl', 'EZ-Bar Curl', 'Preacher Curl', 'Reverse Curl'],
    dumbbell: ['Dumbbell Curl', 'Hammer Curl', 'Incline Dumbbell Curl', 'Concentration Curl', 'Dumbbell Preacher Curl'],
    machine: ['Bicep Curl Machine'],
    cable: ['Cable Curl', 'Rope Hammer Curl', 'Bayesian Curl'],
  },
  triceps: {
    barbell: ['Skull Crusher', 'JM Press'],
    dumbbell: ['Overhead Dumbbell Extension', 'Dumbbell Kickback', 'Dumbbell Skull Crusher'],
    machine: ['Tricep Extension Machine', 'Seated Dip Machine'],
    cable: ['Tricep Pushdown', 'Rope Pushdown', 'Overhead Cable Extension', 'Single-Arm Pushdown'],
    bodyweight: ['Tricep Dip', 'Bench Dip', 'Diamond Push-Up'],
  },
  quads: {
    barbell: ['Back Squat', 'Front Squat', 'Box Squat', 'Pause Squat', 'Barbell Lunge'],
    dumbbell: ['Goblet Squat', 'Bulgarian Split Squat', 'Dumbbell Lunge', 'Walking Lunge', 'Step-Up'],
    machine: ['Leg Press', 'Hack Squat', 'Leg Extension', 'Smith Machine Squat', 'Pendulum Squat', 'Belt Squat'],
    bodyweight: ['Bodyweight Squat', 'Pistol Squat'],
  },
  hamstrings: {
    barbell: ['Romanian Deadlift', 'Stiff-Leg Deadlift', 'Good Morning'],
    dumbbell: ['Dumbbell Romanian Deadlift', 'Single-Leg Romanian Deadlift'],
    machine: ['Lying Leg Curl', 'Seated Leg Curl', 'Standing Leg Curl'],
    bodyweight: ['Nordic Curl'],
  },
  glutes: {
    barbell: ['Hip Thrust', 'Glute Bridge'],
    machine: ['Hip Thrust Machine', 'Hip Abduction Machine', 'Hip Adduction Machine', 'Glute Kickback Machine'],
    cable: ['Cable Kickback', 'Cable Pull-Through'],
  },
  calves: {
    machine: ['Standing Calf Raise', 'Seated Calf Raise', 'Leg Press Calf Raise', 'Smith Machine Calf Raise'],
    dumbbell: ['Dumbbell Calf Raise'],
  },
  core: {
    bodyweight: ['Plank', 'Hanging Leg Raise', 'Hanging Knee Raise', 'Crunch', 'Sit-Up', 'Russian Twist', 'Ab Wheel Rollout', 'Dead Bug', 'Side Plank'],
    cable: ['Cable Crunch', 'Pallof Press', 'Cable Woodchopper'],
    machine: ['Ab Crunch Machine', 'Captain’s Chair Leg Raise'],
  },
  'full body': {
    barbell: ['Power Clean', 'Clean and Jerk', 'Snatch', 'Thruster'],
    kettlebell: ['Kettlebell Swing', 'Turkish Get-Up', 'Kettlebell Goblet Squat'],
    other: ['Farmer’s Carry', 'Sled Push', 'Battle Ropes', 'Burpee'],
  },
  forearms: {
    barbell: ['Wrist Curl', 'Reverse Wrist Curl'],
    other: ['Dead Hang', 'Plate Pinch'],
  },
};

export const EXERCISES: LibraryExercise[] = Object.entries(raw)
  .flatMap(([muscle, byEq]) =>
    Object.entries(byEq).flatMap(([equipment, names]) =>
      names.map(name => ({ name, muscle, equipment: equipment.replace('_traps', '') }))))
  .sort((a, b) => a.name.localeCompare(b.name));

/** Match every typed word against name, muscle and equipment ("db press" finds Dumbbell Shoulder Press). */
export function searchExercises(q: string, list: LibraryExercise[] = EXERCISES): LibraryExercise[] {
  const words = q.toLowerCase().replace(/\bdb\b/g, 'dumbbell').replace(/\bbb\b/g, 'barbell').split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.filter(e => {
    const hay = `${e.name} ${e.muscle} ${e.equipment}`.toLowerCase();
    return words.every(w => hay.includes(w));
  });
}
