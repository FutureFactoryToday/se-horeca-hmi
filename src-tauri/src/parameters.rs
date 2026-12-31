use std::fs;
use std::path::PathBuf;

use crate::models::{
    FilterData, FiltersData, GaugeData, GeneralStats, MainAlgConcentrate, MainAlgData,
    MainAlgInput, MainAlgLine, ParameterValues, Parameters,
};

/// Бриф: хранилище параметров — путь к файлу и данные в памяти.
/// Тема: «Структуры» — структура с методами (impl).
pub struct ParametersStore {
    path: PathBuf,
    data: Parameters,
}

/// Бриф: путь к serial-порту по умолчанию для текущей ОС.
/// Тема: «Условная компиляция» — cfg!(target_os = "...") выбирает значение на этапе компиляции.
fn default_serial_port() -> String {
    if cfg!(target_os = "windows") {
        "COM3".to_string()
    } else {
        "/dev/ttyUSB0".to_string()
    }
}

impl ParametersStore {
    /// Бриф: загружает parameters.json или создаёт новый с дефолтами.
    /// Тема: «Обработка ошибок» — Result<T, E>, оператор `?`.
    pub fn load_or_create(path: PathBuf) -> Result<Self, String> {
        if path.exists() {
            let content = fs::read_to_string(&path)
                .map_err(|e| format!("read parameters.json: {e}"))?;
            let data: Parameters = serde_json::from_str(&content)
                .map_err(|e| format!("parse parameters.json: {e}"))?;
            Ok(Self { path, data })
        } else {
            let data = Self::create_defaults();
            let store = Self { path, data };
            store.save()?;
            Ok(store)
        }
    }

    /// Бриф: формирует параметры по умолчанию.
    /// Тема: «Option<T>» — Some(...) для значений по умолчанию.
    fn create_defaults() -> Parameters {
        let values = ParameterValues {
            gauge_one: GaugeData { flow: Some(1.3), ppm: Some(117), number: Some(1) },
            gauge_two: GaugeData { flow: Some(0.0), ppm: Some(50), number: Some(2) },
            days_count: Some(97),
            brightness: Some(100),
            sleep_timeout: Some(120),
            sleep_enabled: Some(true),
            filters: FiltersData {
                mech: FilterData { work: Some(60), resource: Some(120) },
                coal: FilterData { work: Some(155), resource: Some(25) },
                membrane: FilterData { work: Some(300), resource: Some(60) },
                pump: FilterData { work: Some(1370), resource: Some(0) },
            },
            main_alg: MainAlgData {
                dd1: Some(1.7),
                dd2: Some(6.8),
                input: MainAlgInput {
                    pressure: Some(1.9),
                    flow: Some(3.7),
                    daily: Some(3340),
                    ppm: Some(270),
                    temp: Some(18),
                },
                concentrate: MainAlgConcentrate { flow: Some(1.1), daily: Some(840) },
                line1: MainAlgLine {
                    set_ppm: Some(50),
                    actual_ppm: Some(47),
                    flow: Some(1.1),
                    daily: Some(240),
                    valve_percent: Some(10),
                },
                line2: MainAlgLine {
                    set_ppm: Some(120),
                    actual_ppm: Some(122),
                    flow: Some(1.5),
                    daily: Some(383),
                    valve_percent: Some(22),
                },
                pump_status: Some(true),
                emk_status: Some(true),
            },
            general_stats: Some(GeneralStats {
                total_work_hours: Some(7539),
                total_water_liters: Some(322345),
                software_version: Some("1.01".to_string()),
            }),
            serial_port: Some(default_serial_port()),
            serial_baud: Some(115_200),
        };
        Parameters {
            default_values: values.clone(),
            current: values,
        }
    }

    /// Бриф: сериализует параметры в JSON и записывает в файл.
    /// Тема: «Ввод/вывод» — запись строки в файл.
    pub fn save(&self) -> Result<(), String> {
        let content = serde_json::to_string_pretty(&self.data)
            .map_err(|e| format!("serialize parameters: {e}"))?;
        fs::write(&self.path, content)
            .map_err(|e| format!("write parameters.json: {e}"))?;
        Ok(())
    }

    /// Бриф: перечитывает файл с диска и обновляет данные в памяти.
    /// Тема: «Обработка ошибок» — Result<(), String>.
    pub fn reload(&mut self) -> Result<(), String> {
        if !self.path.exists() {
            return Err("parameters.json not found".to_string());
        }
        let content = fs::read_to_string(&self.path)
            .map_err(|e| format!("read parameters.json: {e}"))?;
        let data: Parameters = serde_json::from_str(&content)
            .map_err(|e| format!("parse parameters.json: {e}"))?;
        self.data = data;
        Ok(())
    }

    /// Бриф: заменяет current-значения новыми данными и сохраняет.
    /// Тема: «Владение» — принимает владеемое значение ParameterValues.
    pub fn update_current(&mut self, values: ParameterValues) -> Result<(), String> {
        self.data.current = values;
        self.save()?;
        Ok(())
    }

    /// Бриф: возвращает ссылку на текущие значения.
    /// Тема: «Ссылки и заимствование» — &T без копирования.
    pub fn current(&self) -> &ParameterValues {
        &self.data.current
    }

    /// Бриф: возвращает копию параметров (default + current).
    /// Тема: «Владение» — clone() для владеемой копии.
    pub fn snapshot(&self) -> Parameters {
        self.data.clone()
    }

    /// Бриф: копирует default в current и сохраняет.
    /// Тема: «Изменяемые ссылки» — &mut self.
    pub fn reset_to_defaults(&mut self) -> Result<&ParameterValues, String> {
        self.data.current = self.data.default_values.clone();
        self.save()?;
        Ok(&self.data.current)
    }
}