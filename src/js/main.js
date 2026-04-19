import { getAllCategory } from "./apis/getAllCategory.api.js";
import {
  displayCategories,
  displayareas,
  displayRecipes,
  displayRecipesByCategory,
} from "./ui/components.js";
/**
 * NutriPlan - Main Entry Point
 *
 * This is the main entry point for the application.
 * Import your modules and initialize the app here.
 */

await displayCategories();
await displayareas();
await displayRecipes();
