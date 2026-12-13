import Link from "next/link";
import { PurchaseOptionCard } from "@/components/purchase-option-card";
import { purchaseOptions } from "@/lib/purchase-options";

export default function PurchaseResultPage() {
  return (
    <main className="horizon-purchase horizon-result">
      <div className="horizon-status" aria-hidden="true"><span>9:41</span><span>••• ◉</span></div>
      <header className="horizon-purchase-header">
        <Link href="/purchase" aria-label="Назад к симуляции">
          <img src="/horizon/result-back.svg" alt="" width={24} height={24} />
        </Link>
        <h1>Симуляция траты</h1>
      </header>
      <div className="horizon-result-summary">
        <strong><span aria-hidden="true">↓</span> 20&nbsp;000</strong>
        <p>не хватает<br />из свободных денег</p>
      </div>
      <ul className="horizon-result-options" aria-label="Варианты оплаты">
        {purchaseOptions.map((option) => (
          <li key={option.id}>
            <Link className="horizon-option-link" href={`/purchase/details?option=${option.id}`}>
              <PurchaseOptionCard option={option} comparison />
              <img src="/horizon/result-chevron.svg" alt="" width={24} height={24} />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
