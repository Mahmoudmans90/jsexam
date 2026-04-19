export const loadMeal = async (id) => {
  const res = await fetch(`https://nutriplan-api.vercel.app/api/meals/${id}`);
  const data = await res.json();
  return data;
};
