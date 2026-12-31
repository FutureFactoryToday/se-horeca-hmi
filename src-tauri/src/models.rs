use serde::{Deserialize, Serialize};

/// Бриф: данные одного датчика.
/// Тема: «Перечисления и Option» — Option<T> выражает отсутствие значения.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct GaugeData {
    pub flow: Option<f64>,
    pub ppm: Option<i32>,
    pub number: Option<u32>,
}

/// Бриф: параметры одного фильтра.
/// Тема: «Option<T>».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct FilterData {
    pub work: Option<u32>,
    pub resource: Option<u32>,
}

/// Бриф: все фильтры системы.
/// Тема: «Структуры» — вложенность структур.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct FiltersData {
    pub mech: FilterData,
    pub coal: FilterData,
    pub membrane: FilterData,
    pub pump: FilterData,
}

/// Бриф: входные параметры схемы «Рабочие параметры».
/// Тема: «Option<T>».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MainAlgInput {
    pub pressure: Option<f64>,
    pub flow: Option<f64>,
    pub daily: Option<u32>,
    pub ppm: Option<u32>,
    pub temp: Option<i32>,
}

/// Бриф: параметры концентрата.
/// Тема: «Option<T>».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MainAlgConcentrate {
    pub flow: Option<f64>,
    pub daily: Option<u32>,
}

/// Бриф: параметры одной линии.
/// Тема: «Option<T>».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MainAlgLine {
    pub set_ppm: Option<u32>,
    pub actual_ppm: Option<u32>,
    pub flow: Option<f64>,
    pub daily: Option<u32>,
    pub valve_percent: Option<u32>,
}

/// Бриф: полная схема «Рабочие параметры».
/// Тема: «Структуры».
/// Тема: «Option<bool>» — статусы насоса и ЭМК: Some(true)=вкл/открыт, Some(false)=выкл/закрыт.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MainAlgData {
    pub dd1: Option<f64>,
    pub dd2: Option<f64>,
    pub input: MainAlgInput,
    pub concentrate: MainAlgConcentrate,
    pub line1: MainAlgLine,
    pub line2: MainAlgLine,
    pub pump_status: Option<bool>,
    pub emk_status: Option<bool>,
}

/// Бриф: общая статистика (время работы, объём воды, версия ПО).
/// Тема: «Option<T>» — поля опциональны для устойчивости к отсутствию в JSON.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct GeneralStats {
    pub total_work_hours: Option<u32>,
    pub total_water_liters: Option<u32>,
    pub software_version: Option<String>,
}

/// Бриф: снимок всех параметров (default и current).
/// Тема: «Структуры».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct ParameterValues {
    pub gauge_one: GaugeData,
    pub gauge_two: GaugeData,
    pub days_count: Option<u32>,
    pub brightness: Option<u32>,
    pub sleep_timeout: Option<u32>,
    pub sleep_enabled: Option<bool>,
    pub filters: FiltersData,
    pub main_alg: MainAlgData,
    pub general_stats: Option<GeneralStats>,
    pub serial_port: Option<String>,
    pub serial_baud: Option<u32>,
}

/// Бриф: корневая структура parameters.json.
/// Тема: «Атрибуты и derive» — #[serde(rename)] для соответствия имени поля в JSON.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Parameters {
    #[serde(rename = "default")]
    pub default_values: ParameterValues,
    pub current: ParameterValues,
}

/// Бриф: одна строка журнала замены фильтров.
/// Тема: «Структуры».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct HistoryRow {
    pub date: String,
    pub filter_type: String,
    pub days: String,
    pub liters: String,
}

/// Бриф: одна строка журнала аварий.
/// Тема: «Структуры» — именованный набор полей.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct AlarmRow {
    pub time_date: String,
    pub message: String,
}

/// Бриф: один столбец статистики рабочих параметров (дата + значения по всем параметрам).
/// Тема: «Структуры» — хранение по столбцам, а не по строкам.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct OpsColumn {
    pub date: String,
    pub values: Vec<String>,
}

/// Бриф: статистика рабочих параметров (имена параметров + столбцы по датам).
/// Тема: «Структуры» — column-oriented хранение.
/// Тема: «Вектор» — Vec<T> для параметров и столбцов.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct OpsStats {
    pub parameters: Vec<String>,
    pub columns: Vec<OpsColumn>,
}

/// Бриф: current-секция history.json.
/// Тема: «Вектор» — Vec<T> как динамический массив.
/// Тема: «Option<T>» — новые поля опциональны для обратной совместимости.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct HistoryCurrent {
    pub filter_replacement_log: Vec<HistoryRow>,
    pub alarm_log: Option<Vec<AlarmRow>>,
    pub ops_stats: Option<OpsStats>,
}

/// Бриф: корневая структура history.json (без default).
/// Тема: «Структуры».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct History {
    pub current: HistoryCurrent,
}