export const getProductByBarcode = async (id) => {
  const res = await fetch(
    `https://nutriplan-api.vercel.app/api/products/barcode/${id}`,
  );
  const data = await res.json();
  return data;
};
