import { useEffect, useRef, useState, type PointerEvent } from 'react';
import classes from './FRL_Frame.module.css';
import type { FrameProps } from '../registry';
import { useHistory } from '../../hooks/useHistory';

export default function FRL_Frame({ goBack, goHome }: FrameProps) {
  const { history } = useHistory();
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);

  const tableRef = useRef<HTMLDivElement>(null);
  const middleRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const scrollTopRef = useRef(0);
  const scrollHeightRef = useRef(1);
  const clientHeightRef = useRef(1);
  const dragRef = useRef<{ startY: number; startScroll: number; middleHeight: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setColonVisible((v) => !v);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const updateThumb = () => {
    const thumb = thumbRef.current;
    if (!thumb) return;
    const sh = Math.max(1, scrollHeightRef.current);
    const ch = Math.max(1, clientHeightRef.current);
    const maxScroll = Math.max(1, sh - ch);
    const thumbPercent = Math.min(100, Math.max(6, (ch / sh) * 100));
    const thumbTopPercent = (scrollTopRef.current / maxScroll) * (100 - thumbPercent);
    thumb.style.height = `${thumbPercent}%`;
    thumb.style.top = `${thumbTopPercent}%`;
  };

  const syncSizes = () => {
    const el = tableRef.current;
    if (!el) return;
    scrollHeightRef.current = el.scrollHeight;
    clientHeightRef.current = el.clientHeight;
    scrollTopRef.current = el.scrollTop;
    updateThumb();
  };

  useEffect(() => {
    const el = tableRef.current;
    if (!el) return;
    syncSizes();
    const ro = new ResizeObserver(syncSizes);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    syncSizes();
  }, [history]);

  const pad2 = (n: number) => n.toString().padStart(2, '0');
  const hours = pad2(now.getHours());
  const minutes = pad2(now.getMinutes());
  const currentDate = `${pad2(now.getDate())}.${pad2(now.getMonth() + 1)}.${now.getFullYear()}`;

  const rows = history?.filter_replacement_log ?? [];

  const onScroll = () => {
    const el = tableRef.current;
    if (!el) return;
    scrollTopRef.current = el.scrollTop;
    updateThumb();
  };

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
        <button type="button" className={classes.homeButton} onClick={goHome} aria-label="Домой">
          <svg className={classes.homeArrow} viewBox="0 0 100 100" fill="none">
            <path d="M82 50H18M18 50L46 22M18 50L46 78" stroke="#000000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <button type="button" className={classes.backButton} onClick={goBack} aria-label="Назад">
          <svg className={classes.backArrow} viewBox="0 0 100 100" fill="none">
            <path d="M50 82V18M50 18L22 46M50 18L78 46" stroke="#000000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className={classes.titleBar}>Журнал замены фильтров</div>

        <div className={classes.tableLabel}>НАРАБОТКА ФИЛЬТРА</div>

        <div className={classes.tableWrap} ref={tableRef} onScroll={onScroll}>
          <table className={classes.table}>
            <colgroup>
              <col className={classes.colDate} />
              <col className={classes.colType} />
              <col className={classes.colDays} />
              <col className={classes.colLiters} />
            </colgroup>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td className={classes.cell}>{row.date}</td>
                  <td className={classes.cell}>{row.filter_type}</td>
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
              ref={thumbRef}
              className={classes.scrollThumb}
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