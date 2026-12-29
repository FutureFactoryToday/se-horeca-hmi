import classes from './Modal_Frame_FRV.module.css';

export type FilterId = 'mech' | 'coal' | 'membrane' | 'pump';

interface FilterModalContent {
  title: string;
  description: string;
  confirmLabel: string;
}

const FILTER_MODAL_CONTENT: Record<FilterId, FilterModalContent> = {
  mech: {
    title: 'Механический фильтр',
    description: 'Подтвердите замену фильтра механической очистки',
    confirmLabel: 'Произведена замена фильтра',
  },
  coal: {
    title: 'Угольный фильтр',
    description: 'Подтвердите замену фильтра угольной очистки',
    confirmLabel: 'Произведена замена фильтра',
  },
  membrane: {
    title: 'Мембрана обратного осмоса',
    description: 'Подтвердите замену мембранного фильтра',
    confirmLabel: 'Произведена замена фильтра',
  },
  pump: {
    title: 'Насос высокого давления',
    description: 'Подтвердите замену насоса',
    confirmLabel: 'Произведена замена насоса',
  },
};

export interface ModalFrameFRVProps {
  filterId: FilterId;
  onConfirm: () => void;
  onClose?: () => void;
}

export default function Modal_Frame_FRV({
  filterId,
  onConfirm,
  onClose,
}: ModalFrameFRVProps) {
  const content = FILTER_MODAL_CONTENT[filterId];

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
        <div className={classes.lineTitle}>{content.title}</div>

        <p className={classes.description}>{content.description}</p>

        <button
          type="button"
          className={classes.confirmButton}
          onClick={onConfirm}
        >
          {content.confirmLabel}
        </button>
      </div>
    </div>
  );
}