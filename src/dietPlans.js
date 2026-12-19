// Rounded kcal and protein (g) per 100 g edible portion, or per 100 ml for milk.
// Cooked and dry weights are explicit so the displayed portions drive the estimates.
const foods = {
  rice: ['cooked rice', 130, 2.7],
  poha: ['dry poha', 350, 7],
  oats: ['dry oats', 380, 13],
  besan: ['besan', 387, 22],
  dal: ['cooked lentils', 116, 9],
  chana: ['cooked chickpeas', 164, 9],
  roasted: ['roasted chana', 370, 20],
  rajma: ['fully cooked rajma', 127, 8.7],
  soy: ['dry soya chunks', 345, 52],
  paneer: ['paneer', 265, 18],
  chicken: ['cooked skinless chicken breast', 165, 31],
  curd: ['curd', 61, 3.5],
  milk: ['toned milk', 60, 3.2, 'ml'],
  peanuts: ['unsalted peanuts', 570, 25],
  veg: ['seasonal vegetables', 35, 2],
  salad: ['cucumber and tomato', 18, 0.8],
  potato: ['boiled potato', 87, 1.9],
  banana: ['banana', 89, 1.1],
  guava: ['guava', 68, 2.6],
  papaya: ['papaya', 43, 0.5],
  orange: ['orange', 47, 0.9],
  // Values per household unit.
  roti: ['small roti', 102, 3.6, 'piece'],
  egg: ['hard-boiled egg', 78, 6.3, 'piece'],
  oil: ['cooking oil', 40, 0, 'tsp'],
}

const translations = {
  'besan chilla': 'chickpea flour pancake',
  'besan chillas': 'chickpea flour pancakes',
  'paneer bhurji': 'scrambled Indian fresh cheese',
  'chana chaat': 'spiced chickpea salad',
  'soya chunks': 'textured soy protein',
  'soya masala': 'spiced soy chunks',
  atta: 'whole-wheat flour',
  besan: 'chickpea flour',
  chaat: 'tangy spiced snack',
  chana: 'chickpeas',
  chole: 'chickpea curry',
  chutney: 'relish',
  curd: 'plain yogurt',
  dal: 'lentils',
  dahi: 'plain yogurt',
  ghee: 'clarified butter',
  paneer: 'Indian fresh cheese',
  poha: 'flattened rice',
  rajma: 'kidney beans',
  roti: 'whole-wheat flatbread',
  rotis: 'whole-wheat flatbreads',
  sabzi: 'cooked vegetables',
}

const foodTerms = new RegExp(`\\b(${Object.keys(translations).join('|')})\\b`, 'gi')

export function foodNames(text, seen = new Set()) {
  return text.replace(foodTerms, (term, key, offset) => {
    const name = key.toLowerCase()
    if (seen.has(name)) return term
    seen.add(name)
    if (/^\s*\([a-z]/i.test(text.slice(offset + term.length))) return term
    return `${term} (${translations[name]})`
  })
}

export function kitchenMeasures(text) {
  const amounts =
    /\b(\d+(?:\.\d+)?(?:\s+\d+\/\d+|\/\d+)?)\s*(g|ml|tsp|tbsp|cups?)\b(?!\s*(?:\(|protein|fat|carbs|fibre|fiber))/gi
  return text.replace(amounts, (portion, quantity, unit) => {
    const [whole, fraction] = quantity.split(/\s+/)
    const [top, bottom = 1] = (fraction || whole).split('/').map(Number)
    if (!bottom) return portion
    const n = (fraction ? Number(whole) : 0) + top / bottom
    const measure = unit.toLowerCase()
    if (measure === 'g') return `${portion} (${(n / 28.35).toFixed(1)} oz)`
    if (measure === 'ml') return `${portion} (${(n / 29.574).toFixed(1)} US fl oz)`
    const ml = measure === 'tsp' ? 5 : measure === 'tbsp' ? 15 : 240
    return `${portion} (${Number((n * ml).toFixed(1))} ml)`
  })
}

function meal(title, portions, prep) {
  let kcal = 0
  let protein = 0
  const ingredients = Object.entries(portions).map(([key, amount]) => {
    const [name, energy, grams, unit = 'g'] = foods[key]
    const factor = unit === 'piece' || unit === 'tsp' ? amount : amount / 100
    kcal += energy * factor
    protein += grams * factor
    if (unit === 'piece') return `${amount} ${name}${amount > 1 ? 's' : ''}`
    return `${amount} ${unit} ${name}`
  })
  const seen = new Set()
  return {
    title: foodNames(title, seen),
    ingredients: ingredients.map((part) => foodNames(kitchenMeasures(part), seen)),
    prep: foodNames(prep, seen),
    kcal: Math.round(kcal),
    protein: Math.round(protein),
  }
}

export const schedules = [
  ['7:00 am', 'On waking'],
  ['8:00 am', 'Breakfast'],
  ['11:00 am', 'Mid-morning'],
  ['1:00 pm', 'Lunch'],
  ['4:30 pm', 'Evening snack'],
  ['7:30 pm', 'Dinner'],
  ['9:30 pm', 'Bedtime'],
]

export const plans = [
  {
    id: 'balanced',
    name: 'Balanced diet',
    summary: 'Vegetable poha, dal and rice, with a colourful dinner plate.',
    advice:
      'Pair grains with pulses and vegetables. Rotate the produce with the seasons and adjust portions to your appetite and activity.',
    source: [
      'ICMR–NIN food groups',
      'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf#page=22',
    ],
  },
  {
    id: 'weight-loss',
    name: 'Weight loss',
    summary: 'Filling meals with besan chillas, whole fruit and extra vegetables.',
    advice:
      'If weight loss is appropriate for you, aim for gradual change. Start with vegetables and protein at meals, keep the grains and measure the oil. Your energy needs determine whether this day creates a deficit.',
    source: [
      'CDC on gradual weight loss',
      'https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html',
    ],
  },
  {
    id: 'weight-gain',
    name: 'Weight gain',
    summary: 'Extra energy from banana oats, peanuts and a potato chaat.',
    advice:
      'Add a snack or a little more food at meals as your appetite allows. Seek medical advice if you have lost weight without trying.',
    source: [
      'NHS on healthy weight gain',
      'https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/healthy-ways-to-gain-weight/',
    ],
  },
  {
    id: 'muscle',
    name: 'Muscle building',
    summary: 'Protein across the day, with a snack you can move around training.',
    advice:
      'Pair regular strength training with enough food and rest. Spread protein across meals and move the banana snack to suit your workout.',
    source: [
      'NIH on training and protein',
      'https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/',
    ],
  },
]

const water = {
  title: 'Plain water',
  ingredients: ['1 glass of water (about 240 ml / 8 US fl oz)'],
  prep: 'Start with a glass if thirsty. Keep water nearby and drink regularly through the day.',
  kcal: 0,
  protein: 0,
}

function dinner(type, light, extra) {
  const base = { roti: light ? 1 : 2, veg: 200, oil: 1 }
  if (type === 'vegan') {
    return meal(
      'Soya masala with roti',
      { ...base, soy: extra ? 65 : 45 },
      'Boil the soya chunks as directed, drain and squeeze. Cook with vegetables, cumin and turmeric. Serve with roti.',
    )
  }
  if (type === 'mixed') {
    return meal(
      'Chicken and vegetable stir-fry',
      { ...base, chicken: extra ? 130 : 100 },
      'Sauté the vegetables with garlic and pepper. Toss with fully cooked chicken until hot throughout. Serve with roti.',
    )
  }
  return meal(
    'Paneer bhurji with roti',
    { ...base, paneer: extra ? 120 : light ? 65 : 85 },
    'Sauté chopped vegetables with cumin and turmeric. Crumble in the paneer, warm through and serve with roti.',
  )
}

export function dailyMenu(id, type) {
  const vegan = type === 'vegan'
  const gain = id === 'weight-gain'
  const muscle = id === 'muscle'
  const light = id === 'weight-loss'
  const morning = meal(
    'Guava and peanuts',
    { guava: 150, peanuts: 15 },
    'Slice the washed guava and pair it with dry-roasted peanuts.',
  )
  const proteinSide = vegan ? { chana: 100 } : type === 'mixed' ? { egg: 2 } : { curd: 200 }
  const meals = {
    balanced: [
      meal(
        'Vegetable poha',
        { poha: 65, veg: 100, peanuts: 15, oil: 1 },
        'Rinse the poha and drain. Sauté the vegetables with mustard seeds, fold in the poha and finish with peanuts and lemon.',
      ),
      morning,
      meal(
        'Dal, rice and sabzi',
        { dal: 180, rice: 180, veg: 150, oil: 1 },
        'Temper the lentils with cumin and garlic. Steam the vegetables and serve alongside the rice.',
      ),
      meal(
        'Chana chaat',
        { chana: 100, salad: 100 },
        'Combine drained chickpeas with diced cucumber and tomato. Add lemon and coriander.',
      ),
    ],
    'weight-loss': [
      meal(
        'Two besan chillas',
        { besan: 75, veg: 100, oil: 1 },
        'Whisk the besan with water, cumin and grated vegetables. Divide into two pancakes and cook both sides on a lightly oiled pan.',
      ),
      meal(
        'Orange and roasted chana',
        { orange: 180, roasted: 25 },
        'Peel the orange and eat the whole segments with unsalted chana.',
      ),
      meal(
        'Rajma rice with salad',
        { rajma: 180, rice: 140, salad: 180, oil: 1 },
        'Simmer fully cooked beans with ginger, cumin and water. Spoon over rice and serve with the fresh salad.',
      ),
      meal(
        'Peanut and guava bowl',
        { guava: 150, peanuts: 20 },
        'Dice the guava, crush the peanuts and sprinkle over the fruit.',
      ),
    ],
    'weight-gain': [
      meal(
        'Banana and peanut oats',
        { oats: 80, banana: 120, peanuts: 30, ...(vegan ? {} : { milk: 200 }) },
        `Simmer oats in ${vegan ? 'water' : 'milk and a little water'} until creamy. Add sliced banana and crushed peanuts.`,
      ),
      meal(
        'Papaya and chana',
        { papaya: 200, roasted: 40 },
        'Serve the papaya in cubes with a small bowl of roasted chana.',
      ),
      meal(
        'Chole and rice',
        { chana: 180, rice: 200, veg: 150, oil: 2 },
        'Cook the vegetables with ginger and cumin. Stir in the chickpeas, mash a spoonful to thicken the gravy and serve with rice.',
      ),
      meal(
        'Potato and peanut chaat',
        { potato: 180, peanuts: 20, salad: 100 },
        'Cube the potato, mix with cucumber and tomato, then add peanuts, lemon and roasted cumin.',
      ),
    ],
    muscle: [
      meal(
        'Besan chillas with a protein side',
        { besan: 80, veg: 100, oil: 1, ...proteinSide },
        `Mix the besan, chopped vegetables and water into a batter. Pan-cook two chillas on both sides and serve with ${vegan ? 'chickpeas' : type === 'mixed' ? 'the boiled eggs' : 'curd'}.`,
      ),
      morning,
      meal(
        'Lentil and vegetable rice bowl',
        { rice: 200, dal: 220, veg: 150, oil: 1 },
        'Cook the vegetables with garlic and cumin. Mix with the lentils and spoon over rice.',
      ),
      meal(
        'Banana and roasted chana',
        { banana: 120, roasted: 40 },
        'Pack the chana separately so it stays crunchy. Eat with the banana when convenient around training.',
      ),
    ],
  }
  const bedtime = vegan
    ? meal(
        'Roasted chana',
        { roasted: 25 },
        'If hungry, have a small handful of plain roasted chana.',
      )
    : meal('Warm milk', { milk: 150 }, 'If hungry, warm the milk and serve without added sugar.')
  return [water, ...meals[id], dinner(type, light, muscle || gain), bedtime]
}
