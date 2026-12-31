use serde::{Deserialize, Serialize};

/// Бриф: данные одного датчика.
/// Тема: «Перечисления и Option» — Option<T> как способ выразить «значение отсутствует».
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct GaugeData {
    pub flow: Option<f64>,
    pub ppm: Option<i32>,
    pub number: Option<u32>,
}

/// Бриф: параметры одного фильтра.
/// Тема: «Option<T>» — все числовые поля опциональны, чтобы отсутствие поля в JSON не ломало парсинг.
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
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MainAlgData {
    pub dd1: Option<f64>,
    pub dd2: Option<f64>,
    pub input: MainAlgInput,
    pub concentrate: MainAlgConcentrate,
    pub line1: MainAlgLine,
    pub line2: MainAlgLine,
}

/// Бриф: снимок всех параметров (default и current одного типа).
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