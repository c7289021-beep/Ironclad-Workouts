"use client";

import { useMemo, useState } from "react";

const MEAL_IDEAS = [
  {
    name: "Egg rice bowls",
    mealType: "Breakfast",
    cost: 2.25,
    protein: "eggs",
    base: "rice",
    nutrition: { calories: 520, protein: 24, carbs: 66, fat: 17, fiber: 3 },
    steps: ["Cook rice according to package directions.", "Heat a pan over medium heat.", "Scramble or fry eggs for 2–4 minutes until set.", "Add eggs over rice.", "Top with sauce or seasoning."],
  },
  {
    name: "Chicken burrito bowls",
    mealType: "Lunch",
    cost: 3.75,
    protein: "chicken",
    base: "rice + beans",
    nutrition: { calories: 650, protein: 42, carbs: 82, fat: 16, fiber: 12 },
    steps: ["Cook rice according to package directions.", "Heat beans in a small pot over medium heat for 4–6 minutes.", "Cook chicken to 165°F, or reheat cooked chicken until hot.", "Serve everything in a bowl with salsa or seasoning."],
  },
  {
    name: "Tuna pasta",
    mealType: "Dinner",
    cost: 2.5,
    protein: "tuna",
    base: "pasta",
    nutrition: { calories: 540, protein: 35, carbs: 72, fat: 10, fiber: 5 },
    steps: ["Bring salted water to a boil.", "Boil pasta for 8–12 minutes, or until tender.", "Drain pasta.", "Mix in tuna and sauce.", "Season with salt, pepper, or hot sauce."],
  },
  {
    name: "Greek yogurt oats",
    mealType: "Breakfast",
    cost: 1.9,
    protein: "Greek yogurt",
    base: "oats",
    nutrition: { calories: 420, protein: 28, carbs: 58, fat: 8, fiber: 7 },
    steps: ["Add oats and milk or water to a bowl.", "Microwave for 60–90 seconds, or leave cold for overnight oats.", "Stir in Greek yogurt.", "Add fruit or peanut butter.", "Chill or eat immediately."],
  },
  {
    name: "Turkey sandwich plate",
    mealType: "Lunch",
    cost: 3.25,
    protein: "turkey",
    base: "bread + fruit",
    nutrition: { calories: 480, protein: 32, carbs: 55, fat: 13, fiber: 6 },
    steps: ["Lay out bread.", "Add turkey, cheese, and vegetables.", "Toast in a pan over medium heat for 2–3 minutes per side if you want it warm.", "Serve with fruit on the side."],
  },
  {
    name: "Lentil curry",
    mealType: "Dinner",
    cost: 2.1,
    protein: "lentils",
    base: "rice",
    nutrition: { calories: 560, protein: 25, carbs: 98, fat: 8, fiber: 18 },
    steps: ["Simmer lentils in water for 15–20 minutes until soft.", "Stir in curry seasoning or sauce.", "Cook rice according to package directions.", "Simmer together for 3–5 minutes.", "Serve lentils over rice."],
  },
  {
    name: "Bean and cheese tacos",
    mealType: "Lunch",
    cost: 2.4,
    protein: "beans",
    base: "tortillas",
    nutrition: { calories: 510, protein: 22, carbs: 70, fat: 16, fiber: 13 },
    steps: ["Heat beans in a pan over medium heat for 4–6 minutes.", "Warm tortillas in a dry pan for 20–30 seconds per side.", "Add beans and cheese to tortillas.", "Fold and serve."],
  },
  {
    name: "Cottage cheese potato bowl",
    mealType: "Dinner",
    cost: 2.35,
    protein: "cottage cheese",
    base: "potatoes",
    nutrition: { calories: 430, protein: 30, carbs: 58, fat: 8, fiber: 6 },
    steps: ["Microwave potato for 6–9 minutes, or bake at 425°F for 45–60 minutes.", "Cut it open.", "Add cottage cheese.", "Season with salt, pepper, or hot sauce."],
  },
  {
    name: "Peanut butter banana oats",
    mealType: "Breakfast",
    cost: 1.6,
    protein: "peanut butter",
    base: "oats + banana",
    nutrition: { calories: 480, protein: 16, carbs: 72, fat: 16, fiber: 9 },
    steps: ["Cook oats on the stove over medium heat for 4–6 minutes, or microwave 60–90 seconds.", "Slice banana.", "Stir in peanut butter.", "Top oats with banana."],
  },
  {
    name: "Egg and bean breakfast tacos",
    mealType: "Breakfast",
    cost: 2.2,
    protein: "eggs + beans",
    base: "tortillas",
    nutrition: { calories: 520, protein: 26, carbs: 58, fat: 20, fiber: 10 },
    steps: ["Heat a pan over medium heat.", "Scramble eggs for 2–4 minutes until set.", "Heat beans for 4–6 minutes.", "Warm tortillas 20–30 seconds per side.", "Fill tortillas with eggs and beans."],
  },
  {
    name: "Protein smoothie oats",
    mealType: "Breakfast",
    cost: 2.75,
    protein: "protein powder",
    base: "oats + milk",
    nutrition: { calories: 450, protein: 35, carbs: 52, fat: 10, fiber: 6 },
    steps: ["Add milk, oats, and protein powder to a blender.", "Add banana or frozen fruit.", "Blend on high for 30–60 seconds until smooth.", "Serve cold."],
  },
  {
    name: "Breakfast potato scramble",
    mealType: "Breakfast",
    cost: 2.35,
    protein: "eggs",
    base: "potatoes",
    nutrition: { calories: 560, protein: 24, carbs: 62, fat: 22, fiber: 6 },
    steps: ["Dice potatoes.", "Cook potatoes in a pan over medium heat for 10–15 minutes until tender.", "Scramble eggs for 2–4 minutes.", "Mix eggs with potatoes.", "Season and serve."],
  },
  {
    name: "Chicken salad wrap",
    mealType: "Lunch",
    cost: 3.5,
    protein: "chicken",
    base: "tortilla + greens",
    nutrition: { calories: 520, protein: 38, carbs: 45, fat: 18, fiber: 6 },
    steps: ["Cook chicken to 165°F, or use cooked chicken.", "Chop or shred chicken.", "Add greens and sauce to tortilla.", "Add chicken.", "Wrap tightly."],
  },
  {
    name: "Rice and bean bowl",
    mealType: "Lunch",
    cost: 1.85,
    protein: "beans",
    base: "rice",
    nutrition: { calories: 590, protein: 22, carbs: 104, fat: 7, fiber: 15 },
    steps: ["Cook rice according to package directions.", "Heat beans over medium heat for 4–6 minutes.", "Combine in a bowl.", "Add salsa or seasoning."],
  },
  {
    name: "Pasta chicken salad",
    mealType: "Lunch",
    cost: 3.25,
    protein: "chicken",
    base: "pasta",
    nutrition: { calories: 610, protein: 40, carbs: 74, fat: 14, fiber: 5 },
    steps: ["Bring salted water to a boil.", "Boil pasta for 8–12 minutes.", "Drain and cool pasta.", "Add cooked chicken.", "Mix with dressing or seasoning."],
  },
  {
    name: "Hummus veggie sandwich",
    mealType: "Lunch",
    cost: 2.75,
    protein: "hummus",
    base: "bread + vegetables",
    nutrition: { calories: 430, protein: 16, carbs: 62, fat: 13, fiber: 10 },
    steps: ["Spread hummus on bread.", "Add vegetables.", "Close sandwich.", "Toast over medium heat for 2–3 minutes per side if desired.", "Serve with fruit if available."],
  },
  {
    name: "Chicken potato skillet",
    mealType: "Dinner",
    cost: 3.6,
    protein: "chicken",
    base: "potatoes",
    nutrition: { calories: 650, protein: 45, carbs: 62, fat: 20, fiber: 7 },
    steps: ["Dice potatoes.", "Cook potatoes in a skillet over medium heat for 10–15 minutes.", "Cook chicken to 165°F, or add cooked chicken.", "Season and heat through for 3–5 minutes."],
  },
  {
    name: "Turkey chili",
    mealType: "Dinner",
    cost: 3.4,
    protein: "turkey + beans",
    base: "beans + tomatoes",
    nutrition: { calories: 580, protein: 42, carbs: 58, fat: 18, fiber: 16 },
    steps: ["Brown turkey in a pot over medium heat until it reaches 165°F.", "Add beans and tomatoes.", "Simmer with seasoning for 15–20 minutes.", "Serve in a bowl."],
  },
  {
    name: "Tofu stir fry rice",
    mealType: "Dinner",
    cost: 2.9,
    protein: "tofu",
    base: "rice + vegetables",
    nutrition: { calories: 560, protein: 28, carbs: 78, fat: 16, fiber: 8 },
    steps: ["Cook rice according to package directions.", "Cook tofu in a pan over medium-high heat for 6–8 minutes.", "Add vegetables and cook 4–6 minutes.", "Serve tofu and vegetables over rice."],
  },
  {
    name: "Sausage bean pasta",
    mealType: "Dinner",
    cost: 3.1,
    protein: "sausage + beans",
    base: "pasta",
    nutrition: { calories: 700, protein: 34, carbs: 78, fat: 26, fiber: 12 },
    steps: ["Bring salted water to a boil.", "Boil pasta for 8–12 minutes.", "Cook sausage in a pan over medium heat until browned and 160°F.", "Add beans.", "Mix with pasta and sauce."],
  },
  {
    name: "Salmon rice plate",
    mealType: "Dinner",
    cost: 8.75,
    protein: "salmon",
    base: "rice + vegetables",
    nutrition: { calories: 720, protein: 45, carbs: 68, fat: 28, fiber: 7 },
    steps: ["Preheat oven to 400°F.", "Season salmon.", "Bake salmon for 12–15 minutes, or until 145°F.", "Cook rice.", "Serve with vegetables."],
  },
  {
    name: "Steak potato dinner",
    mealType: "Dinner",
    cost: 10.5,
    protein: "steak",
    base: "potatoes + vegetables",
    nutrition: { calories: 820, protein: 55, carbs: 60, fat: 38, fiber: 8 },
    steps: ["Bake potato at 425°F for 45–60 minutes.", "Heat pan over medium-high heat.", "Cook steak 3–5 minutes per side depending on thickness.", "Rest steak 5 minutes.", "Serve with vegetables."],
  },
  {
    name: "Shrimp quinoa bowl",
    mealType: "Lunch",
    cost: 7.25,
    protein: "shrimp",
    base: "quinoa + vegetables",
    nutrition: { calories: 610, protein: 42, carbs: 64, fat: 18, fiber: 9 },
    steps: ["Cook quinoa according to package directions.", "Cook shrimp in a pan over medium-high heat for 2–3 minutes per side.", "Add vegetables.", "Serve shrimp over quinoa."],
  },
  {
    name: "Chicken pesto pasta",
    mealType: "Dinner",
    cost: 6.75,
    protein: "chicken",
    base: "pasta + pesto",
    nutrition: { calories: 780, protein: 48, carbs: 78, fat: 30, fiber: 5 },
    steps: ["Boil pasta for 8–12 minutes.", "Cook chicken to 165°F.", "Drain pasta.", "Mix pasta with pesto.", "Top with chicken."],
  },
  {
    name: "Avocado egg toast plate",
    mealType: "Breakfast",
    cost: 5.5,
    protein: "eggs",
    base: "toast + avocado",
    nutrition: { calories: 650, protein: 28, carbs: 54, fat: 36, fiber: 12 },
    steps: ["Toast bread.", "Mash avocado with salt and pepper.", "Cook eggs over medium heat for 2–4 minutes.", "Add avocado and eggs to toast.", "Serve with fruit."],
  },
  {
    name: "Greek chicken pita plate",
    mealType: "Lunch",
    cost: 7.0,
    protein: "chicken",
    base: "pita + vegetables",
    nutrition: { calories: 700, protein: 46, carbs: 66, fat: 26, fiber: 7 },
    steps: ["Cook chicken to 165°F.", "Warm pita for 30–60 seconds.", "Add vegetables and sauce.", "Serve chicken with pita."],
  },
];

type Period = "weekly" | "monthly";

const INGREDIENTS_BY_MEAL: Record<string, string[]> = {
  "Egg rice bowls": [
    "2 large eggs",
    "1 cup cooked rice",
    "1 tsp oil or butter",
    "1 tbsp soy sauce, salsa, or hot sauce",
    "Salt and pepper",
    "Optional: frozen vegetables, green onion, shredded cheese",
  ],
  "Chicken burrito bowls": [
    "4 oz cooked chicken",
    "1 cup cooked rice",
    "1/2 cup black beans or pinto beans",
    "1/4 cup salsa",
    "1/4 cup corn or peppers",
    "Optional: shredded cheese, lettuce, Greek yogurt or sour cream",
  ],
  "Tuna pasta": [
    "1 can tuna, drained",
    "2 oz dry pasta",
    "1/4 cup pasta sauce or 1 tbsp mayo",
    "1 cup frozen peas or mixed vegetables",
    "Salt, pepper, garlic powder",
    "Optional: lemon juice, hot sauce, parmesan",
  ],
  "Greek yogurt oats": [
    "1/2 cup oats",
    "3/4 cup Greek yogurt",
    "1/2 cup milk or water",
    "1 banana or 1/2 cup berries",
    "1 tsp honey or cinnamon",
    "Optional: peanut butter, chia seeds",
  ],
  "Turkey sandwich plate": [
    "2 slices whole wheat bread",
    "4 oz sliced turkey",
    "1 slice cheese",
    "Lettuce or spinach",
    "Tomato or pickle",
    "1 piece fruit",
    "Mustard, mayo, or preferred sauce",
  ],
  "Lentil curry": [
    "3/4 cup cooked lentils",
    "1 cup cooked rice",
    "1/2 cup canned tomatoes or curry sauce",
    "1/2 cup frozen vegetables",
    "Curry powder, garlic powder, salt",
    "Optional: yogurt, cilantro, hot sauce",
  ],
  "Bean and cheese tacos": [
    "2 tortillas",
    "1/2 cup beans",
    "1/4 cup shredded cheese",
    "1/4 cup salsa",
    "Lettuce or cabbage",
    "Optional: Greek yogurt, avocado, hot sauce",
  ],
  "Cottage cheese potato bowl": [
    "1 large potato",
    "3/4 cup cottage cheese",
    "1/2 cup steamed vegetables",
    "Salt, pepper, garlic powder",
    "Optional: hot sauce, green onion, shredded cheese",
  ],
  "Peanut butter banana oats": [
    "1/2 cup oats",
    "1 banana",
    "1 tbsp peanut butter",
    "3/4 cup milk or water",
    "Cinnamon",
    "Optional: Greek yogurt or protein powder",
  ],
  "Egg and bean breakfast tacos": [
    "2 tortillas",
    "2 eggs",
    "1/3 cup beans",
    "1/4 cup salsa",
    "1 tbsp shredded cheese",
    "Salt and pepper",
  ],
  "Protein smoothie oats": [
    "1 scoop protein powder",
    "1/3 cup oats",
    "1 cup milk",
    "1 banana or frozen fruit",
    "Ice",
    "Optional: peanut butter or spinach",
  ],
  "Breakfast potato scramble": [
    "2 eggs",
    "1 medium potato",
    "1/2 cup peppers or onions",
    "1 tsp oil",
    "Salt, pepper, garlic powder",
    "Optional: shredded cheese or salsa",
  ],
  "Chicken salad wrap": [
    "1 large tortilla",
    "4 oz cooked chicken",
    "1 cup lettuce or spinach",
    "1/4 cup chopped vegetables",
    "1 tbsp dressing or Greek yogurt sauce",
    "Optional: cheese or salsa",
  ],
  "Rice and bean bowl": [
    "1 cup cooked rice",
    "3/4 cup beans",
    "1/2 cup vegetables",
    "1/4 cup salsa",
    "Salt, cumin, garlic powder",
    "Optional: cheese or Greek yogurt",
  ],
  "Pasta chicken salad": [
    "2 oz dry pasta",
    "4 oz cooked chicken",
    "1 cup chopped vegetables",
    "1 tbsp dressing",
    "Salt, pepper, Italian seasoning",
    "Optional: parmesan or feta",
  ],
  "Hummus veggie sandwich": [
    "2 slices bread",
    "1/4 cup hummus",
    "Lettuce or spinach",
    "Tomato slices",
    "Cucumber or peppers",
    "Optional: cheese or fruit on the side",
  ],
  "Chicken potato skillet": [
    "4 oz cooked chicken",
    "1 large potato",
    "1 cup frozen vegetables",
    "1 tsp oil",
    "Salt, pepper, paprika, garlic powder",
    "Optional: shredded cheese or hot sauce",
  ],
  "Turkey chili": [
    "4 oz ground turkey",
    "3/4 cup beans",
    "1/2 cup canned tomatoes",
    "1/2 cup corn or peppers",
    "Chili powder, cumin, garlic powder",
    "Optional: rice, cheese, Greek yogurt",
  ],
  "Tofu stir fry rice": [
    "4 oz tofu",
    "1 cup cooked rice",
    "1 cup frozen stir-fry vegetables",
    "1 tbsp soy sauce",
    "1 tsp oil",
    "Garlic powder or ginger",
  ],
  "Sausage bean pasta": [
    "2 oz dry pasta",
    "3 oz sausage",
    "1/2 cup beans",
    "1/2 cup pasta sauce",
    "1/2 cup vegetables",
    "Italian seasoning",
  ],
  "Salmon rice plate": [
    "5 oz salmon fillet",
    "1 cup cooked rice",
    "1 cup broccoli or mixed vegetables",
    "1 tsp olive oil",
    "Lemon juice",
    "Salt, pepper, garlic powder",
  ],
  "Steak potato dinner": [
    "6 oz steak",
    "1 large potato",
    "1 cup green beans, broccoli, or salad",
    "1 tsp oil or butter",
    "Salt, pepper, garlic powder",
    "Optional: steak sauce or Greek yogurt potato topping",
  ],
  "Shrimp quinoa bowl": [
    "5 oz shrimp",
    "1 cup cooked quinoa",
    "1 cup vegetables",
    "1 tsp olive oil",
    "Lemon juice",
    "Salt, pepper, paprika",
  ],
  "Chicken pesto pasta": [
    "4 oz chicken",
    "2 oz dry pasta",
    "2 tbsp pesto",
    "1 cup spinach or vegetables",
    "Parmesan if available",
    "Salt and pepper",
  ],
  "Avocado egg toast plate": [
    "2 slices bread",
    "2 eggs",
    "1/2 avocado",
    "1 piece fruit",
    "Salt, pepper, red pepper flakes",
    "Optional: cottage cheese or Greek yogurt",
  ],
  "Greek chicken pita plate": [
    "4 oz chicken",
    "1 pita",
    "1 cup lettuce, cucumber, tomato, or onion",
    "2 tbsp tzatziki or Greek yogurt sauce",
    "1 tbsp feta if available",
    "Greek seasoning",
  ],
};

function NutritionFacts({
  nutrition,
}: {
  nutrition: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
}) {
  return (
    <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
      <div>
        <dt className="text-foreground-muted">Calories</dt>
        <dd className="font-semibold text-foreground">{nutrition.calories}</dd>
      </div>
      <div>
        <dt className="text-foreground-muted">Protein</dt>
        <dd className="font-semibold text-foreground">{nutrition.protein}g</dd>
      </div>
      <div>
        <dt className="text-foreground-muted">Carbs</dt>
        <dd className="font-semibold text-foreground">{nutrition.carbs}g</dd>
      </div>
      <div>
        <dt className="text-foreground-muted">Fat</dt>
        <dd className="font-semibold text-foreground">{nutrition.fat}g</dd>
      </div>
      <div>
        <dt className="text-foreground-muted">Fiber</dt>
        <dd className="font-semibold text-foreground">{nutrition.fiber}g</dd>
      </div>
    </dl>
  );
}

export function MealPlanner() {
  const [period, setPeriod] = useState<Period>("weekly");
  const [budget, setBudget] = useState("75");
  const [people, setPeople] = useState("1");
  const [selectedMeal, setSelectedMeal] = useState<(typeof MEAL_IDEAS)[number] | null>(null);

  const summary = useMemo(() => {
    const amount = Math.max(0, Number(budget) || 0);
    const household = Math.max(1, Math.floor(Number(people) || 1));
    const weekly = period === "weekly" ? amount : amount / 4.33;
    const daily = weekly / 7;
    const dailyPerPerson = daily / household;
    const targetMealCost = dailyPerPerson / 3;
    const affordableMeals = MEAL_IDEAS.filter((meal) => meal.cost <= Math.max(targetMealCost * 1.25, 1.75));

    return {
      weekly,
      daily,
      dailyPerPerson,
      targetMealCost,
      affordableMeals: affordableMeals.length > 0 ? affordableMeals : MEAL_IDEAS.slice(0, 4),
    };
  }, [budget, people, period]);

  const mealsByType = {
    Breakfast: summary.affordableMeals.filter((meal) => meal.mealType === "Breakfast"),
    Lunch: summary.affordableMeals.filter((meal) => meal.mealType === "Lunch"),
    Dinner: summary.affordableMeals.filter((meal) => meal.mealType === "Dinner"),
  };

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-10 sm:px-6">
      <form className="rounded-sm border border-surface-border bg-surface-card p-6 shadow-card">
        <fieldset className="space-y-3">
          <legend className="font-heading text-lg font-semibold uppercase tracking-wide text-foreground">
            Food budget
          </legend>
          <div className="flex flex-wrap gap-4">
            {(["weekly", "monthly"] as const).map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="radio"
                  checked={period === option}
                  onChange={() => setPeriod(option)}
                  className="size-4 accent-white"
                />
                {option === "weekly" ? "Weekly" : "Monthly"}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="budget" className="block text-sm font-medium text-foreground">
              Budget amount
            </label>
            <div className="mt-2 flex rounded-sm border border-white/15 bg-black focus-within:ring-2 focus-within:ring-white">
              <span className="px-3 py-3 text-foreground-muted">$</span>
              <input
                id="budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                inputMode="decimal"
                className="w-full bg-transparent px-2 py-3 text-foreground outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="people" className="block text-sm font-medium text-foreground">
              People eating
            </label>
            <input
              id="people"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              inputMode="numeric"
              className="mt-2 w-full rounded-sm border border-white/15 bg-black px-4 py-3 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-white"
            />
          </div>
        </div>
      </form>

      <section className="rounded-sm border border-surface-border bg-surface-card p-6 shadow-card">
        <h2 className="font-heading text-lg font-semibold uppercase tracking-wide text-foreground">
          Budget breakdown
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-foreground-muted">Weekly food budget</dt>
            <dd className="font-heading text-2xl text-foreground">${summary.weekly.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-sm text-foreground-muted">Daily total</dt>
            <dd className="font-heading text-2xl text-foreground">${summary.daily.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-sm text-foreground-muted">Per person / meal</dt>
            <dd className="font-heading text-2xl text-foreground">${summary.targetMealCost.toFixed(2)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-sm border border-surface-border bg-surface-card p-6 shadow-card">
        <h2 className="font-heading text-lg font-semibold uppercase tracking-wide text-foreground">
          Meal ideas in budget
        </h2>

        {selectedMeal ? (
          <section className="mt-4 rounded-sm border border-white/20 bg-black p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-heading text-xl uppercase text-foreground">{selectedMeal.name}</h3>
                <p className="mt-1 text-sm text-foreground-muted">
                  {selectedMeal.mealType} · ~${selectedMeal.cost.toFixed(2)} per serving · {selectedMeal.protein} · {selectedMeal.base}
                </p>
                <NutritionFacts nutrition={selectedMeal.nutrition} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedMeal(null)}
                className="rounded-sm border border-white/15 px-3 py-2 text-sm font-semibold text-foreground-muted hover:text-foreground"
              >
                Close
              </button>
            </div>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-foreground-muted">
              {selectedMeal.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="mt-5">
              <h4 className="font-heading text-base font-semibold uppercase tracking-wide text-foreground">
                Ingredients
              </h4>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-foreground-muted">
                {INGREDIENTS_BY_MEAL[selectedMeal.name].map((ingredient) => (
                  <li key={ingredient}>{ingredient}</li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <div className="mt-4 space-y-8">
          {(["Breakfast", "Lunch", "Dinner"] as const).map((mealType) => (
            <section key={mealType}>
              <h3 className="border-b border-white/15 pb-2 font-heading text-base font-semibold uppercase tracking-wide text-foreground">
                {mealType}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {mealsByType[mealType].map((meal) => (
                  <button
                    key={meal.name}
                    type="button"
                    onClick={() => setSelectedMeal(meal)}
                    className="rounded-sm border border-white/15 bg-white/[0.04] p-4 text-left transition hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <h4 className="font-heading text-lg uppercase text-foreground">{meal.name}</h4>
                    <p className="mt-1 text-sm text-foreground-muted">
                      ~${meal.cost.toFixed(2)} per serving · {meal.protein} · {meal.base}
                    </p>
                    <NutritionFacts nutrition={meal.nutrition} />
                    <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-foreground/70">
                      View prep
                    </p>
                  </button>
                ))}
                {mealsByType[mealType].length === 0 ? (
                  <p className="text-sm text-foreground-muted">No {mealType.toLowerCase()} meals fit this budget yet.</p>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </section>
    </section>
  );
}
