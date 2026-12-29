import { meetingsLabel, monthReport } from "../lib/stats.ts";
import { shiftMonth } from "../lib/time.ts";

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pl-PL", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

const alsoTied = (ties: number) => (ties > 0 ? `, remis z ${ties} ${ties === 1 ? "inną" : "innymi"}` : "");

type Props = {
  meetings: string[];
  month: string;
  first: string;
  last: string;
  onMonth: (month: string) => void;
};

export default function MonthlyReport({ meetings, month, first, last, onMonth }: Props) {
  const report = monthReport(meetings, month);
  return (
    <section className="module" aria-labelledby="report-title">
      <div className="report-head">
        <h2 id="report-title">Raport miesięczny</h2>
        <div className="month-nav">
          <button type="button" className="call" disabled={month <= first} onClick={() => onMonth(shiftMonth(month, -1))} aria-label="Poprzedni miesiąc">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3 5 10l8 7z" /></svg>
          </button>
          <p className="month" aria-live="polite">{format(`${month}-01`, { month: "long", year: "numeric" })}</p>
          <button type="button" className="call" disabled={month >= last} onClick={() => onMonth(shiftMonth(month, 1))} aria-label="Następny miesiąc">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 3 8 7-8 7z" /></svg>
          </button>
        </div>
      </div>
      {report ? (
        <>
          <dl className="facts">
            <div>
              <dt>Liczba spotkań</dt>
              <dd>{report.total}</dd>
            </div>
            <div>
              <dt>Najgorszy dzień</dt>
              <dd>{format(report.worstDay.value, { day: "numeric", month: "long" })}</dd>
              <dd className="note">
                {format(report.worstDay.value, { weekday: "long" })}, {meetingsLabel(report.worstDay.count)}
                {alsoTied(report.worstDay.ties)}
              </dd>
            </div>
            <div>
              <dt>Najgorsza godzina</dt>
              <dd>{report.worstHour.value}:00</dd>
              <dd className="note">
                {meetingsLabel(report.worstHour.count)}
                {alsoTied(report.worstHour.ties)}
              </dd>
            </div>
          </dl>
          <p className="advice"><strong>Zalecenie</strong> {report.advice}</p>
        </>
      ) : (
        <p className="advice">W tym miesiącu nie ma zapisanych spotkań.</p>
      )}
    </section>
  );
}
