use std::fs;
use std::path::PathBuf;

use crate::models::{History, HistoryCurrent, HistoryRow};

/// Бриф: хранилище журнала — путь к файлу и данные в памяти.
/// Тема: «Структуры» — структура с методами (impl).
pub struct HistoryStore {
    path: PathBuf,
    data: History,
}

impl HistoryStore {
    /// Бриф: загружает history.json или создаёт новый с начальными записями.
    /// Тема: «Обработка ошибок» — Result<T, E>, оператор `?`.
    pub fn load_or_create(path: PathBuf) -> Result<Self, String> {
        if path.exists() {
            let content = fs::read_to_string(&path)
                .map_err(|e| format!("read history.json: {e}"))?;
            let data: History = serde_json::from_str(&content)
                .map_err(|e| format!("parse history.json: {e}"))?;
            Ok(Self { path, data })
        } else {
            let data = Self::create_defaults();
            let store = Self { path, data };
            store.save()?;
            Ok(store)
        }
    }

    /// Бриф: начальные записи журнала.
    /// Тема: «Вектор» — vec![] для создания Vec.
    fn create_defaults() -> History {
        History {
            current: HistoryCurrent {
                filter_replacement_log: vec![
                    HistoryRow { date: "01.07.2025".into(), filter_type: "Механический".into(), days: "0 д".into(), liters: "0 л".into() },
                    HistoryRow { date: "01.07.2025".into(), filter_type: "Угольный".into(), days: "0 д".into(), liters: "0 л".into() },
                    HistoryRow { date: "01.07.2025".into(), filter_type: "Мембрана ОО".into(), days: "0 д".into(), liters: "0 л".into() },
                    HistoryRow { date: "21.07.2025".into(), filter_type: "Механический".into(), days: "20 д".into(), liters: "2345 л".into() },
                    HistoryRow { date: "14.08.2025".into(), filter_type: "Механический".into(), days: "21 д".into(), liters: "2045 л".into() },
                    HistoryRow { date: "15.09.2025".into(), filter_type: "Механический".into(), days: "35 д".into(), liters: "3120 л".into() },
                    HistoryRow { date: "09.10.2025".into(), filter_type: "Механический".into(), days: "56 д".into(), liters: "4345 л".into() },
                    HistoryRow { date: "09.10.2025".into(), filter_type: "Угольный".into(), days: "100 д".into(), liters: "8735 л".into() },
                    HistoryRow { date: "20.11.2025".into(), filter_type: "Угольный".into(), days: "130 д".into(), liters: "9500 л".into() },
                    HistoryRow { date: "05.02.2026".into(), filter_type: "Мембрана ОО".into(), days: "180 д".into(), liters: "14200 л".into() },
                    HistoryRow { date: "18.04.2026".into(), filter_type: "Механический".into(), days: "190 д".into(), liters: "11000 л".into() },
                    HistoryRow { date: "12.05.2026".into(), filter_type: "Механический".into(), days: "215 д".into(), liters: "12065 л".into() },
                    HistoryRow { date: "12.05.2026".into(), filter_type: "Угольный".into(), days: "215 д".into(), liters: "12065 л".into() },
                    HistoryRow { date: "12.05.2026".into(), filter_type: "Мембрана ОО".into(), days: "315 д".into(), liters: "20800 л".into() },
                    HistoryRow { date: "02.06.2026".into(), filter_type: "Угольный".into(), days: "205 д".into(), liters: "11900 л".into() },
                    HistoryRow { date: "10.08.2026".into(), filter_type: "Насос ВД".into(), days: "400 д".into(), liters: "25000 л".into() },
                    HistoryRow { date: "25.10.2026".into(), filter_type: "Мембрана ОО".into(), days: "350 д".into(), liters: "22100 л".into() },
                    HistoryRow { date: "01.07.2031".into(), filter_type: "Насос ВД".into(), days: "2190 д".into(), liters: "---- л".into() },
                ],
            },
        }
    }

    /// Бриф: сериализует историю в JSON и записывает в файл.
    /// Тема: «Ввод/вывод».
    pub fn save(&self) -> Result<(), String> {
        let content = serde_json::to_string_pretty(&self.data)
            .map_err(|e| format!("serialize history: {e}"))?;
        fs::write(&self.path, content)
            .map_err(|e| format!("write history.json: {e}"))?;
        Ok(())
    }

    /// Бриф: перечитывает файл с диска и обновляет данные в памяти.
    /// Тема: «Обработка ошибок».
    pub fn reload(&mut self) -> Result<(), String> {
        if !self.path.exists() {
            return Err("history.json not found".to_string());
        }
        let content = fs::read_to_string(&self.path)
            .map_err(|e| format!("read history.json: {e}"))?;
        let data: History = serde_json::from_str(&content)
            .map_err(|e| format!("parse history.json: {e}"))?;
        self.data = data;
        Ok(())
    }

    /// Бриф: возвращает ссылку на current-секцию.
    /// Тема: «Ссылки и заимствование» — &T без копирования.
    pub fn current(&self) -> &HistoryCurrent {
        &self.data.current
    }
}