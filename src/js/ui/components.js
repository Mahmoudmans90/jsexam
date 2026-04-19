import { getAllCategory } from "../apis/getAllCategory.api.js";
import { getAllareas } from "../apis/getAllareas.api.js";
import { getRandomMeals } from "../apis/getRandomMails.api.js";
import { getRciptByCatId } from "../apis/getRciptByCatId.api.js";

const categoriesGrid = document.getElementById("categories-grid");
const areasContainer = document.getElementById("areas");
const recipesGrid = document.getElementById("recipes-grid");
const recipesCount = document.getElementById("recipes-count");

const colorSchemes = [
  { bg: "from-emerald-50 to-teal-50", iconBg: "from-emerald-400 to-green-500" },
  { bg: "from-blue-50 to-sky-50", iconBg: "from-blue-400 to-cyan-500" },
  { bg: "from-amber-50 to-yellow-50", iconBg: "from-amber-400 to-orange-500" },
  { bg: "from-purple-50 to-fuchsia-50", iconBg: "from-purple-400 to-pink-500" },
  { bg: "from-rose-50 to-red-50", iconBg: "from-rose-400 to-red-500" },
  {
    bg: "from-indigo-50 to-violet-50",
    iconBg: "from-indigo-400 to-purple-500",
  },
  { bg: "from-lime-50 to-green-50", iconBg: "from-lime-400 to-emerald-500" },
  { bg: "from-orange-50 to-amber-50", iconBg: "from-orange-400 to-yellow-500" },
  { bg: "from-teal-50 to-cyan-50", iconBg: "from-teal-400 to-blue-500" },
  { bg: "from-pink-50 to-rose-50", iconBg: "from-pink-400 to-rose-500" },
];

function renderLoading(container) {
  container.innerHTML = `
    <div class="flex items-center justify-center py-12 col-span-full">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>
  `;
}

function renderEmpty(container, message = "No recipes found") {
  container.innerHTML = `
    <div class="flex flex-col items-center justify-center py-12 text-center col-span-full">
      <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
      </div>
      <p class="text-gray-500 text-lg">${message}</p>
      <p class="text-gray-400 text-sm mt-2">Try searching for something else</p>
    </div>
  `;
}

function renderError(container, message = "Something went wrong") {
  container.innerHTML = `
    <div class="flex flex-col items-center justify-center py-12 text-center col-span-full">
      <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-triangle-exclamation text-red-400 text-2xl"></i>
      </div>
      <p class="text-red-500 text-lg">${message}</p>
    </div>
  `;
}

function getRecipeCard(recipe) {
  const description = recipe.instructions
    ? recipe.instructions.slice(0, 100)
    : "No description available";

  return `
    <a
    href="meal.html?meal=${encodeURIComponent(recipe.id)}"
      class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
      data-meal-id="${recipe.id || ""}"
    >
      <div class="relative h-48 overflow-hidden">
        <img
          class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          src="${recipe.thumbnail}"
          alt="${recipe.name}"
          loading="lazy"
        />
        <div class="absolute bottom-3 left-3 flex gap-2 flex-wrap">
          ${
            recipe.category
              ? `
              <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                ${recipe.category}
              </span>
            `
              : ""
          }
          ${
            recipe.area
              ? `
              <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
                ${recipe.area}
              </span>
            `
              : ""
          }
        </div>
      </div>

      <div class="p-4">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
          ${recipe.name}
        </h3>

        <p class="text-xs text-gray-600 mb-3 line-clamp-2">
          ${description}
        </p>

        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-gray-900">
            <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
            ${recipe.category || "Unknown"}
          </span>
          <span class="font-semibold text-gray-500">
            <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
            ${recipe.area || "Unknown"}
          </span>
        </div>
      </div>
    </a>
  `;
}

function renderRecipes(recipes = []) {
  if (!recipes.length) {
    renderEmpty(recipesGrid);
    recipesCount.innerHTML = `0 recipes`;
    return;
  }
  const SliceRec = recipes.slice(0, 25);

  recipesGrid.innerHTML = SliceRec.map(getRecipeCard).join("");
  recipesCount.innerHTML = `${SliceRec.length} recipes`;
}

export async function displayCategories() {
  try {
    renderLoading(categoriesGrid);

    const categories = await getAllCategory();

    if (!categories?.results?.length) {
      renderEmpty(categoriesGrid, "No categories found");
      return;
    }

    categoriesGrid.innerHTML = categories.results
      .map((category, index) => {
        const scheme = colorSchemes[index % colorSchemes.length];

        return `
          <div 
            class="category-card bg-gradient-to-br ${scheme.bg} rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
            data-category-id="${category.id}"
            data-category="${category.name}"
          >
            <div class="flex items-center gap-2.5">
              <div class="text-white w-9 h-9 bg-gradient-to-br ${scheme.iconBg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm overflow-hidden">
                <img src="${category.thumbnail}" alt="${category.name}" class="w-full h-full object-cover" />
              </div>
              <div>
                <h3 class="text-xs font-bold text-gray-900">${category.name}</h3>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    document.querySelectorAll(".category-card").forEach((card) => {
      card.addEventListener("click", () => {
        const name = card.dataset.category;
        displayRecipesByCategory(name);
      });
    });
  } catch (error) {
    console.error(error);
    renderError(categoriesGrid, "Failed to load categories");
  }
}

export async function displayareas() {
  try {
    const areas = await getAllareas();

    if (!areas?.results?.length) {
      areasContainer.innerHTML = "";
      return;
    }

    areasContainer.innerHTML = areas.results
      .map(
        (area) => `
          <button
          id="${area.name}"
            class="area px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all"
          >
            ${area.name}
          </button>
        `,
      )
      .join("");
    document.querySelectorAll(".area").forEach((b) => {
      b.addEventListener("click", async () => {
        const name = b.id;
        await displayRecipes(name);
      });
    });
  } catch (error) {
    console.error(error);
  }
}

export async function displayRecipes(area = "") {
  try {
    renderLoading(recipesGrid);

    const recipes = await getRandomMeals();

    if (area) {
      recipes.results = recipes?.results?.filter((r) => r.area === area);
    }
    renderRecipes(recipes?.results || []);
  } catch (error) {
    console.error(error);
    renderError(recipesGrid, "Failed to load recipes");
    recipesCount.innerHTML = `0 recipes`;
  }
}

export async function displayRecipesByCategory(id) {
  try {
    renderLoading(recipesGrid);

    const recipes = await getRciptByCatId(id);

    renderRecipes(recipes?.results || []);
  } catch (error) {
    console.error(error);
    renderError(recipesGrid, "Failed to load recipes by category");
    recipesCount.innerHTML = `0 recipes`;
  }
}
