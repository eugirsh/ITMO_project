export const purchaseAmount = 300000;

export const purchaseOptions = [
  { id: "salary", title: "Дождаться зарплаты", date: "2026-12-10", dateLabel: "10 декабря", savings: 0, remainder: 110000 },
  { id: "savings", title: "Взять деньги со счёта", date: "2026-11-28", dateLabel: "28 ноября", savings: 20000, remainder: 0 },
  { id: "reserve", title: "Оплатить и оставить запас", date: "2026-11-28", dateLabel: "28 ноября", savings: 70000, remainder: 50000 },
] as const;

export type PurchaseOption = (typeof purchaseOptions)[number];

export function rubles(amount: number) {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(amount) + " ₽";
}
