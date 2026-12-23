import { useState } from 'react';
import classes from './Modal_Frame_TDS-2.module.css';

export interface ModalFrameTDS2Props {
  /** Закрытие модального окна */
  onClose?: () => void;
}

export default function Modal_Frame_TDS_2({ onClose }: ModalFrameTDS2Props) {
  const [lineTitle] = useState("Линия №2");
  const [lineColor] = useState("#fbc02d");
  const [description] = useState("Уровень поддерживаемого солесодержания на линии");
  const [ppmValue] = useState("50");
  const [ppmUnit] = useState("ppm");

  const handlePpmClick = () => {
    console.log("TDS-2 PPM button clicked (stub)");
    // TODO: логика изменения значения / отправка команды
  };

  return (
    <div
      className={classes.backdrop}
      onClick={(e) => {
        e.stopPropagation();
        onClose?.();
      }}
    >
      <div
        className={classes.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={classes.lineTitle}
          style={{ backgroundColor: lineColor }}
        >
          {lineTitle}
        </div>

        <p className={classes.description}>{description}</p>

        <button
          type="button"
          className={classes.ppmButton}
          onClick={handlePpmClick}
        >
          {ppmValue} {ppmUnit}
        </button>
      </div>
    </div>
  );
}