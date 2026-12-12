// Guided programs and challenges are activities, not sessions of the weekly routine.
export const isWeeklyPlanWorkout = workout => Boolean(workout) && !workout.challenge && !workout.guidedProgram
