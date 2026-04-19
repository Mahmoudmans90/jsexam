export const getAllareas = async () => {
  const res = await fetch("https://nutriplan-api.vercel.app/api/meals/areas");
  const data = await res.json();
  return data;
};
