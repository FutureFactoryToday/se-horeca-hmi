import { useEffect, useRef, useState, type PointerEvent } from 'react';
import classes from './FRL_Frame.module.css';
import type { FrameProps } from '../registry';

interface FilterRow {
  date: string;
  type: string;
  days: string;
  liters: string;
}

const ROWS: FilterRow[] = [
  { date: "01.07.2025", type: "Механический", days: "0 д", liters: "0 л" },
  { date: "01.07.2025", type: "Угольный", days: "0 д", liters: "0 л" },
  { date: "01.07.2025", type: "Мембрана ОО", days: "0 д", liters: "0 л" },
  { date: "21.07.2025", type: "Механический", days: "20 д", liters: "2345 л" },
  { date: "14.08.2025", type: "Механический", days: "21 д", liters: "2045 л" },
  { date: "15.09.2025", type: "Механический", days: "35 д", liters: "3120 л" },
  { date: "09.10.2025", type: "Механический", days: "56 д", liters: "4345 л" },
  { date: "09.10.2025", type: "Угольный", days: "100 д", liters: "8735 л" },
  { date: "20.11.2025", type: "Угольный", days: "130 д", liters: "9500 л" },
  { date: "05.02.2026", type: "Мембрана ОО", days: "180 д", liters: "14200 л" },
  { date: "18.04.2026", type: "Механический", days: "190 д", liters: "11000 л" },
  { date: "12.05.2026", type: "Механический", days: "215 д", liters: "12065 л" },
  { date: "12.05.2026", type: "Угольный", days: "215 д", liters: "12065 л" },
  { date: "12.05.2026", type: "Мембрана ОО", days: "315 д", liters: "20800 л" },
  { date: "02.06.2026", type: "Угольный", days: "205 д", liters: "11900 л" },
  { date: "10.08.2026", type: "Насос ВД", days: "400 д", liters: "25000 л" },
  { date: "25.10.2026", type: "Мембрана ОО", days: "350 д", liters: "22100 л" },
  { date: "01.07.2031", type: "Насос ВД", days: "2190 д", liters: "---- л" },
];

export default function FRL_Frame({ goBack, goHome }: FrameProps) {
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollHeight, setScrollHeight] = useState(1);
  const [clientHeight, setClientHeight] = useState(1);

  const tableRef = useRef<HTMLDivElement>(null);
  const middleRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; startScroll: number; middleHeight: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setColonVisible((v) => !v);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = tableRef.current;
    if (!el) return;
    const update = () => {
      setScrollHeight(el.scrollHeight);
      setClientHeight(el.clientHeight);
      setScrollTop(el.scrollTop);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad2 = (n: number) => n.toString().padStart(2, '0');
  const hours = pad2(now.getHours());
  const minutes = pad2(now.getMinutes());
  const currentDate = `${pad2(now.getDate())}.${pad2(now.getMonth() + 1)}.${now.getFullYear()}`;

  const maxScroll = Math.max(1, scrollHeight - clientHeight);
  const thumbPercent = Math.min(100, Math.max(18, (clientHeight / Math.max(1, scrollHeight)) * 100));
  const thumbTopPercent = maxScroll > 0 ? (scrollTop / maxScroll) * (100 - thumbPercent) : 0;

  const onThumbPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const table = tableRef.current;
    const middle = middleRef.current;
    if (!table || !middle) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startY: e.clientY,
      startScroll: table.scrollTop,
      middleHeight: middle.getBoundingClientRect().height,
    };
  };

  const onThumbPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const table = tableRef.current;
    if (!drag || !table) return;
    const currentMax = Math.max(1, table.scrollHeight - table.clientHeight);
    const dy = e.clientY - drag.startY;
    table.scrollTop = drag.startScroll + (dy / Math.max(1, drag.middleHeight)) * currentMax;
  };

  const onThumbPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div className={classes.frlScreen}>
      <div className={classes.frlCanvas}>
        <button
          type="button"
          className={classes.homeButton}
          onClick={() => {
            console.log("FRL: Home clicked");
            goHome();
          }}
          aria-label="Домой"
        >
          <svg className={classes.homeArrow} viewBox="0 0 100 100" fill="none">
            <path
              d="M82 50H18M18 50L46 22M18 50L46 78"
              stroke="#000000"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          className={classes.backButton}
          onClick={() => {
            console.log("FRL: Back clicked");
            goBack();
          }}
          aria-label="Назад"
        >
          <svg className={classes.backArrow} viewBox="0 0 100 100" fill="none">
            <path
              d="M50 82V18M50 18L22 46M50 18L78 46"
              stroke="#000000"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className={classes.titleBar}>Журнал замены фильтров</div>

        <div className={classes.tableLabel}>НАРАБОТКА ФИЛЬТРА</div>

        <div
          className={classes.tableWrap}
          ref={tableRef}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        >
          <table className={classes.table}>
            <colgroup>
              <col className={classes.colDate} />
              <col className={classes.colType} />
              <col className={classes.colDays} />
              <col className={classes.colLiters} />
            </colgroup>
            <tbody>
              {ROWS.map((row, idx) => (
                <tr key={idx}>
                  <td className={classes.cell}>{row.date}</td>
                  <td className={classes.cell}>{row.type}</td>
                  <td className={classes.cell}>{row.days}</td>
                  <td className={classes.cell}>{row.liters}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={classes.scrollbarTrack}>
          <button
            type="button"
            className={classes.scrollArrowBtn}
            onClick={() => {
              if (tableRef.current) tableRef.current.scrollTop -= 120;
            }}
            aria-label="Вверх"
          >
            <span className={classes.scrollArrowUp} />
          </button>

          <div className={classes.scrollMiddle} ref={middleRef}>
            <div
              className={classes.scrollThumb}
              style={{
                height: `${thumbPercent}%`,
                top: `${thumbTopPercent}%`,
              }}
              onPointerDown={onThumbPointerDown}
              onPointerMove={onThumbPointerMove}
              onPointerUp={onThumbPointerUp}
              onPointerCancel={onThumbPointerUp}
            />
          </div>

          <button
            type="button"
            className={classes.scrollArrowBtn}
            onClick={() => {
              if (tableRef.current) tableRef.current.scrollTop += 120;
            }}
            aria-label="Вниз"
          >
            <span className={classes.scrollArrowDown} />
          </button>
        </div>

        <div className={classes.dateTime}>
          <div>
            {hours}
            <span style={{ opacity: colonVisible ? 1 : 0 }}>:</span>
            {minutes}
          </div>
          <div>{currentDate}</div>
        </div>
      </div>
    </div>
  );
}