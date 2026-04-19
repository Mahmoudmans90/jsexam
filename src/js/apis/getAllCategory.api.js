export const getAllCategory = async () => {
  const res = await fetch(
    "https://nutriplan-api.vercel.app/api/meals/categories",
  );
  const data = await res.json();
  return data;
};
