import { Fragment, useEffect, useState } from 'react';
import classes from './Change_Filter_Frame.module.css';
import type { FrameProps } from '../registry';
import Modal_Frame_FRV, { type FilterId } from '../modals/Modal_Frame_FRV/Modal_Frame_FRV';
import { useParameters } from '../../hooks/useParameters';
import type { ParameterValues } from '../../types';

type BoxColor = 'green' | 'yellow' | 'red';

interface FilterMeta {
  id: FilterId;
  title: string;
  resourceColor: BoxColor;
}

const FILTER_META: FilterMeta[] = [
  { id: 'mech', title: 'Механический фильтр', resourceColor: 'green' },
  { id: 'coal', title: 'Угольный фильтр', resourceColor: 'yellow' },
  { id: 'membrane', title: 'Мембрана обратного осмоса', resourceColor: 'green' },
  { id: 'pump', title: 'Насос высокого давления', resourceColor: 'red' },
];

const ROW_CLASSES = [classes.rowOne, classes.rowTwo, classes.rowThree, classes.rowFour];

const colorClass = (color: BoxColor): string => {
  if (color === 'green') return classes.valueGreen;
  if (color === 'yellow') return classes.valueYellow;
  return classes.valueRed;
};

const intTextHours = (v: number | null | undefined, id: FilterId): string => {
  if (v === null || v === undefined) return 'Err';
  return id === 'pump' ? `${v} ч` : `${v} д`;
};

export default function Change_Filter_Frame({ goBack, goHome }: FrameProps) {
  const { params, update } = useParameters();
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);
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

  const handleConfirmReplacement = async (targetId: FilterId) => {
    if (params) {
      const next: ParameterValues = {
        ...params,
        filters: {
          ...params.filters,
          [targetId]: { ...params.filters[targetId], work: 0 },
        },
      };
      await update(next);
    }
    setFrvTargetId(null);
  };

  return (
    <div className={classes.changeFilterScreen}>
      <div className={classes.changeFilterCanvas}>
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

        <div className={classes.titleBar}>Замена фильтров и наработка</div>

        <div className={classes.headerRow}>
          <div className={`${classes.headerText} ${classes.headerLeft}`}>
            Выберите тип фильтра (после его замены) для сброса счётчика наработки
          </div>
          <div className={`${classes.headerText} ${classes.headerMid}`}>Наработка</div>
          <div className={`${classes.headerText} ${classes.headerRight}`}>Остаток ресурса</div>
        </div>

        {FILTER_META.map((meta, idx) => {
          const data = params?.filters[meta.id];
          return (
            <Fragment key={meta.id}>
              <button
                type="button"
                className={`${classes.filterButton} ${ROW_CLASSES[idx]}`}
                onClick={() => setFrvTargetId(meta.id)}
              >
                {meta.title}
              </button>
              <div className={`${classes.valueBox} ${ROW_CLASSES[idx]} ${classes.valueGreen}`}>
                {intTextHours(data?.work, meta.id)}
              </div>
              <div className={`${classes.resourceBox} ${ROW_CLASSES[idx]} ${colorClass(meta.resourceColor)}`}>
                {intTextHours(data?.resource, meta.id)}
              </div>
            </Fragment>
          );
        })}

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