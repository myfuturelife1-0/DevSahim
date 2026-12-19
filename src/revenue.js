export const MONTHLY_TARGET=30000;
export const COMMISSION_RATE=.08;
export function revenuePlan(averageOrder, target=MONTHLY_TARGET) {
  if (!Number.isFinite(averageOrder) || averageOrder<=0 || !Number.isFinite(target) || target<=0) throw new RangeError("Montant invalide.");
  const sales=Math.ceil(target/COMMISSION_RATE);
  return { sales, orders:Math.ceil(sales/averageOrder) };
}
