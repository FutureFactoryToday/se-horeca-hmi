export interface GaugeData {
  flow: number | null;
  ppm: number | null;
  number: number | null;
}

export interface FilterData {
  work: number | null;
  resource: number | null;
}

export interface FiltersData {
  mech: FilterData;
  coal: FilterData;
  membrane: FilterData;
  pump: FilterData;
}

export interface MainAlgInput {
  pressure: number | null;
  flow: number | null;
  daily: number | null;
  ppm: number | null;
  temp: number | null;
}

export interface MainAlgConcentrate {
  flow: number | null;
  daily: number | null;
}

export interface MainAlgLine {
  set_ppm: number | null;
  actual_ppm: number | null;
  flow: number | null;
  daily: number | null;
  valve_percent: number | null;
}

export interface MainAlgData {
  dd1: number | null;
  dd2: number | null;
  input: MainAlgInput;
  concentrate: MainAlgConcentrate;
  line1: MainAlgLine;
  line2: MainAlgLine;
  pump_status: boolean | null;
  emk_status: boolean | null;
}

export interface ParameterValues {
  gauge_one: GaugeData;
  gauge_two: GaugeData;
  days_count: number | null;
  brightness: number | null;
  sleep_timeout: number | null;
  sleep_enabled: boolean | null;
  filters: FiltersData;
  main_alg: MainAlgData;
  serial_port: string | null;
  serial_baud: number | null;
}

export interface HistoryRow {
  date: string;
  filter_type: string;
  days: string;
  liters: string;
}

export interface HistoryCurrent {
  filter_replacement_log: HistoryRow[];
}