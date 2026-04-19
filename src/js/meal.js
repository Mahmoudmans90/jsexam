import { loadMeal } from "./apis/loadMeal.api.js";
import { analyzeMeal } from "./apis/nutrition-analyze.api.js";

const params = new URLSearchParams(window.location.search);
const meal = params.get("meal");

if (!meal) {
  window.location.href = "index.html";
}

const response = await loadMeal(meal);
const mealData = response?.result;
const analyze = await analyzeMeal(mealData);
console.log(analyze);

if (!mealData) {
  window.location.href = "index.html";
}

const ingredientsHtml = mealData.ingredients
  .map(
    (item) => `
      <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
        <input
          type="checkbox"
          class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
        />
        <span class="text-gray-700">
          <span class="font-medium text-gray-900">${item.measure}</span>
          ${item.ingredient}
        </span>
      </div>
    `,
  )
  .join("");

const instructionsHtml = mealData.instructions
  .map(
    (step, index) => `
      <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
        <div
          class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0"
        >
          ${index + 1}
        </div>
        <p class="text-gray-700 leading-relaxed pt-2">
          ${step}
        </p>
      </div>
    `,
  )
  .join("");

const tagsHtml = `
  <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">
    ${mealData.category}
  </span>
  <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">
    ${mealData.area}
  </span>
  ${
    mealData.tags?.length
      ? mealData.tags
          .map(
            (tag) => `
              <span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">
                ${tag}
              </span>
            `,
          )
          .join("")
      : ""
  }
`;

const videoHtml = mealData.youtube
  ? `
    <div class="bg-white rounded-2xl shadow-lg p-6">
      <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
        <i class="fa-solid fa-video text-red-500"></i>
        Video Tutorial
      </h2>
      <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
        <iframe
          src="${convertYoutubeToEmbed(mealData.youtube)}"
          class="absolute inset-0 w-full h-full"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture;"
          allowfullscreen
        ></iframe>
      </div>
    </div>
  `
  : "";

document.getElementById("main-content").innerHTML = `
  <section id="meal-details" class="px-8 py-8 bg-gray-50">
    <div class="max-w-7xl mx-auto">
      
      <button
        id="back-to-meals-btn"
        class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors"
      >
        <i class="fa-solid fa-arrow-left"></i>
        <span>Back to Recipes</span>
      </button>

      <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
        <div class="relative h-80 md:h-96">
          <img
            src="${mealData.thumbnail}"
            alt="${mealData.name}"
            class="w-full h-full object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>

          <div class="absolute bottom-0 left-0 right-0 p-8">
            <div class="flex items-center gap-3 mb-3 flex-wrap">
              ${tagsHtml}
            </div>

            <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">
              ${mealData.name}
            </h1>

            <div class="flex items-center gap-6 text-white/90 flex-wrap">
              <span class="flex items-center gap-2">
                <i class="fa-solid fa-utensils"></i>
                <span>${mealData.ingredients.length} ingredients</span>
              </span>
              <span class="flex items-center gap-2">
                <i class="fa-solid fa-list"></i>
                <span>${mealData.instructions.length} steps</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-3 mb-8">
        <button
          id="log-meal-btn"
          class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
          data-meal-id="${mealData.id}"
        >
          <i class="fa-solid fa-clipboard-list"></i>
          <span>Log This Meal</span>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div class="lg:col-span-2 space-y-8">
          
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-list-check text-emerald-600"></i>
              Ingredients
              <span class="text-sm font-normal text-gray-500 ml-auto">
                ${mealData.ingredients.length} items
              </span>
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${ingredientsHtml}
            </div>
          </div>

          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
              Instructions
            </h2>
            <div class="space-y-4">
              ${instructionsHtml}
            </div>
          </div>

          ${videoHtml}
        </div>

        <div class="space-y-6">
          <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-circle-info text-emerald-600"></i>
              Meal Info
            </h2>

            <div class="space-y-4 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600">Category</span>
                <span class="font-medium text-gray-900">${mealData.category}</span>
              </div>

              <div class="flex justify-between">
                <span class="text-gray-600">Area</span>
                <span class="font-medium text-gray-900">${mealData.area}</span>
              </div>

              <div class="flex justify-between">
                <span class="text-gray-600">Ingredients</span>
                <span class="font-medium text-gray-900">${mealData.ingredients.length}</span>
              </div>

              <div class="flex justify-between">
                <span class="text-gray-600">Instructions</span>
                <span class="font-medium text-gray-900">${mealData.instructions.length}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </section>
`;

document.getElementById("log-meal-btn").addEventListener("click", () => {
  const meals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
  meals.push(mealData);
  localStorage.setItem("loggedMeals", JSON.stringify(meals));
  alert("Meal logged successfully!");
});
document.getElementById("back-to-meals-btn").addEventListener("click", () => {
  window.history.back();
});

function convertYoutubeToEmbed(url) {
  if (!url) return "";

  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}
