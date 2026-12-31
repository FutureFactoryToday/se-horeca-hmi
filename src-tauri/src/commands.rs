use std::io::Write;

use tauri::{AppHandle, Emitter, State};

use crate::models::{HistoryCurrent, ParameterValues, Parameters};
use crate::state::AppState;

/// Бриф: возвращает все параметры (default + current).
/// Тема: «Обработка ошибок» — Result<T, String>.
#[tauri::command]
pub fn get_parameters(state: State<AppState>) -> Result<Parameters, String> {
    let store = state
        .parameters
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    Ok(store.snapshot())
}

/// Бриф: возвращает только current-значения.
/// Тема: «Заимствование» — clone() для владеемой копии.
#[tauri::command]
pub fn get_current_values(state: State<AppState>) -> Result<ParameterValues, String> {
    let store = state
        .parameters
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    Ok(store.current().clone())
}

/// Бриф: сбрасывает current к default и сохраняет файл.
/// Тема: «Изменяемые ссылки» — &mut self.
#[tauri::command]
pub fn reset_to_defaults(state: State<AppState>) -> Result<ParameterValues, String> {
    let mut store = state
        .parameters
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    let current = store.reset_to_defaults()?.clone();
    Ok(current)
}

/// Бриф: отправляет сырые байты в serial-порт.
/// Тема: «Ввод/вывод» — write_all/flush.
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

/// Бриф: заменяет current-значения и сохраняет.
/// Тема: «События» — Emitter::emit для уведомления фронта.
#[tauri::command]
pub fn set_current_values(
    app: AppHandle,
    state: State<AppState>,
    values: ParameterValues,
) -> Result<ParameterValues, String> {
    let mut store = state
        .parameters
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    store.update_current(values)?;
    let current = store.current().clone();
    drop(store);
    let _ = app.emit("parameters-changed", &current);
    Ok(current)
}

/// Бриф: возвращает current-секцию журнала замены фильтров.
/// Тема: «Заимствование» — clone().
#[tauri::command]
pub fn get_history(state: State<AppState>) -> Result<HistoryCurrent, String> {
    let store = state
        .history
        .lock()
        .map_err(|e| format!("lock: {e}"))?;
    Ok(store.current().clone())
}