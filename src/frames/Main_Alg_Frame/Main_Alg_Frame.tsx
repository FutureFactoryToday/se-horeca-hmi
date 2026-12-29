import { useEffect, useState } from 'react';
import type { JSX } from 'react';
import classes from './Main_Alg_Frame.module.css';
import type { FrameProps } from '../registry';

type PumpStatus = 'on' | 'off';
type EmkStatus = 'open' | 'closed';

interface MainAlgData {
  dd1: string;
  dd2: string;
  pumpStatus: PumpStatus;
  emkStatus: EmkStatus;
  input: {
    pressure: string;
    flow: string;
    daily: string;
    ppm: string;
    temp: string;
  };
  concentrate: {
    flow: string;
    daily: string;
  };
  line1: {
    setPpm: string;
    actualPpm: string;
    flow: string;
    daily: string;
    valvePercent: string;
  };
  line2: {
    setPpm: string;
    actualPpm: string;
    flow: string;
    daily: string;
    valvePercent: string;
  };
}

// TODO: заменить на данные из useCncServer / внешнего источника
const INITIAL_MAIN_ALG_DATA: MainAlgData = {
  dd1: '1.7 бар',
  dd2: '6.8 бар',
  pumpStatus: 'on',
  emkStatus: 'open',
  input: {
    pressure: '1.9 бар',
    flow: '3.7 л/мин',
    daily: '3340 л/сут',
    ppm: '270 ppm',
    temp: '18 C',
  },
  concentrate: {
    flow: '1.1 л/мин',
    daily: '840 л/сут',
  },
  line1: {
    setPpm: '50 ppm',
    actualPpm: '47 ppm',
    flow: '1.1 л/мин',
    daily: '240 л/сут',
    valvePercent: '10%',
  },
  line2: {
    setPpm: '120 ppm',
    actualPpm: '122 ppm',
    flow: '1.5 л/мин',
    daily: '383 л/сут',
    valvePercent: '22%',
  },
};

const pad2 = (n: number): string => n.toString().padStart(2, '0');

function ValveSymbol(): JSX.Element {
  return (
    <svg className={classes.valveIcon} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M4 6 L20 20 L4 34 Z"
        fill="#b8b8b8"
        stroke="#000000"
        strokeWidth="2"
      />
      <path
        d="M36 6 L20 20 L36 34 Z"
        fill="#b8b8b8"
        stroke="#000000"
        strokeWidth="2"
      />
    </svg>
  );
}

export default function Main_Alg_Frame({
  navigate,
  goBack,
  goHome,
}: FrameProps): JSX.Element {
  const [now, setNow] = useState<Date>(() => new Date());
  const [colonVisible, setColonVisible] = useState<boolean>(true);
  const [data] = useState<MainAlgData>(INITIAL_MAIN_ALG_DATA);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setColonVisible((v) => !v);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = pad2(now.getHours());
  const minutes = pad2(now.getMinutes());
  const currentDate = `${pad2(now.getDate())}.${pad2(now.getMonth() + 1)}.${now.getFullYear()}`;

  const handleOpenChangeFilter = (source: string): void => {
    console.log(`Main_Alg: open change filter from ${source}`);
    navigate('change_filter');
  };

  return (
    <div className={classes.mainAlgScreen}>
      <div className={classes.mainAlgCanvas}>
        <button
          type="button"
          className={classes.homeButton}
          onClick={() => {
            console.log('Main_Alg: Home clicked');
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
            console.log('Main_Alg: Back clicked');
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

        <div className={classes.titleBar}>Рабочие параметры</div>

        {/* Трубы */}
        <div className={`${classes.pipeV} ${classes.pipeInputToDiamond}`} />
        <div className={`${classes.pipeV} ${classes.pipeDiamondTop}`} />
        <div className={`${classes.pipeH} ${classes.pipeDiamondToPump}`} />
        <div className={`${classes.pipeH} ${classes.pipePumpToBlock}`} />
        <div className={`${classes.pipeV} ${classes.pipeBlockToValve}`} />
        <div className={`${classes.pipeV} ${classes.pipeValveToConcentrate}`} />
        <div className={`${classes.pipeH} ${classes.pipeBlockToBranches}`} />
        <div className={`${classes.pipeV} ${classes.pipeBranch1Top}`} />
        <div className={`${classes.pipeV} ${classes.pipeBranch1Bottom}`} />
        <div className={`${classes.pipeV} ${classes.pipeBranch2Top}`} />
        <div className={`${classes.pipeV} ${classes.pipeBranch2Bottom}`} />

        {/* Стрелки направлений */}
        <div className={`${classes.arrowUp} ${classes.arrowInput}`} />
        <div className={`${classes.arrowRight} ${classes.arrowToPump}`} />
        <div className={`${classes.arrowRight} ${classes.arrowToBlock}`} />
        <div className={`${classes.arrowDown} ${classes.arrowConcentrate}`} />
        <div className={`${classes.arrowDown} ${classes.arrowLine1}`} />
        <div className={`${classes.arrowDown} ${classes.arrowLine2}`} />

        {/* ДД1 / ДД2 */}
        <div className={`${classes.pressureBox} ${classes.pressureBox1}`}>
          {data.dd1}
        </div>
        <div className={`${classes.pressureBox} ${classes.pressureBox2}`}>
          {data.dd2}
        </div>

        {/* Пиктограммы, ведущие в Change_Filter_Frame */}
        <button
          type="button"
          className={classes.diamondButton}
          onClick={() => handleOpenChangeFilter('diamond')}
          aria-label="Заменить фильтр механической очистки"
        >
          <span className={classes.diamondLine} />
        </button>

        <button
          type="button"
          className={classes.pumpButton}
          onClick={() => handleOpenChangeFilter('pump')}
          aria-label="Заменить насос высокого давления"
        >
          <span
            className={`${classes.pumpTriangle} ${
              data.pumpStatus === 'off' ? classes.pumpTriangleOff : ''
            }`}
          />
        </button>

        <button
          type="button"
          className={classes.blueBlockButton}
          onClick={() => handleOpenChangeFilter('membrane')}
          aria-label="Заменить мембрану обратного осмоса"
        />

        {/* Клапаны */}
        <div className={`${classes.valveWrap} ${classes.valveConcentrate}`}>
          <ValveSymbol />
        </div>
        <div className={`${classes.valveWrap} ${classes.valveLine1}`}>
          <ValveSymbol />
        </div>
        <div className={`${classes.valveWrap} ${classes.valveLine2}`}>
          <ValveSymbol />
        </div>

        {/* Статус ЭМК2 */}
        <div
          className={`${classes.emkSquare} ${
            data.emkStatus === 'closed' ? classes.emkSquareOff : ''
          }`}
        />

        {/* Проценты клапанов */}
        <div className={`${classes.percentBox} ${classes.percentBox1}`}>
          {data.line1.valvePercent}
        </div>
        <div className={`${classes.percentBox} ${classes.percentBox2}`}>
          {data.line2.valvePercent}
        </div>

        {/* Вход */}
        <div className={`${classes.dataBox} ${classes.inputBox}`}>
          <div className={`${classes.dataRow} ${classes.inputRow} ${classes.rowHeader}`}>
            Вход
          </div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>
            {data.input.pressure}
          </div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>
            {data.input.flow}
          </div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>
            {data.input.daily}
          </div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>
            {data.input.ppm}
          </div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>
            {data.input.temp}
          </div>
        </div>

        {/* Концентрат */}
        <div className={`${classes.dataBox} ${classes.concentrateBox}`}>
          <div className={`${classes.dataRow} ${classes.concentrateRow} ${classes.rowHeader}`}>
            Концентрат
          </div>
          <div className={`${classes.dataRow} ${classes.concentrateRow}`}>
            {data.concentrate.flow}
          </div>
          <div className={`${classes.dataRow} ${classes.concentrateRow}`}>
            {data.concentrate.daily}
          </div>
        </div>

        {/* Линия №1 */}
        <div className={`${classes.dataBox} ${classes.lineBox} ${classes.lineBox1}`}>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.rowHeader}`}>
            Линия №1
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.lineSetRow}`}>
            {data.line1.setPpm}
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>
            {data.line1.actualPpm}
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>
            {data.line1.flow}
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>
            {data.line1.daily}
          </div>
        </div>

        {/* Линия №2 */}
        <div className={`${classes.dataBox} ${classes.lineBox} ${classes.lineBox2}`}>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.rowHeader}`}>
            Линия №2
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.lineSetRow}`}>
            {data.line2.setPpm}
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>
            {data.line2.actualPpm}
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>
            {data.line2.flow}
          </div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>
            {data.line2.daily}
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
      </div>
    </div>
  );
}