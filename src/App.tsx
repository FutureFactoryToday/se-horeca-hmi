import { useState, useEffect, type MouseEvent } from 'react';
import classes from './App.module.css';
import './global.css';
import polygon2 from "./assets/Polygon 2.svg";
import star2 from "./assets/Star 2.svg";

import Modal_Frame from './frames/modals/Modal_Frame_TDS-1';

// Заготовка под будущий хук связи с внешним миром:
// import { useCncServer } from './hooks/useCncServer';

export default function App() {
  // TODO: заменить на useCncServer("ws://localhost:8080/ws")
  const [isConnected] = useState(false);
  const [isDeviceConnected] = useState(false);
  const [lastMessage] = useState("");

  const send = (command: string) => {
    console.log("Send command:", command);
    // TODO: отправка через WebSocket / ncserv
  };

  // Заготовки под реальные данные с датчиков / сервера
  const [gaugeOneData] = useState({
    flow: "1,3",
    ppm: 117,
    number: 1,
  });

  const [gaugeTwoData] = useState({
    flow: "0,0",
    ppm: 50,
    number: 2,
  });

  const [daysCount] = useState(97);
  const [currentTime] = useState("12:45");
  const [currentDate] = useState("22.07.2026");

  // Состояние для визуального отклика при нажатии (только уменьшение при удержании)
  const [pressed, setPressed] = useState<'gaugeTwo' | 'gaugeOne' | 'triangle' | null>(null);
  const [isLineModalOpen, setIsLineModalOpen] = useState(false);

  useEffect(() => {
    const prevent = (e: Event) => e.preventDefault();
    document.addEventListener('contextmenu', prevent);
    document.addEventListener('selectstart', prevent);
    document.addEventListener('dragstart', prevent);
    return () => {
      document.removeEventListener('contextmenu', prevent);
      document.removeEventListener('selectstart', prevent);
      document.removeEventListener('dragstart', prevent);
    };
  }, []);

  const bindPress = (
    key: 'gaugeTwo' | 'gaugeOne' | 'triangle',
    action?: () => void
  ) => ({
    onPointerDown: () => {
      setPressed(key);
    },
    onPointerUp: () => {
      setPressed(null);
      action?.();
    },
    onPointerCancel: () => setPressed(null),
    onPointerLeave: () => setPressed(null),
    onContextMenu: (e: MouseEvent<HTMLDivElement>) => e.preventDefault(),
  });

  return (
    <div className={classes.screen}>
      <div className={classes.background} />
      <div className={classes.blueCircle} />

      {/* Датчик 2 */}
      <div
        className={`${classes.gauge} ${classes.gaugeTwo} ${
          pressed === 'gaugeTwo' ? classes.gaugePressed : ''
        }`}
        role="button"
        tabIndex={0}
        {...bindPress('gaugeTwo', () => {
          console.log("Gauge 2 clicked");
          if (isConnected) send("gauge 2");
        })}
      >
        <div className={classes.gaugeFace} />
        <p className={classes.flowRateTwo}>
          <span className={classes.flowValue}>{gaugeTwoData.flow}</span>
          <span className={classes.flowSpace}>&nbsp;</span>
          <span className={classes.unit}>л/мин</span>
        </p>
        <p className={classes.ppmValueTwo}>
          <span className={classes.ppmValue}>{gaugeTwoData.ppm}</span>
          <span className={classes.unit}>ppm</span>
        </p>
        <div className={classes.gaugeNumberBackgroundTwo} />
        <div className={classes.gaugeNumberTwo}>{gaugeTwoData.number}</div>
      </div>

      {/* Датчик 1 */}
      <div
        className={`${classes.gauge} ${classes.gaugeOne} ${
          pressed === 'gaugeOne' ? classes.gaugePressed : ''
        }`}
        role="button"
        tabIndex={0}
        {...bindPress('gaugeOne', () => {
          console.log("Gauge 1 clicked");
          if (isConnected) send("gauge 1");
          setIsLineModalOpen(true);
        })}
      >
        <div className={classes.gaugeFace} />
        <p className={classes.flowRateOne}>
          <span className={classes.flowValue}>{gaugeOneData.flow}</span>
          <span className={classes.flowSpace}>&nbsp;</span>
          <span className={classes.unit}>л/мин</span>
        </p>
        <p className={classes.ppmValueOne}>
          <span className={classes.ppmValue}>{gaugeOneData.ppm}</span>
          <span className={classes.unit}>ppm</span>
        </p>
        <div className={classes.gaugeNumberBackgroundOne} />
        <div className={classes.gaugeNumberOne}>{gaugeOneData.number}</div>
      </div>

      {/* Интерактивный треугольник с надписью 97 ДНЕЙ */}
      <div
        className={`${classes.triangleButton} ${
          pressed === 'triangle' ? classes.trianglePressed : ''
        }`}
        role="button"
        tabIndex={0}
        {...bindPress('triangle', () => {
          console.log("Days/Triangle clicked");
          if (isConnected) send("days reset");
        })}
      >
        <img className={classes.polygon} alt="Polygon" src={polygon2} />
        <p className={classes.days}>
          <span className={classes.daysNumber}>{daysCount} </span>
          <span className={classes.daysLabel}>ДНЕЙ</span>
        </p>
      </div>

      <img className={classes.star} alt="Star" src={star2} />
      <div className={classes.starCenter} />

      <div className={classes.dateTime}>
        {currentTime}
        <br />
        {currentDate}
      </div>

      <div className={classes.greenBar} />
      
      {isLineModalOpen && (
        <Modal_Frame onClose={() => setIsLineModalOpen(false)} />
      )}
    </div>
  );
}