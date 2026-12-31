import classes from './Modal_Frame_TDS-1.module.css';
import { useParameters } from '../../../hooks/useParameters';

export interface ModalFrameTDS1Props {
  onClose?: () => void;
}

export default function Modal_Frame_TDS_1({ onClose }: ModalFrameTDS1Props) {
  const { params } = useParameters();
  const ppm = params?.main_alg.line1.set_ppm;
  const ppmText = ppm === null || ppm === undefined ? 'Err' : String(ppm);

  const handlePpmClick = () => {
    console.log('TDS-1 PPM button clicked (stub)');
  };

  return (
    <div className={classes.backdrop} onClick={(e) => { e.stopPropagation(); onClose?.(); }}>
      <div className={classes.modal} onClick={(e) => e.stopPropagation()}>
        <div className={classes.lineTitle} style={{ backgroundColor: '#fbc02d' }}>
          Линия №1
        </div>
        <p className={classes.description}>
          Уровень поддерживаемого солесодержания на линии
        </p>
        <button type="button" className={classes.ppmButton} onClick={handlePpmClick}>
          {ppmText} ppm
        </button>
      </div>
    </div>
  );
}