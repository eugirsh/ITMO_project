import Link from "next/link";
import { Button } from "@/components/ui/button";

const sources = ["Копилка", "Подушка", "Цель"];

export default function PurchasePage() {
  return (
    <main className="horizon-purchase">
      <div className="horizon-status" aria-hidden="true">
        <span>9:41</span><span>••• ◉</span>
      </div>
      <header className="horizon-purchase-header">
        <Link href="/" aria-label="Назад на главную">
          <img src="/horizon/back.svg" alt="" width={24} height={24} />
        </Link>
        <h1>Симуляция траты</h1>
      </header>

      <div className="horizon-purchase-amount">
        <p>300&nbsp;000</p>
        <span>введите сумму</span>
      </div>

      <section className="horizon-purchase-form" aria-label="Параметры покупки">
        <dl className="horizon-purchase-fields">
          <div>
            <dt>название</dt>
            <dd>Ремонт квартиры</dd>
          </div>
          <div>
            <dt>дата покупки</dt>
            <dd>ДД.ММ.ГГГГ</dd>
          </div>
        </dl>
        <section className="horizon-purchase-sources" aria-labelledby="purchase-sources-title">
          <h2 id="purchase-sources-title">Выберите счета</h2>
          <p>свободные деньги уже учтены.</p>
          <ul>
            {sources.map((source) => <li key={source}>{source}</li>)}
          </ul>
        </section>
        <Button className="horizon-purchase-submit" asChild><Link href="/purchase/result">Рассчитать последствия</Link>
        </Button>
      </section>
    </main>
  );
}
