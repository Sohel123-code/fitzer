import React from 'react'
import { motion as Motion } from 'framer-motion'
import { useBMI } from './useBMI'
import { requestAI } from './lib/requestAI'
import {
  User,
  Target,
  IndianRupee,
  Salad,
  Zap,
  ShoppingBasket,
  Clock,
  ArrowLeft,
  ArrowRight,
  Dumbbell,
  TrendingUp,
} from 'lucide-react'
import { dailyMenu, foodNames, kitchenMeasures, plans, schedules } from './dietPlans'
import MealReminders from './MealReminders'
import { CinematicLayout, AiFab, Kicker } from './CinematicLayout'
import './diet.css'

const suggestedTimes = {
  __proto__: null,
  breakfast: '8:00 am',
  'morning snack': '11:00 am',
  lunch: '1:00 pm',
  'afternoon snack': '4:00 pm',
  dinner: '7:00 pm',
}

// Both the generated plan and the offline plan use the same four headings.
function groupPlan(lines) {
  const profile = []
  const totals = []
  const meals = []
  const shopping = []
  const notes = []
  let section = ''
  for (const raw of lines) {
    const line = raw.replace(/^[#*•\s-]+|\*+/g, '').trim()
    if (!line) continue
    if (/^(personal profile|meal plan|cost summary|shopping list):?$/i.test(line)) {
      section = line.replace(/:$/, '').toLowerCase()
    } else if (section === 'shopping list') {
      shopping.push(
        ...line
          .split(/,\s*/)
          .filter(Boolean)
          .map((item) => foodNames(item)),
      )
    } else if (section === 'meal plan') {
      const [name, ...description] = line.split(':')
      meals.push({ name, description: foodNames(kitchenMeasures(description.join(':').trim())) })
    } else if (section === 'personal profile' || section === 'cost summary') {
      for (const field of line.split(/\s*\|\s*/)) {
        const [label, ...rest] = field.split(':')
        const value = rest.join(':').trim()
        if (!value) notes.push(field)
        else if (/^(daily calories|protein|daily total)$/i.test(label)) totals.push([label, value])
        else if (section === 'cost summary') notes.push(field)
        else if (/^(age|body fat)$/i.test(label) && /^0(?:%| years)?$/i.test(value))
          profile.push([label, 'Not provided'])
        else if (/^(gender|fitness goal|diet type)$/i.test(label))
          profile.push([label, value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()])
        else profile.push([label, value])
      }
    } else {
      notes.push(line)
    }
  }
  return { profile, totals, meals, shopping, notes }
}

function DietSummary({ lines }) {
  const { profile, totals, meals, shopping, notes } = groupPlan(lines)
  return (
    <div className="diet-summary">
      {totals.length > 0 && (
        <dl className="diet-totals">
          {totals.map(([label, value], index) => (
            <div key={index}>
              <dt>{label}</dt>
              <dd>
                {value}
                {/^daily calories$/i.test(label) && /^\d+$/.test(value) && ' kcal'}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="diet-breakdown">
        {meals.length > 0 && (
          <section>
            <h4>
              <Clock size={18} /> Meal plan
            </h4>
            <p className="meal-caption">Suggested times</p>
            <ol>
              {meals.map(({ name, description }, index) => (
                <Motion.li
                  key={index}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(index, 5) * 0.04 }}
                >
                  <div>
                    <strong>{name}</strong>
                    <span>{suggestedTimes[name.toLowerCase()]}</span>
                  </div>
                  {description && <p>{description}</p>}
                </Motion.li>
              ))}
            </ol>
          </section>
        )}
        <aside>
          {profile.length > 0 && (
            <section>
              <h4>
                <User size={18} /> Personal profile
              </h4>
              <dl>
                {profile.map(([label, value], index) => (
                  <div key={index}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {shopping.length > 0 && (
            <section>
              <h4>
                <ShoppingBasket size={18} /> Shopping list
              </h4>
              <ul>
                {shopping.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {notes.map((note, index) => (
            <p key={index}>{note}</p>
          ))}
        </aside>
      </div>
    </div>
  )
}

const planIcons = {
  balanced: Salad,
  'weight-loss': Target,
  'weight-gain': TrendingUp,
  muscle: Dumbbell,
}

function PlanShelf() {
  return (
    <section className="plan-shelf" aria-label="Daily meal plans">
      {plans.map((plan) => (
        <a className="plan-tile" key={plan.id} href={`/diet.html?plan=${plan.id}`}>
          <div>
            {React.createElement(planIcons[plan.id], { size: 24, 'aria-hidden': true })}
            {plan.id === 'weight-loss' && <span className="plan-tag">Featured</span>}
          </div>
          <h2>{plan.name}</h2>
          <p>{foodNames(plan.summary)}</p>
          <span>
            View day plan <ArrowRight size={16} aria-hidden="true" />
          </span>
        </a>
      ))}
    </section>
  )
}

function DayPlan({ plan }) {
  const [type, setType] = React.useState('vegetarian')
  const menu = dailyMenu(plan.id, type)
  const meals = menu.slice(0, -1)
  const total = (field) => meals.reduce((sum, item) => sum + item[field], 0)

  React.useEffect(() => {
    document.title = `${plan.name} | Fitzer diet plans`
  }, [plan])

  return (
    <article className="day-menu">
      <a className="plan-back" href="/diet.html">
        <ArrowLeft size={16} aria-hidden="true" /> All diet plans
      </a>
      <header className="member-intro">
        <Kicker num="02" label="One-day menu" />
        <h1 className="cn-h1">{plan.name}</h1>
        <p>{plan.advice}</p>
        <div className="member-art" aria-hidden="true">
          {React.createElement(planIcons[plan.id], { strokeWidth: 1.35 })}
        </div>
      </header>
      <div className="day-controls">
        <div className="day-options" role="group" aria-label="Food preference">
          {[
            ['vegetarian', 'Vegetarian'],
            ['vegan', 'Vegan'],
            ['mixed', 'Non-veg'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => setType(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="day-energy" aria-live="polite" aria-atomic="true">
          <strong>{total('kcal')} kcal</strong>
          <strong>{total('protein')} g protein</strong>
          <small>Estimated day total, excluding bedtime</small>
        </div>
      </div>
      <p className="day-context">
        Sample portions for adults. Adjust times and amounts to your needs. Each small roti
        (whole-wheat flatbread) uses about 30 g (1.1 oz) of atta (whole-wheat flour), without ghee
        (clarified butter). US measurements are approximate.
      </p>
      {type === 'vegan' && (
        <p className="day-context">
          For a regular vegan diet, include a reliable source of vitamin B12 and plan for calcium.
          See the{' '}
          <a href="https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/">
            NHS vegan guide
          </a>
          .
        </p>
      )}
      <MealReminders />
      <ol className="day-timeline">
        {menu.map((item, index) => (
          <li key={schedules[index][1]}>
            <div className="day-time">
              <strong>{schedules[index][0]}</strong>
              <span>{schedules[index][1]}</span>
            </div>
            <section className="day-meal">
              <header>
                <h2>{item.title}</h2>
                {index === meals.length && <span className="plan-tag">Optional</span>}
                <span>
                  {item.kcal} kcal · {item.protein} g protein
                </span>
              </header>
              <p className="day-portions">{item.ingredients.join('  ·  ')}</p>
              <p>{item.prep}</p>
            </section>
          </li>
        ))}
      </ol>
      <aside className="day-notes">
        <h2>Making this plan work for you</h2>
        <p>
          Choose seasonal fruit and vegetables. Buy pulses (dried beans, peas and lentils) and cook
          them thoroughly. Use iodised salt sparingly. Check ingredients for allergens.
        </p>
        <p>
          These estimates vary with brands, produce, portions and cooking oil. This menu is a
          starting point for one day. If you’re under 18, pregnant, breastfeeding, managing a
          medical condition or have a history of disordered eating, seek individual advice from a
          qualified dietitian before changing your diet.
        </p>
        <p>
          If roti is hard to find, try a whole-wheat tortilla. Use canned kidney beans for rajma or
          canned chickpeas for chana. Drain and rinse them first. For poha, try rolled oats cooked
          according to the packet. Swaps may change the nutrition estimates.
        </p>
        <nav aria-label="Nutrition references">
          <a href={plan.source[1]}>{plan.source[0]}</a>
          <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet">
            WHO healthy eating
          </a>
          <a href="https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/nutrient-value-some-common-foods-2008.html">
            Food composition reference
          </a>
        </nav>
      </aside>
      <a className="plan-back" href="/diet.html">
        <ArrowLeft size={16} aria-hidden="true" /> All diet plans
      </a>
    </article>
  )
}

export default function Diet() {
  const id = new URLSearchParams(window.location.search).get('plan')
  const selected = plans.find((plan) => plan.id === id)
  if (selected) {
    return (
      <CinematicLayout fab={<AiFab />}>
        <div className="cn-content-wide">
          <DayPlan plan={selected} />
        </div>
      </CinematicLayout>
    )
  }

  return (
    <CinematicLayout fab={<AiFab />}>
      <div className="cn-content-wide">
        <header className="member-intro">
          <Kicker num="02" label="Diet Plans" />
          <h1 className="cn-h1">
            Choose your <span>diet plan</span>
          </h1>
          <p>
            Pick a goal for a full day of meals, or{' '}
            <a className="plan-skip" href="#personal-plan">
              build a plan around your budget
            </a>
            .
          </p>
          <div className="member-art" aria-hidden="true">
            <Salad strokeWidth={1.35} />
          </div>
        </header>
        <PlanShelf />
        <MealReminders />
        <h2 className="personal-title" id="personal-plan">
          Personalized budget plan
        </h2>
        <div className="plan-layout">
          <UserSpecsForm />
          <BudgetDietModule />
        </div>
      </div>
    </CinematicLayout>
  )
}

/* ── User Specs Form ── */
function UserSpecsForm() {
  const { bmiData, updateBMI } = useBMI()

  const handleInputChange = (field, value) => {
    updateBMI({ [field]: value })
  }

  return (
    <div className="cn-card plan-profile">
      <h2
        className="cn-h2"
        style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        <User size={18} style={{ color: 'var(--accent)' }} />
        Your Profile
      </h2>

      <div className="cn-grid-4" style={{ marginBottom: '1rem' }}>
        <div>
          <label className="cn-label">Age</label>
          <input
            type="number"
            className="cn-input"
            inputMode="numeric"
            value={bmiData.age || ''}
            onChange={(e) => handleInputChange('age', Number(e.target.value))}
            min="16"
            max="100"
          />
        </div>
        <div>
          <label className="cn-label">Gender</label>
          <select
            className="cn-input"
            value={bmiData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="cn-label">Body Fat %</label>
          <input
            type="number"
            className="cn-input"
            inputMode="decimal"
            value={bmiData.bodyFatPercentage || ''}
            onChange={(e) => handleInputChange('bodyFatPercentage', Number(e.target.value))}
            min="5"
            max="50"
            step="0.1"
          />
        </div>
        <div>
          <label className="cn-label">Sleep Hours</label>
          <input
            type="number"
            className="cn-input"
            inputMode="decimal"
            value={bmiData.sleepHours || ''}
            onChange={(e) => handleInputChange('sleepHours', Number(e.target.value))}
            min="4"
            max="12"
            step="0.5"
          />
        </div>
      </div>

      <div className="cn-grid-2">
        <div>
          <label className="cn-label">Activity Level</label>
          <select
            className="cn-input"
            value={bmiData.activityLevel}
            onChange={(e) => handleInputChange('activityLevel', e.target.value)}
          >
            <option value="sedentary">Sedentary</option>
            <option value="light">Light Activity</option>
            <option value="moderate">Moderate Activity</option>
            <option value="active">Active</option>
            <option value="very_active">Very Active</option>
          </select>
        </div>
        <div>
          <label className="cn-label">Fitness Goal</label>
          <select
            className="cn-input"
            value={bmiData.fitnessGoal}
            onChange={(e) => handleInputChange('fitnessGoal', e.target.value)}
          >
            <option value="lose_weight">Lose Weight</option>
            <option value="maintain">Maintain Weight</option>
            <option value="gain_weight">Gain Weight</option>
            <option value="build_muscle">Build Muscle</option>
          </select>
        </div>
      </div>
    </div>
  )
}

/* ── Budget Diet Module (100% original logic, cinematic skin) ── */
function BudgetDietModule() {
  const { bmiData } = useBMI()
  const [budgetRange, setBudgetRange] = React.useState('low')
  const [dietType, setDietType] = React.useState('vegan')
  const [dietPlan, setDietPlan] = React.useState([])
  const [isLoading, setIsLoading] = React.useState(false)

  const budgetRanges = {
    low: { label: 'Low Budget', max: 300 },
    medium: { label: 'Medium Budget', max: 600 },
    high: { label: 'High Budget', max: 1000 },
  }

  // ── All original calculation logic ──
  const calculateCalorieNeeds = (userData) => {
    const { age, gender, activityLevel } = userData
    let bmr =
      gender === 'male' ? 10 * 70 + 6.25 * 170 - 5 * age + 5 : 10 * 70 + 6.25 * 170 - 5 * age - 161
    const multipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    }
    const maintenance = bmr * multipliers[activityLevel]
    if (userData.fitnessGoal === 'lose_weight') return Math.round(maintenance - 500)
    if (userData.fitnessGoal === 'gain_weight') return Math.round(maintenance + 300)
    if (userData.fitnessGoal === 'build_muscle') return Math.round(maintenance + 200)
    return Math.round(maintenance)
  }

  const calculateProteinNeeds = (userData) => {
    const { fitnessGoal, bodyFatPercentage } = userData
    let proteinPerKg = 1.6
    if (fitnessGoal === 'build_muscle') proteinPerKg = 2.2
    else if (fitnessGoal === 'lose_weight') proteinPerKg = 2.0
    else if (bodyFatPercentage > 25) proteinPerKg = 1.8
    return Math.round(70 * proteinPerKg)
  }

  const calculateWaterNeeds = (userData) => {
    const { activityLevel, sleepHours } = userData
    let baseWater = 8
    if (activityLevel === 'very_active') baseWater += 2
    else if (activityLevel === 'active') baseWater += 1
    if (sleepHours < 7) baseWater += 1
    return baseWater
  }

  const generateBudgetMealPlans = (budget, calories, protein, goal, dietType) => {
    const veganMeals = {
      low: {
        breakfast: '1 bowl of vegetable poha with 2 tbsp peanuts',
        snack1: '1 banana and 30 g roasted chana',
        lunch: '1 cup rice, 1 cup dal and 1 cup seasonal sabzi',
        snack2: '1 guava and a handful of peanuts',
        dinner: '2 rotis, 1 cup soya chunk curry and cucumber salad',
        total: '₹180',
      },
      medium: {
        breakfast: '2 besan chillas with tomato chutney',
        snack1: '1 cup papaya and 30 g roasted chana',
        lunch: '1 cup rajma, 1 cup rice and cucumber salad',
        snack2: '1 banana and 2 tbsp peanuts',
        dinner: '2 rotis, 1 cup dal and 1 cup spinach sabzi',
        total: '₹320',
      },
      high: {
        breakfast: '1 bowl of oats cooked in water with a banana and 2 tbsp peanuts',
        snack1: '1 orange and 30 g roasted chana',
        lunch: '2 rotis, 1 cup chole and 1 cup carrot and bean sabzi',
        snack2: '1 bowl of potato and cucumber chaat with lemon',
        dinner: '1 cup rice, 1 cup soya chunk masala and steamed vegetables',
        total: '₹550',
      },
    }
    const nonVeganMeals = {
      low: {
        breakfast: '1 bowl of vegetable poha and 1 boiled egg',
        snack1: '1 banana and 30 g roasted chana',
        lunch: '1 cup rice, 1 cup dal and a cucumber salad',
        snack2: '1 cup plain curd and 1 guava',
        dinner: '2 rotis, 100 g cooked chicken and 1 cup seasonal sabzi',
        total: '₹200',
      },
      medium: {
        breakfast: '2 boiled eggs, 2 small rotis and spinach sabzi',
        snack1: '1 cup papaya and 2 tbsp peanuts',
        lunch: '1 cup rice, 1 cup rajma and cucumber salad',
        snack2: '1 glass of milk and 1 banana',
        dinner: '100 g cooked chicken, 2 rotis and 1 cup mixed vegetables',
        total: '₹380',
      },
      high: {
        breakfast: '1 bowl of oats with milk, banana and 2 tbsp peanuts',
        snack1: '1 orange and 2 boiled eggs',
        lunch: '120 g cooked chicken, 1 cup rice and carrot and bean sabzi',
        snack2: '1 cup plain curd with chopped guava',
        dinner: '2 rotis, 1 cup dal and 1 cup paneer bhurji',
        total: '₹650',
      },
    }
    return dietType === 'vegan' ? veganMeals[budget] : nonVeganMeals[budget]
  }

  const generateShoppingList = (mealPlan, dietType) => {
    const veganItems = [
      'Rice, atta, oats, poha, besan',
      'Dal, chickpeas, rajma, soya chunks',
      'Bananas, guava, papaya, oranges',
      'Seasonal vegetables, cucumber, tomato, potatoes',
      'Roasted chana, peanuts, cooking oil, lemon',
    ]
    const nonVeganItems = [
      'Oats, poha, rice, atta',
      'Chicken, eggs, curd, milk, paneer',
      'Bananas, guava, papaya, oranges',
      'Seasonal vegetables, cucumber, tomato',
      'Dal, rajma, peanuts, roasted chana, cooking oil',
    ]
    return (dietType === 'vegan' ? veganItems : nonVeganItems).join(', ')
  }

  const getBudgetTip = (budget) => {
    const tips = {
      low: 'Shop at local markets, buy seasonal vegetables, and use lentils as primary protein source.',
      medium: 'Buy staples in bulk and pick vegetables that are in season.',
      high: 'Keep extra funds for a wider variety of fresh produce and protein foods.',
    }
    return tips[budget]
  }

  const generateBudgetDiet = async () => {
    setIsLoading(true)
    const baseCalories = calculateCalorieNeeds(bmiData)
    const proteinNeeds = calculateProteinNeeds(bmiData)
    const budgetCap = budgetRanges[budgetRange]?.max || 500
    try {
      const { text } = await requestAI('diet', {
        bmiData: {
          age: bmiData.age,
          gender: bmiData.gender,
          fitnessGoal: bmiData.fitnessGoal,
          bodyFatPercentage: bmiData.bodyFatPercentage,
          sleepHours: bmiData.sleepHours,
        },
        dietType,
        budgetRange,
        budgetCap,
        baseCalories,
        proteinNeeds,
        water: calculateWaterNeeds(bmiData),
      })
      const lines = text.split('\n').map((line) => line.replace(/^[#*•-]\s*/, '').trim())
      if (lines.some((line) => /^meal plan:?$/i.test(line))) {
        setDietPlan(lines)
        setIsLoading(false)
        return
      }
    } catch {
      console.warn('Using the offline meal plan generator.')
    }

    // Fallback if API unavailable
    try {
      const mealPlans = generateBudgetMealPlans(
        budgetRange,
        baseCalories,
        proteinNeeds,
        bmiData.fitnessGoal,
        dietType,
      )
      setDietPlan([
        `PERSONAL PROFILE`,
        `Age: ${bmiData.age} years | Gender: ${bmiData.gender}`,
        `Body Fat: ${bmiData.bodyFatPercentage}% | Sleep: ${bmiData.sleepHours} hours`,
        `Fitness Goal: ${bmiData.fitnessGoal.replace('_', ' ').toUpperCase()}`,
        `Diet Type: ${dietType.toUpperCase()}`,
        `Daily Calories: ${baseCalories} | Protein: ${proteinNeeds}g`,
        ``,
        `MEAL PLAN`,
        `Breakfast: ${mealPlans.breakfast}`,
        `Morning Snack: ${mealPlans.snack1}`,
        `Lunch: ${mealPlans.lunch}`,
        `Afternoon Snack: ${mealPlans.snack2}`,
        `Dinner: ${mealPlans.dinner}`,
        `Hydration: ${calculateWaterNeeds(bmiData)} glasses per day`,
        ``,
        `COST SUMMARY`,
        `Daily Total: ${mealPlans.total}`,
        `Budget Tip: ${getBudgetTip(budgetRange)}`,
        ``,
        `SHOPPING LIST`,
        `${generateShoppingList(mealPlans, dietType)}`,
      ])
    } catch (error) {
      console.error('Error generating diet plan:', error)
    } finally {
      setIsLoading(false)
    }
  }

  React.useEffect(() => {
    if (dietPlan.length > 0) {
      localStorage.setItem(
        'fitzer.budgetDiet',
        JSON.stringify({ budgetRange, dietPlan, userSpecs: bmiData, generatedAt: Date.now() }),
      )
    }
  }, [dietPlan, budgetRange, bmiData])

  return (
    <>
      {/* Budget + Diet type selection */}
      <div className="cn-glow-card budget-panel">
        <h2 className="cn-h2">
          <IndianRupee size={18} /> Target Daily Budget
        </h2>

        <div className="budget-options">
          {Object.entries(budgetRanges).map(([key, range]) => (
            <button
              key={key}
              onClick={() => setBudgetRange(key)}
              className="plan-choice"
              aria-pressed={budgetRange === key}
            >
              <strong>{range.label}</strong>
              <span>Up to ₹{range.max} / day</span>
            </button>
          ))}
        </div>

        <div>
          <label className="cn-label" style={{ marginBottom: '0.75rem', display: 'block' }}>
            Diet Preference
          </label>
          <div className="diet-options">
            {[
              ['vegan', 'Vegan / Plant-Based'],
              ['non-vegan', 'Non-Vegan / High Protein'],
            ].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setDietType(val)}
                className="plan-choice"
                aria-pressed={dietType === val}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          className="cn-btn"
          onClick={generateBudgetDiet}
          disabled={isLoading}
          style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }}
        >
          <Zap size={16} />
          {isLoading ? 'Computing Precision Diet Plan...' : 'Generate Personalized Diet Plan'}
        </button>
      </div>

      {/* Diet Plan Results */}
      {dietPlan.length > 0 && (
        <div className="cn-card plan-results">
          <h3
            className="cn-h2"
            style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Target size={18} style={{ color: 'var(--accent)' }} />
            Your Budget-Friendly Diet Plan
          </h3>
          <DietSummary lines={dietPlan} />

          <div
            style={{
              marginTop: '1.5rem',
              padding: '1rem',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border)',
              borderRadius: 10,
            }}
          >
            <h4
              className="cn-h3"
              style={{
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Zap size={14} style={{ color: 'var(--accent)' }} /> Budget Optimization Tips
            </h4>
            <ul
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
                fontSize: 'var(--size-small)',
                color: 'var(--text2)',
              }}
            >
              {[
                'Plan meals weekly and create a shopping list',
                'Buy seasonal produce for better prices',
                'Cook in batches and freeze portions',
                'Use cheaper protein sources like eggs, beans, and chicken',
                'Shop at discount stores for pantry staples',
              ].map((tip) => (
                <li key={tip} style={{ display: 'flex', gap: '0.4rem' }}>
                  <span style={{ color: 'var(--accent)' }}>·</span> {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  )
}
