use std::io::Write;

use tauri::State;

use crate::models::{ParameterValues, Parameters};
use crate::state::AppState;

/// Бриф: Tauri-команда, возвращает все параметры (default + current).
/// Тема: «Обработка ошибок» — Result<T, String> для сериализуемой ошибки.
/// Тема: «Параллелизм» — блокировка Mutex через lock().
#[tauri::command]
pub fn get_parameters(state: State<AppState>) -> Result<Parameters, String> {
    let store = state
        .parameters
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    Ok(store.snapshot())
}

/// Бриф: Tauri-команда, возвращает только current-значения.
/// Тема: «Заимствование» — clone() чтобы вернуть владеемое значение.
#[tauri::command]
pub fn get_current_values(state: State<AppState>) -> Result<ParameterValues, String> {
    let store = state
        .parameters
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    Ok(store.current().clone())
}

/// Бриф: Tauri-команда, сбрасывает current к default и сохраняет файл.
/// Тема: «Изменяемые ссылки» — &mut self в методе store.
#[tauri::command]
pub fn reset_to_defaults(state: State<AppState>) -> Result<ParameterValues, String> {
    let mut store = state
        .parameters
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    let current = store.reset_to_defaults()?.clone();
    Ok(current)
}

/// Бриф: Tauri-команда, отправляет сырые байты в serial-порт.
/// Тема: «Ввод/вывод» — write_all/flush для записи байтов.
/// Тема: «Обработка ошибок» — Result<(), String>.
#[tauri::command]
pub fn serial_send(state: State<AppState>, data: Vec<u8>) -> Result<(), String> {
    let mut guard = state
        .serial
        .lock()
        .map_err(|e| format!("lock: {e}"))?;

    match guard.as_mut() {
        Some(port) => {
            port.write_all(&data)
                .map_err(|e| format!("serial write: {e}"))?;
            port.flush()
                .map_err(|e| format!("serial flush: {e}"))?;
            Ok(())
        }
        None => Err("serial port not open".to_string()),
    }
}