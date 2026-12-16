import Link from "next/link";
import { notFound } from "next/navigation";
import { PurchaseOptionCard } from "@/components/purchase-option-card";
import { PurchaseExplanation } from "@/components/purchase-explanation";
import { SavedScenarios } from "@/components/saved-scenarios";
import { purchaseAmount, purchaseOptions, rubles } from "@/lib/purchase-options";

export default async function PurchaseDetailsPage({ searchParams }: {
  searchParams: Promise<{ option?: string | string[]; llm?: string }>;
}) {
  const { option: id, llm } = await searchParams;
  const option = purchaseOptions.find((item) => item.id === (id ?? "salary"));
  if (!option) {
    console.error("[Horizon] Unknown purchase option on /purchase/details");
    notFound();
  }

  const rows: [string, number][] = [["Свободно сейчас", 280000]];
  if (option.id === "salary") {
    rows.push(["Зарплата 10 декабря", 250000], ["Платежи и обычные расходы следующего периода", -120000]);
  } else {
    rows.push(["Из копилки", option.savings]);
  }
  rows.push(["Оплата ремонта", -purchaseAmount]);

  return (
    <main className="horizon-purchase horizon-details">
      <div className="horizon-status" aria-hidden="true"><span>9:41</span><span>••• ◉</span></div>
      <header className="horizon-purchase-header">
        <Link href="/purchase/result" aria-label="Назад к сравнению">
          <img src="/horizon/result-back.svg" alt="" width={24} height={24} />
        </Link>
        <h1>Симуляция траты</h1>
      </header>
      <div className="horizon-result-summary">
        <strong>{rubles(option.remainder)}</strong>
        <p>останется свободными</p>
      </div>
      <ul className="horizon-result-options" aria-label="Выбранный вариант">
        <li><PurchaseOptionCard option={option} /></li>
      </ul>
      <section className="horizon-details-breakdown" aria-labelledby="horizon-breakdown-title">
        <h2 id="horizon-breakdown-title">Как рассчитали</h2>
        <ul>
          {rows.map(([label, amount], index) => (
            <li key={label}>
              <span>{label}</span>
              <strong data-tone={amount < 0 ? "negative" : index ? "positive" : "neutral"}>
                {amount < 0 ? "−" : index ? "+" : ""}{rubles(Math.abs(amount))}
              </strong>
            </li>
          ))}
        </ul>
        <h2>Изменение счетов</h2>
        <p>{option.savings
          ? `Из копилки будет использовано ${rubles(option.savings)}. Подушка и цель сохранятся.`
          : "Копилка, подушка и цель сохранятся."}</p>
        <PurchaseExplanation option={option.id} demo={llm} />
        <SavedScenarios saveOption={option} />
      </section>
    </main>
  );
}
