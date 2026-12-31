use std::sync::Mutex;

use serialport::SerialPort;

use crate::history::HistoryStore;
use crate::parameters::ParametersStore;

/// Бриф: глобальное состояние приложения.
/// Тема: «Параллелизм» — Mutex<T> для безопасного доступа из потоков.
pub struct AppState {
    pub parameters: Mutex<ParametersStore>,
    pub history: Mutex<HistoryStore>,
    pub serial: Mutex<Option<Box<dyn SerialPort>>>,
}

impl AppState {
    /// Бриф: создаёт состояние с двумя хранилищами и опциональным serial-портом.
    /// Тема: «Параллелизм» — Mutex<T>.
    pub fn new(
        parameters: ParametersStore,
        history: HistoryStore,
        serial: Option<Box<dyn SerialPort>>,
    ) -> Self {
        Self {
            parameters: Mutex::new(parameters),
            history: Mutex::new(history),
            serial: Mutex::new(serial),
        }
    }
}