import { useEffect, useRef, useState, type PointerEvent } from 'react';
import classes from './OPS_Frame.module.css';
import type { FrameProps } from '../registry';
import { useHistory } from '../../hooks/useHistory';

export default function OPS_Frame({ goBack, goHome }: FrameProps) {
  const { history } = useHistory();
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);

  const tableRef = useRef<HTMLDivElement>(null);
  const middleRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const scrollLeftRef = useRef(0);
  const scrollWidthRef = useRef(1);
  const clientWidthRef = useRef(1);
  const dragRef = useRef<{ startX: number; startScroll: number; middleWidth: number } | null>(null);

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
    const sw = Math.max(1, scrollWidthRef.current);
    const cw = Math.max(1, clientWidthRef.current);
    const maxScroll = Math.max(1, sw - cw);
    const thumbPercent = Math.min(100, Math.max(8, (cw / sw) * 100));
    const thumbLeftPercent = (scrollLeftRef.current / maxScroll) * (100 - thumbPercent);
    thumb.style.width = `${thumbPercent}%`;
    thumb.style.left = `${thumbLeftPercent}%`;
  };

  const syncSizes = () => {
    const el = tableRef.current;
    if (!el) return;
    scrollWidthRef.current = el.scrollWidth;
    clientWidthRef.current = el.clientWidth;
    scrollLeftRef.current = el.scrollLeft;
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

  const stats = history?.ops_stats ?? null;
  const parameters = stats?.parameters ?? [];
  const columns = stats?.columns ?? [];

  const onScroll = () => {
    const el = tableRef.current;
    if (!el) return;
    scrollLeftRef.current = el.scrollLeft;
    updateThumb();
  };

  const onThumbPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const table = tableRef.current;
    const middle = middleRef.current;
    if (!table || !middle) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startScroll: table.scrollLeft,
      middleWidth: middle.getBoundingClientRect().width,
    };
  };

  const onThumbPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const table = tableRef.current;
    if (!drag || !table) return;
    const currentMax = Math.max(1, table.scrollWidth - table.clientWidth);
    const dx = e.clientX - drag.startX;
    table.scrollLeft = drag.startScroll + (dx / Math.max(1, drag.middleWidth)) * currentMax;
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
    <div className={classes.opsScreen}>
      <div className={classes.opsCanvas}>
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

        <div className={classes.titleBar}>Статистика рабочих параметров</div>

        <div className={classes.subtitle}>Статистика рабочих параметров (мин-макс) за сутки</div>

        <div className={classes.tableWrap} ref={tableRef} onScroll={onScroll}>
          <table className={classes.table}>
            <thead>
              <tr>
                <th className={`${classes.headerCell} ${classes.headerCellName}`}>Дата</th>
                {columns.map((col, idx) => (
                  <th key={idx} className={classes.headerCell}>{col.date}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parameters.map((paramName, rowIdx) => (
                <tr key={rowIdx}>
                  <td className={`${classes.cell} ${classes.cellName}`}>{paramName}</td>
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} className={classes.cell}>
                      {col.values[rowIdx] ?? ''}
                    </td>
                  ))}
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
              if (tableRef.current) tableRef.current.scrollLeft -= 160;
            }}
            aria-label="Влево"
          >
            <span className={classes.scrollArrowLeft} />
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
              if (tableRef.current) tableRef.current.scrollLeft += 160;
            }}
            aria-label="Вправо"
          >
            <span className={classes.scrollArrowRight} />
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