import { analyzeMeal } from "./apis/nutrition-analyze.api.js";

const STORAGE_KEY = "loggedMeals";
const loggedItemsList = document.getElementById("logged-items-list");
const clearAllBtn = document.getElementById("clear-all-logged-items");

function getFoodLogs() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function setFoodLogs(foodLogs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(foodLogs));
}

function renderEmptyState() {
  loggedItemsList.innerHTML = `
    <div class="text-center py-8 text-gray-500">
      <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
      <p class="font-medium">No meals logged today</p>
      <p class="text-sm">Add meals from the Meals page or scan products</p>
    </div>
  `;
}

function renderLoadingState() {
  loggedItemsList.innerHTML = `
    <div class="flex items-center justify-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
    </div>
  `;
}

function renderErrorState() {
  loggedItemsList.innerHTML = `
    <div class="text-center py-8 text-red-500">
      Failed to load logged meals
    </div>
  `;
}

function getMealCardHtml(meal, nutrition, index) {
  const time = new Date(meal.loggedAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `
    <div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
      <div class="flex items-center gap-4">
        <img
          src="${meal.thumbnail}"
          alt="${meal.name}"
          class="w-14 h-14 rounded-xl object-cover"
        />
        <div>
          <p class="font-semibold text-gray-900">${meal.name}</p>
          <p class="text-sm text-gray-500">
            1 serving
            <span class="mx-1">•</span>
            <span class="text-emerald-600">Recipe</span>
          </p>
          <p class="text-xs text-gray-400 mt-1">${time}</p>
        </div>
      </div>

      <div class="flex items-center gap-4">
        <div class="text-right">
          <p class="text-lg font-bold text-emerald-600">${nutrition?.perServing?.calories ?? 0}</p>
          <p class="text-xs text-gray-500">kcal</p>
        </div>

        <div class="hidden md:flex gap-2 text-xs text-gray-500">
          <span class="px-2 py-1 bg-blue-50 rounded">${nutrition?.perServing?.protein ?? 0}g P</span>
          <span class="px-2 py-1 bg-amber-50 rounded">${nutrition?.perServing?.carbs ?? 0}g C</span>
          <span class="px-2 py-1 bg-purple-50 rounded">${nutrition?.perServing?.fat ?? 0}g F</span>
        </div>

        <button
          class="remove-foodlog-item text-gray-400 hover:text-red-500 transition-all p-2"
          data-index="${index}"
          title="Remove meal"
        >
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    </div>
  `;
}

async function renderLoggedMeals() {
  const foodLogs = getFoodLogs();

  if (foodLogs.length === 0) {
    renderEmptyState();
    toggleClearAllButton();
    updateProgressBars([]);
    return;
  }

  renderLoadingState();

  try {
    let mealsHtml = `<div class="space-y-3 max-h-96 overflow-y-auto">`;
    const updatedFoodLogs = [];

    for (const [index, meal] of foodLogs.entries()) {
      let nutrition = meal.nutrition || null;

      if (!nutrition) {
        try {
          const data = await analyzeMeal(meal);
          nutrition = data?.data || null;
        } catch (error) {
          console.error(`Nutrition failed for meal: ${meal.name}`, error);
          nutrition = null;
        }
      }

      const mealWithNutrition = {
        ...meal,
        nutrition,
      };

      updatedFoodLogs.push(mealWithNutrition);
      mealsHtml += getMealCardHtml(mealWithNutrition, nutrition, index);
    }

    mealsHtml += `</div>`;
    loggedItemsList.innerHTML = mealsHtml;

    setFoodLogs(updatedFoodLogs);
    updateProgressBars(updatedFoodLogs);
    attachDeleteEvents();
    toggleClearAllButton();
  } catch (error) {
    console.error(error);
    renderErrorState();
    updateProgressBars([]);
  }
}

function deleteLoggedMeal(index) {
  const foodLogs = getFoodLogs();
  foodLogs.splice(index, 1);
  setFoodLogs(foodLogs);
  renderLoggedMeals();
}

function clearAllLoggedMeals() {
  localStorage.removeItem(STORAGE_KEY);
  renderLoggedMeals();
}

function attachDeleteEvents() {
  const removeButtons = document.querySelectorAll(".remove-foodlog-item");

  removeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      deleteLoggedMeal(index);
    });
  });
}

function toggleClearAllButton() {
  if (!clearAllBtn) return;

  const foodLogs = getFoodLogs();

  if (foodLogs.length === 0) {
    clearAllBtn.classList.add("hidden");
  } else {
    clearAllBtn.classList.remove("hidden");
  }
}

if (clearAllBtn) {
  clearAllBtn.addEventListener("click", () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear all logged meals?",
    );
    if (confirmed) {
      clearAllLoggedMeals();
    }
  });
}

renderLoggedMeals();
function updateProgressBars(foodLogs) {
  const goals = {
    calories: 2000,
    protein: 50,
    carbs: 250,
    fat: 65,
  };

  const totals = foodLogs.reduce(
    (acc, meal) => {
      const perServing = meal.nutrition?.perServing || {};

      acc.calories += Number(perServing.calories || 0);
      acc.protein += Number(perServing.protein || 0);
      acc.carbs += Number(perServing.carbs || 0);
      acc.fat += Number(perServing.fat || 0);

      return acc;
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    },
  );

  setProgress("calories", totals.calories, goals.calories, "kcal");
  setProgress("protein", totals.protein, goals.protein, "g");
  setProgress("carbs", totals.carbs, goals.carbs, "g");
  setProgress("fat", totals.fat, goals.fat, "g");
}

function setProgress(type, value, goal, unit) {
  const textEl = document.getElementById(`${type}-progress-text`);
  const barEl = document.getElementById(`${type}-progress-bar`);

  if (!textEl || !barEl) return;

  const percentage = Math.min((value / goal) * 100, 100);

  textEl.textContent = `${Math.round(value)} / ${goal} ${unit}`;
  barEl.style.width = `${percentage}%`;
}
