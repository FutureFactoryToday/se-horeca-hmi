import { useState, useEffect, useRef, type MouseEvent } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import classes from './App.module.css';
import './global.css';
import polygon2 from './assets/Polygon 2.svg';
import star2 from './assets/Star 2.svg';

import Modal_Frame_TDS_1 from './frames/modals/Modal_Frame_TDS-1/Modal_Frame_TDS-1';
import Modal_Frame_TDS_2 from './frames/modals/Modal_Frame_TDS-2/Modal_Frame_TDS-2';
import { FRAMES, type FrameName, type MainScreenStyle } from './frames/registry';
import type { ParameterValues } from './types';

const flowText = (v: number | null | undefined): string => {
  if (v === null || v === undefined) return 'Err';
  return v.toFixed(1).replace('.', ',');
};

const intText = (v: number | null | undefined): string => {
  if (v === null || v === undefined) return 'Err';
  return String(v);
};

export default function App() {
  const [isConnected] = useState(false);
  const [isDeviceConnected] = useState(false);
  const [lastMessage] = useState('');

  const send = (command: string) => {
    const data = Array.from(new TextEncoder().encode(command));
    invoke('serial_send', { data }).catch((e) => {
      console.error('serial_send failed:', e);
    });
  };

  const [params, setParams] = useState<ParameterValues | null>(null);

  useEffect(() => {
    invoke<ParameterValues>('get_current_values')
      .then(setParams)
      .catch((e) => console.error('get_current_values:', e));
  }, []);

  useEffect(() => {
    let unlisten: (() => void) | null = null;
    listen<ParameterValues>('parameters-changed', (event) => {
      setParams(event.payload);
    }).then((f) => {
      unlisten = f;
    });
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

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

  const [pressed, setPressed] = useState<'gaugeTwo' | 'gaugeOne' | 'triangle' | 'star' | null>(null);

  const [isTds1ModalOpen, setIsTds1ModalOpen] = useState(false);
  const [isTds2ModalOpen, setIsTds2ModalOpen] = useState(false);

  const [activeFrame, setActiveFrame] = useState<FrameName | null>(null);
  const historyRef = useRef<FrameName[]>([]);

  const [mainStyle, setMainStyle] = useState<MainScreenStyle>('modern');

  const navigate = (frame: FrameName) => {
    if (activeFrame) historyRef.current.push(activeFrame);
    setActiveFrame(frame);
  };

  const goBack = () => {
    const prev = historyRef.current.pop() ?? null;
    setActiveFrame(prev);
  };

  const goHome = () => {
    historyRef.current = [];
    setActiveFrame(null);
    setIsTds1ModalOpen(false);
    setIsTds2ModalOpen(false);
  };

  const ActiveFrame = activeFrame ? FRAMES[activeFrame] : null;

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

  const bindPress = (key: 'gaugeTwo' | 'gaugeOne' | 'triangle' | 'star') => ({
    onPointerDown: () => setPressed(key),
    onPointerUp: () => setPressed(null),
    onPointerCancel: () => setPressed(null),
    onPointerLeave: () => setPressed(null),
    onContextMenu: (e: MouseEvent<HTMLDivElement>) => e.preventDefault(),
  });

  const backgroundStyle =
    mainStyle === 'modern'
      ? '#000000'
      : mainStyle === 'light'
      ? '#ffffff'
      : '#e6f7d9';

  const lightScreenStyle =
    mainStyle === 'light' ? '#ffffff' : '#e6f7d9';

  return (
    <div className={classes.screen}>
      <div className={classes.background} style={{ backgroundColor: backgroundStyle }} />

      {mainStyle === 'modern' ? (
        <>
          <div className={classes.blueCircle} />

          {/* Датчик 2 */}
          <div
            className={`${classes.gauge} ${classes.gaugeTwo} ${
              pressed === 'gaugeTwo' ? classes.gaugePressed : ''
            }`}
            role="button"
            tabIndex={0}
            {...bindPress('gaugeTwo')}
            onClick={() => {
              console.log('Gauge 2 clicked');
              if (isConnected) send('gauge 2');
              setIsTds1ModalOpen(false);
              setIsTds2ModalOpen(true);
            }}
          >
            <div className={classes.gaugeFace} />
            <p className={classes.flowRateTwo}>
              <span className={classes.flowValue}>{flowText(params?.gauge_two.flow)}</span>
              <span className={classes.flowSpace}>&nbsp;</span>
              <span className={classes.unit}>л/мин</span>
            </p>
            <p className={classes.ppmValueTwo}>
              <span className={classes.ppmValue}>{intText(params?.gauge_two.ppm)}</span>
              <span className={classes.unit}>ppm</span>
            </p>
            <div className={classes.gaugeNumberBackgroundTwo} />
            <div className={classes.gaugeNumberTwo}>{intText(params?.gauge_two.number)}</div>
          </div>

          {/* Датчик 1 */}
          <div
            className={`${classes.gauge} ${classes.gaugeOne} ${
              pressed === 'gaugeOne' ? classes.gaugePressed : ''
            }`}
            role="button"
            tabIndex={0}
            {...bindPress('gaugeOne')}
            onClick={() => {
              console.log('Gauge 1 clicked');
              if (isConnected) send('gauge 1');
              setIsTds2ModalOpen(false);
              setIsTds1ModalOpen(true);
            }}
          >
            <div className={classes.gaugeFace} />
            <p className={classes.flowRateOne}>
              <span className={classes.flowValue}>{flowText(params?.gauge_one.flow)}</span>
              <span className={classes.flowSpace}>&nbsp;</span>
              <span className={classes.unit}>л/мин</span>
            </p>
            <p className={classes.ppmValueOne}>
              <span className={classes.ppmValue}>{intText(params?.gauge_one.ppm)}</span>
              <span className={classes.unit}>ppm</span>
            </p>
            <div className={classes.gaugeNumberBackgroundOne} />
            <div className={classes.gaugeNumberOne}>{intText(params?.gauge_one.number)}</div>
          </div>

          {/* Треугольник 97 ДНЕЙ */}
          <div
            className={`${classes.triangleButton} ${
              pressed === 'triangle' ? classes.trianglePressed : ''
            }`}
            role="button"
            tabIndex={0}
            {...bindPress('triangle')}
            onClick={() => {
              console.log('Days/Triangle clicked');
              if (isConnected) send('days reset');
            }}
          >
            <img className={classes.polygon} alt="Polygon" src={polygon2} />
            <p className={classes.days}>
              <span className={classes.daysNumber}>{intText(params?.days_count)} </span>
              <span className={classes.daysLabel}>ДНЕЙ</span>
            </p>
          </div>

          <div
            className={`${classes.starButton} ${
              pressed === 'star' ? classes.starPressed : ''
            }`}
            role="button"
            tabIndex={0}
            {...bindPress('star')}
            onClick={() => {
              console.log('Star clicked');
              if (isConnected) send('menu');
              navigate('menu');
            }}
          >
            <img className={classes.star} alt="Star" src={star2} />
            <div className={classes.starCenter} />
          </div>

          <div className={classes.greenBar} />
        </>
      ) : (
        <div className={classes.lightScreen} style={{ backgroundColor: lightScreenStyle }}>
          <div className={classes.lightCardsRow}>
            <div
              className={classes.lightCard}
              role="button"
              tabIndex={0}
              onClick={() => {
                setIsTds2ModalOpen(false);
                setIsTds1ModalOpen(true);
              }}
            >
              <div className={classes.lightCardHeader}>
                <span>1</span>
                <span>{flowText(params?.gauge_one.flow)} л/мин</span>
              </div>
              <div className={classes.lightPpmBox}>{intText(params?.gauge_one.ppm)} ppm</div>
              <div className={classes.lightPpmActual}>{intText(params?.gauge_one.ppm)} ppm</div>
            </div>

            <div
              className={classes.lightCard}
              role="button"
              tabIndex={0}
              onClick={() => {
                setIsTds1ModalOpen(false);
                setIsTds2ModalOpen(true);
              }}
            >
              <div className={classes.lightCardHeader}>
                <span>2</span>
                <span>{flowText(params?.gauge_two.flow)} л/мин</span>
              </div>
              <div className={classes.lightPpmBox}>{intText(params?.gauge_two.ppm)} ppm</div>
              <div className={classes.lightPpmActual}>{intText(params?.gauge_two.ppm)} ppm</div>
            </div>
          </div>

          <div className={classes.lightReplaceBox}>
            <div>ДО ЗАМЕНЫ:</div>
            <div>2340 л</div>
            <div>17 ДНЕЙ</div>
          </div>

          <button
            type="button"
            className={classes.lightGearButton}
            onClick={() => {
              console.log('Light screen gear clicked');
              navigate('menu');
            }}
            aria-label="Меню"
          >
            ⚙
          </button>
        </div>
      )}

      <div
        className={classes.dateTime}
        style={{ color: mainStyle === 'modern' ? '#ff0505' : '#000000' }}
      >
        <div>
          {hours}
          <span style={{ opacity: colonVisible ? 1 : 0 }}>:</span>
          {minutes}
        </div>
        <div>{currentDate}</div>
      </div>

      {isTds1ModalOpen && (
        <Modal_Frame_TDS_1 onClose={() => setIsTds1ModalOpen(false)} />
      )}

      {isTds2ModalOpen && (
        <Modal_Frame_TDS_2 onClose={() => setIsTds2ModalOpen(false)} />
      )}

      {ActiveFrame && (
        <ActiveFrame
          navigate={navigate}
          goBack={goBack}
          goHome={goHome}
          mainStyle={mainStyle}
          setMainStyle={setMainStyle}
        />
      )}
    </div>
  );
}