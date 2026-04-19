export const SearchByProductName = async (id) => {
  const res = await fetch(
    `https://nutriplan-api.vercel.app/api/products/search?q=${id}&page=1&limit=24`,
  );
  const data = await res.json();
  return data;
};
