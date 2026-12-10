import Link from "next/link";

export default function PurchaseResultPage() {
  return (
    <main className="horizon-purchase horizon-result">
      <div className="horizon-status" aria-hidden="true">
        <span>9:41</span><span>••• ◉</span>
      </div>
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
        {[1, 2, 3].map((option) => (
          <li key={option}>
            {option === 1 && <p className="horizon-result-recommended">рекомендуем</p>}
            <h2>Взять деньги со счета</h2>
            <p className="horizon-result-amount">20&nbsp;000 ₽</p>
            <p className="horizon-result-source">из копилки</p>
            <dl>
              <div><dt>дата оплаты</dt><dd>28 ноября</dd></div>
              <div><dt>останется свободно</dt><dd>0 ₽</dd></div>
            </dl>
            <img src="/horizon/result-chevron.svg" alt="" width={24} height={24} />
          </li>
        ))}
      </ul>
    </main>
  );
}
