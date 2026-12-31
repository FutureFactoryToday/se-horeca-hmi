use std::sync::Mutex;

use serialport::SerialPort;

use crate::parameters::ParametersStore;

/// Бриф: глобальное состояние приложения, разделяемое между командами.
/// Тема: «Параллелизм» — Mutex<T> для безопасного доступа из разных потоков.
pub struct AppState {
    pub parameters: Mutex<ParametersStore>,
    pub serial: Mutex<Option<Box<dyn SerialPort>>>,
}

impl AppState {
    /// Бриф: создаёт состояние с мьютексом вокруг хранилища и опциональным serial-портом.
    /// Тема: «Параллелизм» — Mutex<T>.
    pub fn new(store: ParametersStore, serial: Option<Box<dyn SerialPort>>) -> Self {
        Self {
            parameters: Mutex::new(store),
            serial: Mutex::new(serial),
        }
    }
}