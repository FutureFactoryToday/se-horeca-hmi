import classes from './Modal_Frame_TDS-2.module.css';
import { useParameters } from '../../../hooks/useParameters';

export interface ModalFrameTDS2Props {
  onClose?: () => void;
}

export default function Modal_Frame_TDS_2({ onClose }: ModalFrameTDS2Props) {
  const { params } = useParameters();
  const ppm = params?.main_alg.line2.set_ppm;
  const ppmText = ppm === null || ppm === undefined ? 'Err' : String(ppm);

  const handlePpmClick = () => {
    console.log('TDS-2 PPM button clicked (stub)');
  };

  return (
    <div className={classes.backdrop} onClick={(e) => { e.stopPropagation(); onClose?.(); }}>
      <div className={classes.modal} onClick={(e) => e.stopPropagation()}>
        <div className={classes.lineTitle} style={{ backgroundColor: '#fbc02d' }}>
          Линия №2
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