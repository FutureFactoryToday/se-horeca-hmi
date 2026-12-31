import { useEffect, useState, type JSX } from 'react';
import classes from './Main_Alg_Frame.module.css';
import type { FrameProps } from '../registry';
import { useParameters } from '../../hooks/useParameters';

const fmt = (v: number | null | undefined, digits: number): string => {
  if (v === null || v === undefined) return 'Err';
  return v.toFixed(digits).replace('.', ',');
};

const unitText = (v: number | null | undefined, digits: number, unit: string): string => {
  if (v === null || v === undefined) return 'Err';
  return `${fmt(v, digits)} ${unit}`;
};

const pad2 = (n: number): string => n.toString().padStart(2, '0');

function ValveSymbol(): JSX.Element {
  return (
    <svg className={classes.valveIcon} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M4 6 L20 20 L4 34 Z" fill="#b8b8b8" stroke="#000000" strokeWidth="2" />
      <path d="M36 6 L20 20 L36 34 Z" fill="#b8b8b8" stroke="#000000" strokeWidth="2" />
    </svg>
  );
}

export default function Main_Alg_Frame({ navigate, goBack, goHome }: FrameProps): JSX.Element {
  const { params } = useParameters();
  const [now, setNow] = useState<Date>(() => new Date());
  const [colonVisible, setColonVisible] = useState<boolean>(true);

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

  const alg = params?.main_alg;
  const pumpStatus: 'on' | 'off' = params?.main_alg.pump_status ? 'on' : 'off';
  const emkStatus: 'open' | 'closed' = params?.main_alg.emk_status ? 'open' : 'closed';

  const handleOpenChangeFilter = (source: string): void => {
    console.log(`Main_Alg: open change filter from ${source}`);
    navigate('change_filter');
  };

  return (
    <div className={classes.mainAlgScreen}>
      <div className={classes.mainAlgCanvas}>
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

        <div className={classes.titleBar}>Рабочие параметры</div>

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

        <div className={`${classes.arrowUp} ${classes.arrowInput}`} />
        <div className={`${classes.arrowRight} ${classes.arrowToPump}`} />
        <div className={`${classes.arrowRight} ${classes.arrowToBlock}`} />
        <div className={`${classes.arrowDown} ${classes.arrowConcentrate}`} />
        <div className={`${classes.arrowDown} ${classes.arrowLine1}`} />
        <div className={`${classes.arrowDown} ${classes.arrowLine2}`} />

        <div className={`${classes.pressureBox} ${classes.pressureBox1}`}>
          {unitText(alg?.dd1, 1, 'бар')}
        </div>
        <div className={`${classes.pressureBox} ${classes.pressureBox2}`}>
          {unitText(alg?.dd2, 1, 'бар')}
        </div>

        <button type="button" className={classes.diamondButton} onClick={() => handleOpenChangeFilter('diamond')} aria-label="Заменить фильтр механической очистки">
          <span className={classes.diamondLine} />
        </button>

        <button type="button" className={classes.pumpButton} onClick={() => handleOpenChangeFilter('pump')} aria-label="Заменить насос высокого давления">
          <span className={`${classes.pumpTriangle} ${pumpStatus === 'off' ? classes.pumpTriangleOff : ''}`} />
        </button>

        <button type="button" className={classes.blueBlockButton} onClick={() => handleOpenChangeFilter('membrane')} aria-label="Заменить мембрану обратного осмоса" />

        <div className={`${classes.valveWrap} ${classes.valveConcentrate}`}><ValveSymbol /></div>
        <div className={`${classes.valveWrap} ${classes.valveLine1}`}><ValveSymbol /></div>
        <div className={`${classes.valveWrap} ${classes.valveLine2}`}><ValveSymbol /></div>

        <div className={`${classes.emkSquare} ${emkStatus === 'closed' ? classes.emkSquareOff : ''}`} />

        <div className={`${classes.percentBox} ${classes.percentBox1}`}>
          {unitText(alg?.line1.valve_percent, 0, '%')}
        </div>
        <div className={`${classes.percentBox} ${classes.percentBox2}`}>
          {unitText(alg?.line2.valve_percent, 0, '%')}
        </div>

        <div className={`${classes.dataBox} ${classes.inputBox}`}>
          <div className={`${classes.dataRow} ${classes.inputRow} ${classes.rowHeader}`}>Вход</div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>{unitText(alg?.input.pressure, 1, 'бар')}</div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>{unitText(alg?.input.flow, 1, 'л/мин')}</div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>{unitText(alg?.input.daily, 0, 'л/сут')}</div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>{unitText(alg?.input.ppm, 0, 'ppm')}</div>
          <div className={`${classes.dataRow} ${classes.inputRow}`}>{unitText(alg?.input.temp, 0, 'C')}</div>
        </div>

        <div className={`${classes.dataBox} ${classes.concentrateBox}`}>
          <div className={`${classes.dataRow} ${classes.concentrateRow} ${classes.rowHeader}`}>Концентрат</div>
          <div className={`${classes.dataRow} ${classes.concentrateRow}`}>{unitText(alg?.concentrate.flow, 1, 'л/мин')}</div>
          <div className={`${classes.dataRow} ${classes.concentrateRow}`}>{unitText(alg?.concentrate.daily, 0, 'л/сут')}</div>
        </div>

        <div className={`${classes.dataBox} ${classes.lineBox} ${classes.lineBox1}`}>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.rowHeader}`}>Линия №1</div>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.lineSetRow}`}>{unitText(alg?.line1.set_ppm, 0, 'ppm')}</div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>{unitText(alg?.line1.actual_ppm, 0, 'ppm')}</div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>{unitText(alg?.line1.flow, 1, 'л/мин')}</div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>{unitText(alg?.line1.daily, 0, 'л/сут')}</div>
        </div>

        <div className={`${classes.dataBox} ${classes.lineBox} ${classes.lineBox2}`}>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.rowHeader}`}>Линия №2</div>
          <div className={`${classes.dataRow} ${classes.lineRow} ${classes.lineSetRow}`}>{unitText(alg?.line2.set_ppm, 0, 'ppm')}</div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>{unitText(alg?.line2.actual_ppm, 0, 'ppm')}</div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>{unitText(alg?.line2.flow, 1, 'л/мин')}</div>
          <div className={`${classes.dataRow} ${classes.lineRow}`}>{unitText(alg?.line2.daily, 0, 'л/сут')}</div>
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