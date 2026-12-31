import { useEffect, useState } from 'react';
import classes from './Style_Main_Frame.module.css';
import type { FrameProps } from '../registry';
import Digital_Keyboard_Frame from '../modals/Digital_Keyboard_Frame/Digital_Keyboard_Frame';
import { useParameters } from '../../hooks/useParameters';

const intText = (v: number | null | undefined): string =>
  v === null || v === undefined ? 'Err' : String(v);

export default function Style_Main_Frame({
  goBack,
  goHome,
  mainStyle,
  setMainStyle,
}: FrameProps) {
  const { params, update } = useParameters();
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);
  const [keyboardTarget, setKeyboardTarget] = useState<'brightness' | 'sleep' | null>(null);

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

  const brightness = params?.brightness ?? null;
  const sleepTimeout = params?.sleep_timeout ?? null;
  const sleepEnabled = params?.sleep_enabled ?? null;

  const applyBrightness = async (v: string) => {
    if (params) await update({ ...params, brightness: Number(v) });
    setKeyboardTarget(null);
  };

  const applySleepTimeout = async (v: string) => {
    if (params) await update({ ...params, sleep_timeout: Number(v) });
    setKeyboardTarget(null);
  };

  const toggleSleep = async () => {
    if (!params) return;
    await update({ ...params, sleep_enabled: !params.sleep_enabled });
  };

  return (
    <div className={classes.styleMainScreen}>
      <div className={classes.styleMainCanvas}>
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

        <div className={classes.titleBar}>Настройка главного экрана</div>

        <div className={classes.previewsRow}>
          <div className={classes.styleItem} role="button" tabIndex={0} onClick={() => setMainStyle('modern')}>
            <div className={classes.styleLabel}>МОДЕРН</div>
            <div className={`${classes.previewBox} ${mainStyle === 'modern' ? classes.previewSelected : ''}`}>
              <div className={classes.previewModern}>
                <div className={classes.previewBlueCircle} />
                <div className={classes.previewGaugeOne} />
                <div className={classes.previewGaugeTwo} />
                <div className={classes.previewTriangle} />
                <div className={classes.previewStar} />
                <div className={classes.previewDate}>14:40<br />12.08.2026</div>
              </div>
            </div>
          </div>

          <div className={classes.styleItem} role="button" tabIndex={0} onClick={() => setMainStyle('light')}>
            <div className={classes.styleLabel}>Светлый</div>
            <div className={`${classes.previewBox} ${mainStyle === 'light' ? classes.previewSelected : ''}`}>
              <div className={classes.previewLight} style={{ backgroundColor: '#ffffff' }}>
                <div className={classes.previewLightCards}>
                  <div className={classes.previewLightCard}><div className={classes.previewLightCardBlack} /></div>
                  <div className={classes.previewLightCard}><div className={classes.previewLightCardBlack} /></div>
                </div>
                <div className={classes.previewLightBox} />
                <div className={classes.previewLightGear} />
                <div className={classes.previewLightDate}>14:40<br />12.08.2026</div>
              </div>
            </div>
          </div>

          <div className={classes.styleItem} role="button" tabIndex={0} onClick={() => setMainStyle('screen3')}>
            <div className={classes.styleLabel}>Экран №3</div>
            <div className={`${classes.previewBox} ${mainStyle === 'screen3' ? classes.previewSelected : ''}`}>
              <div className={classes.previewLight} style={{ backgroundColor: '#e6f7d9' }}>
                <div className={classes.previewLightCards}>
                  <div className={classes.previewLightCard}><div className={classes.previewLightCardBlack} /></div>
                  <div className={classes.previewLightCard}><div className={classes.previewLightCardBlack} /></div>
                </div>
                <div className={classes.previewLightBox} />
                <div className={classes.previewLightGear} />
                <div className={classes.previewLightDate}>14:40<br />12.08.2026</div>
              </div>
            </div>
          </div>
        </div>

        <div className={classes.controls}>
          <div className={classes.controlRow}>
            <span className={classes.controlLabel}>Яркость экрана, %</span>
            <button type="button" className={classes.valueBox} onClick={() => setKeyboardTarget('brightness')}>
              {intText(brightness)}
            </button>
          </div>

          <div className={classes.controlRow}>
            <button type="button" className={classes.checkBox} onClick={toggleSleep} aria-label="Гасить экран">
              {sleepEnabled === null ? 'Err' : sleepEnabled ? 'V' : ''}
            </button>
            <span className={classes.controlLabel}>Гасить экран через, сек</span>
            <button type="button" className={classes.valueBox} onClick={() => setKeyboardTarget('sleep')}>
              {intText(sleepTimeout)}
            </button>
          </div>
        </div>

        <div className={classes.dateTime}>
          <div>
            {hours}
            <span style={{ opacity: colonVisible ? 1 : 0 }}>:</span>
            {minutes}
          </div>
          <div>{currentDate}</div>
        </div>

        {keyboardTarget === 'brightness' && (
          <Digital_Keyboard_Frame
            placeholder="(от 50 до 100)"
            validate={(v) => {
              const n = Number(v);
              return v.length > 0 && Number.isFinite(n) && n >= 50 && n <= 100;
            }}
            onSubmit={applyBrightness}
            onClose={() => setKeyboardTarget(null)}
          />
        )}

        {keyboardTarget === 'sleep' && (
          <Digital_Keyboard_Frame
            placeholder="(от 15 до 120)"
            validate={(v) => {
              const n = Number(v);
              return v.length > 0 && Number.isFinite(n) && n >= 15 && n <= 120;
            }}
            onSubmit={applySleepTimeout}
            onClose={() => setKeyboardTarget(null)}
          />
        )}
      </div>
    </div>
  );
}