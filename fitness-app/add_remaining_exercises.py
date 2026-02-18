#!/usr/bin/env python3
"""
Script to add remaining exercises to reach 360+ total
"""

# Back Exercises (40 exercises)
back_exercises = [
    ("bent-over-barbell-row", "Bent Over Barbell Row", "Compound rowing exercise for back thickness", "back", ["barbell"], "intermediate"),
    ("t-bar-row", "T-Bar Row", "Rowing variation using T-bar for back development", "back", ["barbell"], "intermediate"),
    ("seated-cable-row", "Seated Cable Row", "Cable row for mid-back development", "back", ["cable-machine"], "beginner"),
    ("single-arm-dumbbell-row", "Single Arm Dumbbell Row", "Unilateral row for back strength", "back", ["dumbbells", "bench"], "beginner"),
    ("inverted-row", "Inverted Row", "Bodyweight rowing exercise", "back", ["none"], "beginner"),
    ("wide-grip-pull-ups", "Wide Grip Pull-ups", "Pull-ups with wide grip for lat width", "back", ["pull-up-bar"], "intermediate"),
    ("close-grip-pull-ups", "Close Grip Pull-ups", "Pull-ups with close grip for lat thickness", "back", ["pull-up-bar"], "intermediate"),
    ("negative-pull-ups", "Negative Pull-ups", "Pull-ups focusing on lowering phase", "back", ["pull-up-bar"], "beginner"),
    ("assisted-pull-ups", "Assisted Pull-ups", "Pull-ups with assistance", "back", ["pull-up-bar", "assistance-machine"], "beginner"),
    ("weighted-pull-ups", "Weighted Pull-ups", "Pull-ups with added weight", "back", ["pull-up-bar", "weight-belt"], "advanced"),
    ("neutral-grip-pull-ups", "Neutral Grip Pull-ups", "Pull-ups with palms facing each other", "back", ["pull-up-bar"], "intermediate"),
    ("commando-pull-ups", "Commando Pull-ups", "Pull-ups with alternating sides", "back", ["pull-up-bar"], "advanced"),
    ("wide-grip-lat-pulldown", "Wide Grip Lat Pulldown", "Lat pulldown with wide grip", "back", ["lat-pulldown-machine"], "beginner"),
    ("close-grip-lat-pulldown", "Close Grip Lat Pulldown", "Lat pulldown with close grip", "back", ["lat-pulldown-machine"], "beginner"),
    ("reverse-grip-lat-pulldown", "Reverse Grip Lat Pulldown", "Lat pulldown with underhand grip", "back", ["lat-pulldown-machine"], "beginner"),
    ("straight-arm-pulldown", "Straight Arm Pulldown", "Isolation exercise for lats", "back", ["cable-machine"], "intermediate"),
    ("face-pulls", "Face Pulls", "Cable exercise for rear delts and upper back", "back", ["cable-machine"], "beginner"),
    ("cable-row", "Cable Row", "Rowing exercise using cables", "back", ["cable-machine"], "beginner"),
    ("one-arm-cable-row", "One Arm Cable Row", "Unilateral cable row", "back", ["cable-machine"], "intermediate"),
    ("pendlay-row", "Pendlay Row", "Barbell row from floor", "back", ["barbell"], "intermediate"),
    ("yates-row", "Yates Row", "Underhand barbell row", "back", ["barbell"], "intermediate"),
    ("meadows-row", "Meadows Row", "T-bar row variation", "back", ["barbell"], "advanced"),
    ("kroc-row", "Kroc Row", "Heavy single-arm dumbbell row", "back", ["dumbbells"], "advanced"),
    ("chest-supported-row", "Chest Supported Row", "Row with chest support", "back", ["dumbbells", "incline-bench"], "intermediate"),
    ("machine-row", "Machine Row", "Rowing on machine", "back", ["row-machine"], "beginner"),
    ("landmine-row", "Landmine Row", "Row using landmine setup", "back", ["barbell", "landmine"], "intermediate"),
    ("gorilla-row", "Gorilla Row", "Alternating dumbbell row in push-up position", "back", ["dumbbells"], "intermediate"),
    ("renegade-row", "Renegade Row", "Rowing in plank position", "back", ["dumbbells"], "advanced"),
    ("superman", "Superman", "Bodyweight lower back exercise", "back", ["none"], "beginner"),
    ("good-morning", "Good Morning", "Hip hinge exercise for posterior chain", "back", ["barbell"], "intermediate"),
    ("rack-pulls", "Rack Pulls", "Deadlift from elevated position", "back", ["barbell"], "intermediate"),
    ("snatch-grip-deadlift", "Snatch Grip Deadlift", "Deadlift with wide grip", "back", ["barbell"], "advanced"),
    ("deficit-deadlift", "Deficit Deadlift", "Deadlift standing on platform", "back", ["barbell"], "advanced"),
    ("cable-pullover", "Cable Pullover", "Lat isolation using cables", "back", ["cable-machine"], "beginner"),
    ("dumbbell-pullover", "Dumbbell Pullover", "Pullover using dumbbell", "back", ["dumbbells", "bench"], "intermediate"),
    ("reverse-snow-angel", "Reverse Snow Angel", "Floor exercise for upper back", "back", ["none"], "beginner"),
    ("wall-angel", "Wall Angel", "Wall slide variation for posture", "back", ["none"], "beginner"),
    ("band-pull-aparts", "Band Pull Aparts", "Resistance band exercise for upper back", "back", ["resistance-bands"], "beginner"),
    ("scapular-pull-ups", "Scapular Pull-ups", "Pull-up variation for scapular strength", "back", ["pull-up-bar"], "beginner"),
    ("seal-row", "Seal Row", "Row performed lying face down on bench", "back", ["dumbbells", "bench"], "intermediate"),
]

# Core/Ab Exercises (50 exercises) 
core_exercises = [
    ("crunches", "Crunches", "Basic abdominal exercise", "core", ["none"], "beginner"),
    ("bicycle-crunches", "Bicycle Crunches", "Crunch variation with cycling motion", "core", ["none"], "beginner"),
    ("reverse-crunches", "Reverse Crunches", "Crunches lifting legs", "core", ["none"], "beginner"),
    ("oblique-crunches", "Oblique Crunches", "Crunches targeting obliques", "core", ["none"], "beginner"),
    ("sit-ups", "Sit-ups", "Full sit-up movement", "core", ["none"], "beginner"),
    ("v-ups", "V-ups", "Advanced core exercise forming V shape", "core", ["none"], "intermediate"),
    ("russian-twists", "Russian Twists", "Rotational core exercise", "core", ["none", "medicine-ball"], "beginner"),
    ("leg-raises", "Leg Raises", "Lower ab exercise lifting legs", "core", ["none"], "beginner"),
    ("hanging-leg-raises", "Hanging Leg Raises", "Leg raises hanging from bar", "core", ["pull-up-bar"], "intermediate"),
    ("side-plank", "Side Plank", "Isometric side core exercise", "core", ["none"], "beginner"),
    ("mountain-climbers", "Mountain Climbers", "Dynamic core and cardio exercise", "core", ["none"], "beginner"),
    ("plank-jacks", "Plank Jacks", "Plank with jumping jacks motion", "core", ["none"], "intermediate"),
    ("plank-up-downs", "Plank Up Downs", "Transitioning between forearm and high plank", "core", ["none"], "intermediate"),
    ("plank-shoulder-taps", "Plank Shoulder Taps", "Plank with alternating shoulder touches", "core", ["none"], "beginner"),
    ("hollow-hold", "Hollow Hold", "Isometric hold in hollow body position", "core", ["none"], "intermediate"),
    ("dead-bug", "Dead Bug", "Core stability exercise on back", "core", ["none"], "beginner"),
    ("bird-dog", "Bird Dog", "Core stability on hands and knees", "core", ["none"], "beginner"),
    ("ab-wheel-rollout", "Ab Wheel Rollout", "Advanced core exercise with ab wheel", "core", ["ab-wheel"], "advanced"),
    ("cable-crunches", "Cable Crunches", "Crunches using cable machine", "core", ["cable-machine"], "beginner"),
    ("cable-woodchoppers", "Cable Woodchoppers", "Rotational cable exercise", "core", ["cable-machine"], "intermediate"),
    ("pallof-press", "Pallof Press", "Anti-rotation core exercise", "core", ["cable-machine"], "intermediate"),
    ("medicine-ball-slams", "Medicine Ball Slams", "Explosive core exercise", "core", ["medicine-ball"], "intermediate"),
    ("toes-to-bar", "Toes to Bar", "Advanced hanging ab exercise", "core", ["pull-up-bar"], "advanced"),
    ("knees-to-elbows", "Knees to Elbows", "Hanging knee raise variation", "core", ["pull-up-bar"], "intermediate"),
    ("windshield-wipers", "Windshield Wipers", "Advanced hanging oblique exercise", "core", ["pull-up-bar"], "advanced"),
    ("dragon-flag", "Dragon Flag", "Advanced core exercise", "core", ["bench"], "advanced"),
    ("l-sit", "L-Sit", "Isometric hold with legs extended", "core", ["none"], "advanced"),
    ("flutter-kicks", "Flutter Kicks", "Small kicking motion for lower abs", "core", ["none"], "beginner"),
    ("scissor-kicks", "Scissor Kicks", "Crossing leg motion for lower abs", "core", ["none"], "beginner"),
    ("toe-touches", "Toe Touches", "Reaching for toes from lying position", "core", ["none"], "beginner"),
    ("heel-touches", "Heel Touches", "Oblique exercise touching heels", "core", ["none"], "beginner"),
    ("starfish-crunches", "Starfish Crunches", "Wide-stance crunch variation", "core", ["none"], "beginner"),
    ("jack-knife-sit-ups", "Jack Knife Sit-ups", "Simultaneous leg and torso lift", "core", ["none"], "intermediate"),
    ("side-bends", "Side Bends", "Oblique exercise with lateral flexion", "core", ["dumbbells"], "beginner"),
    ("standing-oblique-crunches", "Standing Oblique Crunches", "Standing oblique exercise", "core", ["none"], "beginner"),
    ("plank-to-pike", "Plank to Pike", "Dynamic plank variation", "core", ["none"], "intermediate"),
    ("inchworm", "Inchworm", "Walking plank movement", "core", ["none"], "beginner"),
    ("bear-crawl", "Bear Crawl", "Crawling movement for core", "core", ["none"], "beginner"),
    ("crab-walk", "Crab Walk", "Reverse crawling movement", "core", ["none"], "beginner"),
    ("burpee", "Burpee", "Full body exercise with core focus", "core", ["none"], "intermediate"),
    ("stability-ball-crunches", "Stability Ball Crunches", "Crunches on stability ball", "core", ["stability-ball"], "beginner"),
    ("stability-ball-pike", "Stability Ball Pike", "Pike movement with feet on ball", "core", ["stability-ball"], "intermediate"),
    ("stability-ball-rollout", "Stability Ball Rollout", "Rollout on stability ball", "core", ["stability-ball"], "intermediate"),
    ("bosu-ball-plank", "BOSU Ball Plank", "Plank on unstable surface", "core", ["bosu-ball"], "intermediate"),
    ("hanging-windshield-wipers", "Hanging Windshield Wipers", "Advanced hanging rotation", "core", ["pull-up-bar"], "advanced"),
    ("plank-walks", "Plank Walks", "Walking side to side in plank", "core", ["none"], "intermediate"),
    ("copenhagen-plank", "Copenhagen Plank", "Side plank for adductors", "core", ["bench"], "advanced"),
    ("stir-the-pot", "Stir the Pot", "Plank with circular arm movement", "core", ["stability-ball"], "advanced"),
    ("roll-outs", "Roll Outs", "Core extension exercise", "core", ["ab-wheel"], "advanced"),
    ("glute-bridge-march", "Glute Bridge March", "Bridge with alternating leg lifts", "core", ["none"], "beginner"),
]

# Cardio Exercises (50 exercises)
cardio_exercises = [
    ("running", "Running", "Cardiovascular exercise", "cardio", ["none"], "beginner"),
    ("jogging", "Jogging", "Light running pace", "cardio", ["none"], "beginner"),
    ("sprinting", "Sprinting", "High intensity running", "cardio", ["none"], "advanced"),
    ("treadmill-running", "Treadmill Running", "Running on treadmill", "cardio", ["treadmill"], "beginner"),
    ("incline-walking", "Incline Walking", "Walking on incline", "cardio", ["treadmill"], "beginner"),
    ("cycling", "Cycling", "Bike riding", "cardio", ["bike"], "beginner"),
    ("stationary-bike", "Stationary Bike", "Indoor cycling", "cardio", ["stationary-bike"], "beginner"),
    ("spin-class", "Spin Class", "High intensity cycling", "cardio", ["stationary-bike"], "intermediate"),
    ("elliptical", "Elliptical", "Low impact cardio machine", "cardio", ["elliptical"], "beginner"),
    ("rowing-machine", "Rowing Machine", "Full body cardio", "cardio", ["rowing-machine"], "beginner"),
    ("stair-climber", "Stair Climber", "Climbing cardio machine", "cardio", ["stair-climber"], "intermediate"),
    ("jump-rope", "Jump Rope", "Cardio with rope", "cardio", ["jump-rope"], "beginner"),
    ("double-unders", "Double Unders", "Advanced jump rope technique", "cardio", ["jump-rope"], "advanced"),
    ("jumping-jacks", "Jumping Jacks", "Basic cardio exercise", "cardio", ["none"], "beginner"),
    ("high-knees", "High Knees", "Running in place with high knees", "cardio", ["none"], "beginner"),
    ("butt-kicks", "Butt Kicks", "Running with heels to glutes", "cardio", ["none"], "beginner"),
    ("mountain-climbers", "Mountain Climbers", "Dynamic plank movement", "cardio", ["none"], "beginner"),
    ("burpees", "Burpees", "Full body explosive movement", "cardio", ["none"], "intermediate"),
    ("burpee-box-jumps", "Burpee Box Jumps", "Burpees with box jump", "cardio", ["platform"], "advanced"),
    ("battle-ropes", "Battle Ropes", "Rope slamming exercise", "cardio", ["battle-ropes"], "intermediate"),
    ("assault-bike", "Assault Bike", "High intensity bike", "cardio", ["assault-bike"], "intermediate"),
    ("ski-erg", "Ski Erg", "Skiing simulation machine", "cardio", ["ski-erg"], "intermediate"),
    ("swimming", "Swimming", "Water-based cardio", "cardio", ["none"], "beginner"),
    ("swimming-laps", "Swimming Laps", "Continuous swimming", "cardio", ["none"], "intermediate"),
    ("water-jogging", "Water Jogging", "Running in water", "cardio", ["none"], "beginner"),
    ("kickboxing", "Kickboxing", "Martial arts cardio", "cardio", ["none"], "intermediate"),
    ("shadow-boxing", "Shadow Boxing", "Boxing without opponent", "cardio", ["none"], "beginner"),
    ("heavy-bag", "Heavy Bag", "Punching bag workout", "cardio", ["punching-bag"], "intermediate"),
    ("tabata", "Tabata", "High intensity interval training", "cardio", ["none"], "advanced"),
    ("hiit", "HIIT", "High intensity intervals", "cardio", ["none"], "intermediate"),
    ("circuit-training", "Circuit Training", "Multiple exercises in sequence", "cardio", ["none"], "intermediate"),
    ("ladder-drills", "Ladder Drills", "Agility ladder exercises", "cardio", ["agility-ladder"], "intermediate"),
    ("cone-drills", "Cone Drills", "Agility cone exercises", "cardio", ["cones"], "intermediate"),
    ("shuttle-runs", "Shuttle Runs", "Back and forth sprinting", "cardio", ["none"], "intermediate"),
    ("suicide-runs", "Suicide Runs", "Progressive distance sprints", "cardio", ["none"], "intermediate"),
    ("sled-push", "Sled Push", "Pushing weighted sled", "cardio", ["sled"], "intermediate"),
    ("sled-pull", "Sled Pull", "Pulling weighted sled", "cardio", ["sled"], "intermediate"),
    ("farmers-walk", "Farmers Walk", "Walking with heavy weights", "cardio", ["dumbbells"], "beginner"),
    ("tire-flips", "Tire Flips", "Flipping large tire", "cardio", ["tire"], "advanced"),
    ("sledgehammer-swings", "Sledgehammer Swings", "Swinging sledgehammer at tire", "cardio", ["sledgehammer", "tire"], "intermediate"),
    ("sandbag-carries", "Sandbag Carries", "Carrying sandbag", "cardio", ["sandbag"], "intermediate"),
    ("stair-running", "Stair Running", "Running up stairs", "cardio", ["none"], "intermediate"),
    ("hill-sprints", "Hill Sprints", "Sprinting up hills", "cardio", ["none"], "advanced"),
    ("backwards-running", "Backwards Running", "Running backwards", "cardio", ["none"], "intermediate"),
    ("side-shuffles", "Side Shuffles", "Lateral movement", "cardio", ["none"], "beginner"),
    ("carioca", "Carioca", "Crossover lateral movement", "cardio", ["none"], "beginner"),
    ("grapevine", "Grapevine", "Lateral crossing step pattern", "cardio", ["none"], "beginner"),
    ("dancing", "Dancing", "Dance-based cardio", "cardio", ["none"], "beginner"),
    ("zumba", "Zumba", "Dance fitness class", "cardio", ["none"], "beginner"),
    ("step-aerobics", "Step Aerobics", "Aerobics with step platform", "cardio", ["step-platform"], "beginner"),
]

def generate_exercise_js(id, title, desc, muscle_group, equipment, difficulty):
    """Generate JavaScript object for an exercise"""
    equipment_str = str(equipment).replace("'", "'")
    muscle_str = str([muscle_group] if isinstance(muscle_group, str) else muscle_group).replace("'", "'")
    
    # Estimate duration and calories based on difficulty
    duration_map = {"beginner": 6, "intermediate": 8, "advanced": 10}
    calories_map = {"beginner": 50, "intermediate": 70, "advanced": 90}
    
    duration = duration_map.get(difficulty, 8)
    calories = calories_map.get(difficulty, 70)
    
    return f"""  {{
    id: '{id}',
    title: '{title}',
    description: '{desc}',
    instructions: [
      'Perform exercise with proper form',
      'Focus on controlled movement',
      'Breathe consistently throughout',
      'Maintain proper posture',
      'Rest as needed between sets'
    ],
    category: 'strength',
    muscleGroups: {muscle_str},
    equipment: {equipment_str},
    difficulty: '{difficulty}',
    estimatedDuration: {duration},
    estimatedCaloriesBurned: {calories},
    imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    createdBy: 'system',
    isShared: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }}"""

# Generate all exercises
print("// Additional Back Exercises")
for ex in back_exercises[4:]:  # Skip first 4 as they exist
    print(generate_exercise_js(*ex) + ",")

print("\n// Additional Core Exercises")  
for ex in core_exercises[1:]:  # Skip plank as it exists
    print(generate_exercise_js(*ex) + ",")

print("\n// Additional Cardio Exercises")
for ex in cardio_exercises[2:]:  # Skip first 2 as they might exist
    print(generate_exercise_js(*ex) + ",")

print(f"\n// Total new exercises: {len(back_exercises[4:]) + len(core_exercises[1:]) + len(cardio_exercises[2:])}")


