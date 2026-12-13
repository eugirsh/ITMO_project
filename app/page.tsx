import Link from "next/link";
import { SavedScenarios } from "@/components/saved-scenarios";
import { DepositDetail } from "@/components/deposit-detail";
import { Button } from "@/components/ui/button";

const accounts = [
  { name: "Копилка", amount: "180 000 ₽", detail: "+10 000 ₽/мес." },
  { name: "Цель", amount: "60 000 ₽", limit: "/120 000 ₽", detail: "до 20 декабря 2027" },
  { name: "Подушка", amount: "600 000 ₽", detail: "мин. 500 000 ₽" },
  { name: "Вклад", amount: "200 000 ₽", detail: "14% · до 15 мая 2027", locked: true },
];

const tabs = [
  { icon: "home", label: "Главная" },
  { icon: "swap", label: "Переводы" },
  { icon: "scan", label: "Сканировать" },
  { icon: "work", label: "Продукты" },
];

export default function Home() {
  return (
    <main className="horizon-home horizon-dashboard">
      <div className="horizon-status" aria-hidden="true">
        <span>9:41</span><span>••• ◉</span>
      </div>
      <section className="horizon-balance" aria-labelledby="horizon-title">
        <h1 id="horizon-title">Горизонт</h1>
        <p className="horizon-balance-label">Доступно для покупок</p>
        <p className="horizon-balance-total">
          <strong>280&nbsp;000 ₽</strong>
          <span> /400&nbsp;000 ₽</span>
        </p>
        <ul className="horizon-distribution" aria-label="Распределение денег">
          <li>280&nbsp;000 ₽<small>свободно</small></li>
          <li>70&nbsp;000 ₽<small>платежи</small></li>
          <li>50&nbsp;000 ₽<small>до зарплаты</small></li>
        </ul>
        <section className="horizon-events" aria-labelledby="horizon-events-title">
          <h2 id="horizon-events-title">Ближайшие события</h2>
          <ol>
            <li><span>сегодня</span><strong>Покупка</strong><small>−30&nbsp;000</small></li>
            <li><span><time dateTime="11-28">28.11</time></span><strong>Оплата</strong><small>−10&nbsp;000</small></li>
            <li><span><time dateTime="12-10">10.12</time></span><strong>Зарплата</strong><small>+250&nbsp;000</small></li>
          </ol>
        </section>
      </section>
      <section className="horizon-accounts" aria-labelledby="horizon-accounts-title">
        <header>
          <h2 id="horizon-accounts-title">Счета</h2>
          <span>1 040 000 ₽</span>
        </header>
        <ul>
          {accounts.map((account, index) => (
            <li key={account.name}>
              <h3>{account.name}</h3>
              <span className="horizon-account-index" aria-hidden="true">{index + 1}</span>
              <p className="horizon-account-amount">
                <strong>{account.amount}</strong>{account.limit && <small>{account.limit}</small>}
              </p>
              {account.locked ? <DepositDetail fallback={account.detail} /> : <p className="horizon-account-detail">{account.detail}</p>}
              {account.locked && <img className="horizon-account-lock" src="/horizon/lock.svg" width={20} height={20} alt="Средства защищены" />}
            </li>
          ))}
        </ul>
      </section>
      <SavedScenarios />
      <div className="horizon-dashboard-dock">
        <div className="horizon-actions">
          <Button disabled>Учесть расход</Button>
          <Button asChild><Link href="/purchase">Проверить покупку</Link></Button>
        </div>
        <nav className="horizon-tabs" aria-label="Основная навигация">
          {tabs.map(({ icon, label }) =>
            icon === "home" ? (
              <a key={icon} href="/" aria-label={label} aria-current="page">
                <img src={`/horizon/${icon}.svg`} alt="" />
              </a>
            ) : (
              <button key={icon} type="button" disabled aria-label={label}>
                <img src={`/horizon/${icon}.svg`} alt="" />
              </button>
            ),
          )}
        </nav>
      </div>
    </main>
  );
}
