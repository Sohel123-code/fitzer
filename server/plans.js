// Keep system instructions and allowed request fields under server control.
export function planRequest(input) {
  if (input.task === 'onboarding') {
    const normalizedGender = input.gender === 'female' ? 'female' : 'male'
    const prompt = `You are Fitzer AI's expert biomechanics and sports nutrition onboarding engine.
Create an array of exactly 7 progressive onboarding questions for a newly signed-up athlete named "Athlete" who identified as "${normalizedGender}".

Return ONLY a JSON object with a "questions" property containing an array of 7 objects with the exact schema below, and NO extra commentary or markdown:
[
  {
    "id": "string (unique snake_case ID)",
    "category": "string (short 1-2 words)",
    "question": "string (clear, empowering, gender-tailored question)",
    "subtitle": "string (brief benefit explanation)",
    "type": "single" | "multi"
  }
]

Requirements for the 7 questions:
1. Question 1: Biological Age Bracket & Metabolic baseline
2. Question 2: Primary Fitness Objective (specifically tailored to ${normalizedGender} physiology and goals)
3. Question 3: Current Bodyweight Exercise Capability & Experience level
4. Question 4: Weekly Workout Frequency & Available Time
5. Question 5: Body Focus Areas & Target Movements (multi-select, matching pushups, squats, lunges, planks, bicep curls)
6. Question 6: Sleep & Daily Recovery Quality
7. Question 7: Nutritional Preference & Dietary Style (tailored for realistic high-protein / balanced eating)

Do not generate answer options. The application supplies the choices.
Use these question IDs in order: gender_age, primary_goal, exercise_capability, workout_frequency, focus_exercises, sleep_recovery, nutrition_approach.`
    return {
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: 'Create my seven onboarding questions.' },
      ],
      max_completion_tokens: 1800,
      response_format: { type: 'json_object' },
    }
  }
  const { bmiData, dietType, budgetRange, budgetCap, baseCalories, proteinNeeds, water } = input
  if (
    !['low', 'medium', 'high'].includes(budgetRange) ||
    !['vegan', 'non-vegan'].includes(dietType)
  )
    return null
  if (
    !bmiData ||
    !['male', 'female', 'other', ''].includes(bmiData.gender) ||
    typeof bmiData.fitnessGoal !== 'string' ||
    !/^[a-z_]{1,48}$/i.test(bmiData.fitnessGoal)
  )
    return null
  if (
    ![
      bmiData.age,
      bmiData.bodyFatPercentage,
      bmiData.sleepHours,
      budgetCap,
      baseCalories,
      proteinNeeds,
      water,
    ].every(
      (value) =>
        typeof value === 'number' ||
        (typeof value === 'string' && /^[\d. ]{1,12}(?:L|liters)?$/i.test(value)),
    )
  )
    return null
  const prompt = `You are an expert sports nutritionist specializing in affordable, Indian-market fitness meal plans.
Generate a structured, personalized budget diet plan for a user with the following profile:
Use common groceries. Pair each Indian food name with a short English equivalent in parentheses,
including in the shopping list, e.g. rajma (kidney beans). Use grams or ml for portions.
Keep English labels free of commas. Respect the diet preference in all suggested alternatives.
- Age: ${bmiData.age}
- Gender: ${bmiData.gender}
- Goal: ${bmiData.fitnessGoal.replace('_', ' ')}
- Body Fat: ${bmiData.bodyFatPercentage}%
- Sleep: ${bmiData.sleepHours} hours
- Diet Preference: ${dietType.toUpperCase()}
- Budget Tier: ${budgetRange.toUpperCase()} (Target Max: ₹${budgetCap}/day)
- Target Daily Calories: ~${baseCalories} kcal
- Target Daily Protein: ~${proteinNeeds}g

Format the output EXACTLY using these clean sections without markdown asterisks, bullet points or hashes:

PERSONAL PROFILE
Age: ${bmiData.age} years | Gender: ${bmiData.gender}
Body Fat: ${bmiData.bodyFatPercentage}% | Sleep: ${bmiData.sleepHours} hours
Fitness Goal: ${bmiData.fitnessGoal.replace('_', ' ').toUpperCase()}
Diet Type: ${dietType.toUpperCase()}
Daily Calories: ${baseCalories} kcal | Protein: ${proteinNeeds}g

MEAL PLAN
Breakfast: [Specific delicious meal with portion and protein]
Morning Snack: [Healthy budget snack]
Lunch: [Balanced meal with carbs, protein, and vegetables]
Afternoon Snack: [Energy / protein booster]
Dinner: [Nutritious, easy to digest dinner]
Hydration: ${water} glasses of water per day

COST SUMMARY
Daily Total: ₹[Realistic estimated total cost under ₹${budgetCap}]
Budget Tip: [One high-impact budget shopping or prep tip]

SHOPPING LIST
[Comma-separated essential items for the week]`
  return {
    messages: [
      { role: 'system', content: prompt },
      { role: 'user', content: 'Generate my personalized budget diet plan.' },
    ],
    max_completion_tokens: 2200,
  }
}
