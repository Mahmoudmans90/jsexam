export const analyzeMeal = async (meal) => {
  console.log(meal);

  const res = await fetch(
    `https://nutriplan-api.vercel.app/api/nutrition/analyze`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "xRGnhxcXrKuX8hJpeeQE5Rac9b7dyQDpaMs5fWFL",
      },
      body: JSON.stringify({
        recipeName: meal.name,
        ingredients: meal.ingredients.map(
          (i) => `${i.measure} ${i.ingredient}`,
        ),
      }),
    },
  );
  const data = await res.json();
  return data;
};
