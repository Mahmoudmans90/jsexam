export const getRciptByCatId = async (id) => {
  const res = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/filter?category=${id}&page=1&limit=25`,
  );
  const data = await res.json();
  return data;
};
