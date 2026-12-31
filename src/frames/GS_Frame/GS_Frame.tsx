import { useEffect, useState } from 'react';
import classes from './GS_Frame.module.css';
import type { FrameProps } from '../registry';
import { useParameters } from '../../hooks/useParameters';

const intText = (v: number | null | undefined, suffix = ''): string => {
  if (v === null || v === undefined) return 'Err';
  return `${v}${suffix}`;
};

const numberText = (v: number | null | undefined, suffix = ''): string => {
  if (v === null || v === undefined) return 'Err';
  return `${v.toLocaleString('ru-RU')}${suffix}`;
};

const strText = (v: string | null | undefined): string => {
  if (v === null || v === undefined) return 'Err';
  return v;
};

export default function GS_Frame({ goBack, goHome }: FrameProps) {
  const { params } = useParameters();
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);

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

  const gs = params?.general_stats ?? null;

  const handleFirmwareUpdate = () => {
    console.log('GS: firmware update clicked (stub)');
  };

  return (
    <div className={classes.gsScreen}>
      <div className={classes.gsCanvas}>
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

        <div className={classes.titleBar}>Общая статистика</div>

        <div className={`${classes.infoRow} ${classes.infoRowOne}`}>
          <span className={classes.infoLabel}>Общее время работы</span>
          <span className={classes.infoValue}>{intText(gs?.total_work_hours, ' часов')}</span>
        </div>

        <div className={`${classes.infoRow} ${classes.infoRowTwo}`}>
          <span className={classes.infoLabel}>Общий объем воды</span>
          <span className={classes.infoValue}>{numberText(gs?.total_water_liters, ' л')}</span>
        </div>

        <div className={`${classes.infoRow} ${classes.infoRowThree}`}>
          <span className={classes.infoLabel}>Версия ПО</span>
          <span className={classes.infoValue}>{strText(gs?.software_version)}</span>
        </div>

        <button
          type="button"
          className={classes.firmwareButton}
          onClick={handleFirmwareUpdate}
        >
          Обновление прошивки
        </button>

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