import { useState } from 'react';
import classes from './Digital_Keyboard_Frame.module.css';

export interface DigitalKeyboardFrameProps {
  placeholder?: string;
  validate: (value: string) => boolean;
  onSubmit: (value: string) => void;
  onClose?: () => void;
}

export default function Digital_Keyboard_Frame({
  placeholder = "Введите цифры",
  validate,
  onSubmit,
  onClose,
}: DigitalKeyboardFrameProps) {
  const [value, setValue] = useState("");

  const isValid = value.length > 0 && validate(value);
  const isInvalid = value.length > 0 && !isValid;

  const handleDigit = (digit: string) => {
    setValue((prev) => {
      if (prev.length >= 3) return prev;
      return prev + digit;
    });
  };

  const handleBackspace = () => {
    setValue((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    setValue("");
  };

  const handleConfirm = () => {
    if (value.length > 0 && validate(value)) {
      onSubmit(value);
    } else {
      console.log("Digital_Keyboard: invalid value:", value);
    }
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
        <div className={classes.displayRow}>
          <div
            className={`${classes.display} ${
              isInvalid ? classes.displayInvalid : ''
            }`}
          >
            {value.length > 0 ? (
              <span className={classes.displayValue}>{value}</span>
            ) : (
              <span className={classes.displayPlaceholder}>{placeholder}</span>
            )}
          </div>

          <button
            type="button"
            className={classes.okButton}
            onClick={handleConfirm}
          >
            Ок
          </button>
        </div>

        <div className={classes.grid}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
            <button
              key={digit}
              type="button"
              className={classes.key}
              onClick={() => handleDigit(digit)}
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            className={`${classes.key} ${classes.keyGreen}`}
            onClick={handleReset}
          >
            Сброс
          </button>

          <button
            type="button"
            className={classes.key}
            onClick={() => handleDigit("0")}
          >
            0
          </button>

          <button
            type="button"
            className={`${classes.key} ${classes.keyGreen}`}
            onClick={handleBackspace}
            aria-label="Удалить"
          >
            <svg className={classes.backspaceIcon} viewBox="0 0 36 24" fill="none">
              <path
                d="M12 2H32V22H12L4 12L12 2Z"
                stroke="#000000"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M17 8L25 16M25 8L17 16"
                stroke="#000000"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}