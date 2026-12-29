import { Fragment, useEffect, useState } from 'react';
import classes from './Change_Filter_Frame.module.css';
import type { FrameProps } from '../registry';
import Modal_Frame_FRV, { type FilterId } from '../modals/Modal_Frame_FRV/Modal_Frame_FRV';

type BoxColor = 'green' | 'yellow' | 'red';

interface FilterRow {
  id: FilterId;
  title: string;
  work: string;
  workColor: BoxColor;
  resource: string;
  resourceColor: BoxColor;
}

const INITIAL_FILTERS: FilterRow[] = [
  {
    id: 'mech',
    title: 'Механический фильтр',
    work: '60 д',
    workColor: 'green',
    resource: '120 д',
    resourceColor: 'green',
  },
  {
    id: 'coal',
    title: 'Угольный фильтр',
    work: '155 д',
    workColor: 'green',
    resource: '25 д',
    resourceColor: 'yellow',
  },
  {
    id: 'membrane',
    title: 'Мембрана обратного осмоса',
    work: '300 д',
    workColor: 'green',
    resource: '60 д',
    resourceColor: 'green',
  },
  {
    id: 'pump',
    title: 'Насос высокого давления',
    work: '1370 ч',
    workColor: 'green',
    resource: '0000 ч',
    resourceColor: 'red',
  },
];

const ROW_CLASSES = [
  classes.rowOne,
  classes.rowTwo,
  classes.rowThree,
  classes.rowFour,
];

const colorClass = (color: BoxColor) => {
  if (color === 'green') return classes.valueGreen;
  if (color === 'yellow') return classes.valueYellow;
  return classes.valueRed;
};

export default function Change_Filter_Frame({ goBack, goHome }: FrameProps) {
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);
  const [filters, setFilters] = useState<FilterRow[]>(INITIAL_FILTERS);
  const [frvTargetId, setFrvTargetId] = useState<FilterId | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setColonVisible((v) => !v);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pad2 = (n: number) => n.toString().padStart(2, '0');
  const hours = pad2(now.getHours());
  const minutes = pad2(now.getMinutes());
  const currentDate = `${pad2(now.getDate())}.${pad2(now.getMonth() + 1)}.${now.getFullYear()}`;

  const handleConfirmReplacement = (targetId: FilterId) => {
    console.log("Change_Filter: reset counter & log replacement (stub):", targetId);
    setFilters((prev) =>
      prev.map((row) =>
        row.id === targetId
          ? { ...row, work: '0 д', workColor: 'green' }
          : row
      )
    );
    setFrvTargetId(null);
  };

  return (
    <div className={classes.changeFilterScreen}>
      <div className={classes.changeFilterCanvas}>
        <button
          type="button"
          className={classes.homeButton}
          onClick={() => {
            console.log("Change_Filter: Home clicked");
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
            console.log("Change_Filter: Back clicked");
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

        <div className={classes.titleBar}>Замена фильтров и наработка</div>

        <div className={classes.headerRow}>
          <div className={`${classes.headerText} ${classes.headerLeft}`}>
            Выберите тип фильтра (после его замены) для сброса счётчика наработки
          </div>
          <div className={`${classes.headerText} ${classes.headerMid}`}>
            Наработка
          </div>
          <div className={`${classes.headerText} ${classes.headerRight}`}>
            Остаток ресурса
          </div>
        </div>

        {filters.map((row, idx) => (
          <Fragment key={row.id}>
            <button
              type="button"
              className={`${classes.filterButton} ${ROW_CLASSES[idx]}`}
              onClick={() => setFrvTargetId(row.id)}
            >
              {row.title}
            </button>

            <div
              className={`${classes.valueBox} ${ROW_CLASSES[idx]} ${colorClass(row.workColor)}`}
            >
              {row.work}
            </div>

            <div
              className={`${classes.resourceBox} ${ROW_CLASSES[idx]} ${colorClass(row.resourceColor)}`}
            >
              {row.resource}
            </div>
          </Fragment>
        ))}

        <div className={classes.dateTime}>
          <div>
            {hours}
            <span style={{ opacity: colonVisible ? 1 : 0 }}>:</span>
            {minutes}
          </div>
          <div>{currentDate}</div>
        </div>

        {frvTargetId && (
          <Modal_Frame_FRV
            filterId={frvTargetId}
            onConfirm={() => handleConfirmReplacement(frvTargetId)}
            onClose={() => setFrvTargetId(null)}
          />
        )}
      </div>
    </div>
  );
}