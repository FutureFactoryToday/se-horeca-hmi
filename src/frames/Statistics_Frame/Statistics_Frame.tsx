import { useEffect, useState } from 'react';
import classes from './Statistics_Frame.module.css';
import type { FrameProps } from '../registry';

export default function Statistics_Frame({ navigate, goBack, goHome }: FrameProps) {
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

  return (
    <div className={classes.statisticsScreen}>
      <div className={classes.statisticsCanvas}>
        <button
          type="button"
          className={classes.homeButton}
          onClick={() => {
            console.log("Statistics: Home clicked");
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
            console.log("Statistics: Back clicked");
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

        <div className={classes.titleBar}>Статистика</div>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonOne}`}
          onClick={() => {
            console.log("Statistics: Журнал замены фильтров");
            navigate('frl');
          }}
        >
          Журнал замены фильтров
        </button>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonTwo}`}
          onClick={() => console.log("Statistics: Журнал аварий (stub)")}
        >
          Журнал аварий
        </button>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonThree}`}
          onClick={() => console.log("Statistics: Статистика рабочих парам-ов (stub)")}
        >
          Статистика рабочих парам-ов
        </button>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonFour}`}
          onClick={() => console.log("Statistics: Общая статистика (stub)")}
        >
          Общая статистика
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