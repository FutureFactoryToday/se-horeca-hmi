import type { ComponentType } from 'react';
import Menu_Frame from './Menu_Frame/Menu_Frame';
import Statistics_Frame from './Statistics_Frame/Statistics_Frame';
import FRL_Frame from './FRL_Frame/FRL_Frame';
import Style_Main_Frame from './Style_Main_Frame/Style_Main_Frame';
import Change_Filter_Frame from './Change_Filter_Frame/Change_Filter_Frame';
import Main_Alg_Frame from './Main_Alg_Frame/Main_Alg_Frame';

export type FrameName =
  | 'menu'
  | 'statistics'
  | 'frl'
  | 'style_main'
  | 'change_filter'
  | 'main_alg';

export type MainScreenStyle = 'modern' | 'light' | 'screen3';

export interface FrameProps {
  navigate: (frame: FrameName) => void;
  goBack: () => void;
  goHome: () => void;
  mainStyle: MainScreenStyle;
  setMainStyle: (style: MainScreenStyle) => void;
}

export const FRAMES: Record<FrameName, ComponentType<FrameProps>> = {
  menu: Menu_Frame,
  statistics: Statistics_Frame,
  frl: FRL_Frame,
  style_main: Style_Main_Frame,
  change_filter: Change_Filter_Frame,
  main_alg: Main_Alg_Frame,
};