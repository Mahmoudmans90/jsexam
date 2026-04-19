export const getRandomMeals = async () => {
  const res = await fetch(
    "https://nutriplan-api.vercel.app/api/meals/random?count=50",
  );
  const data = await res.json();
  return data;
};
