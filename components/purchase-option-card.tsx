import { rubles, type PurchaseOption } from "@/lib/purchase-options";

export function PurchaseOptionCard({ option, comparison = false }: { option: PurchaseOption; comparison?: boolean }) {
  const prioritizeDate = comparison && option.id === "salary";
  return (
    <>
      {prioritizeDate && <p className="horizon-result-recommended">Рекомендуем</p>}
      <h2>{option.title}</h2>
      <p className="horizon-result-amount">{prioritizeDate ? option.dateLabel : rubles(option.savings)}</p>
      <p className="horizon-result-source">{prioritizeDate ? "дата оплаты" : option.savings ? "из копилки" : "из счетов"}</p>
      <dl>
        <div><dt>{prioritizeDate ? "из счетов" : "Дата оплаты"}</dt><dd>{prioritizeDate ? rubles(option.savings) : option.dateLabel}</dd></div>
        <div><dt>Останется свободно</dt><dd>{rubles(option.remainder)}</dd></div>
      </dl>
    </>
  );
}
