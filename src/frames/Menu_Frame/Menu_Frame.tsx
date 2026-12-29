import { useEffect, useState } from 'react';
import classes from './Menu_Frame.module.css';
import type { FrameProps } from '../registry';

export default function Menu_Frame({ navigate, goBack, goHome }: FrameProps) {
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

  const handleScreenSettings = () => {
    console.log("Menu: Настройка главного экрана");
    navigate('style_main');
  };

  const handleFilters = () => {
    console.log("Menu: Замена фильтров и наработка");
    navigate('change_filter');
  };

  const handleWorkParams = () => {
    console.log("Menu: Рабочие параметры");
    navigate('main_alg');
  };

  const handleStats = () => {
    console.log("Menu: Статистика");
    navigate('statistics');
  };

  const handleEngineerMenu = () => {
    console.log("Menu: Инженерное меню (stub)");
  };

  return (
    <div className={classes.menuScreen}>
      <div className={classes.menuCanvas}>
        <button
          type="button"
          className={classes.homeButton}
          onClick={() => {
            console.log("Menu: Home clicked");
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
            console.log("Menu: Back clicked");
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

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonOne}`}
          onClick={handleScreenSettings}
        >
          Настройка главного экрана
        </button>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonTwo}`}
          onClick={handleFilters}
        >
          Замена фильтров и наработка
        </button>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonThree}`}
          onClick={handleWorkParams}
        >
          Рабочие параметры
        </button>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonFour}`}
          onClick={handleStats}
        >
          Статистика
        </button>

        <button
          type="button"
          className={`${classes.menuButton} ${classes.menuButtonEngineer}`}
          onClick={handleEngineerMenu}
        >
          Инженерное меню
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