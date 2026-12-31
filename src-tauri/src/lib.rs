mod commands;
mod history;
mod models;
mod parameters;
mod serial;
mod state;

use std::time::Duration;

use tauri::{Emitter, Manager};

/// Бриф: точка входа Tauri; регистрирует состояние, команды, watcher и serial.
/// Тема: «Многопоточность» — std::thread::spawn для фоновых задач.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let config_dir = app.path().app_config_dir()?;
            std::fs::create_dir_all(&config_dir)?;

            let params_path = config_dir.join("parameters.json");
            let store = parameters::ParametersStore::load_or_create(params_path)
                .map_err(|e| std::io::Error::new(std::io::ErrorKind::Other, e))?;

            let history_path = config_dir.join("history.json");
            let history_store = history::HistoryStore::load_or_create(history_path)
                .map_err(|e| std::io::Error::new(std::io::ErrorKind::Other, e))?;

            let port_name = store
                .current()
                .serial_port
                .clone()
                .unwrap_or_else(|| "/dev/ttyUSB0".to_string());
            let baud = store.current().serial_baud.unwrap_or(115_200);

            let serial_port = serialport::new(&port_name, baud)
                .timeout(Duration::from_millis(100))
                .open()
                .ok();

            let read_port = serial_port
                .as_ref()
                .and_then(|p| p.try_clone().ok());

            app.manage(state::AppState::new(store, history_store, serial_port));

            if let Some(port) = read_port {
                serial::spawn_serial_reader(port, app.handle().clone());
            } else {
                eprintln!("serial port {port_name} not opened (will work without serial)");
            }

            let app_handle = app.handle().clone();
            let watch_dir = config_dir.clone();

            // Бриф: поток-наблюдатель за parameters.json и history.json.
            // Тема: «Каналы» — std::sync::mpsc.
            // Тема: «Обработка ошибок» — Result<Event, notify::Error>.
            std::thread::spawn(move || {
                use notify::{Event, EventKind, RecursiveMode, Result as NotifyResult, Watcher};

                let (tx, rx) = std::sync::mpsc::channel::<NotifyResult<Event>>();

                let mut watcher = match notify::recommended_watcher(
                    move |res: NotifyResult<Event>| {
                        let _ = tx.send(res);
                    },
                ) {
                    Ok(w) => w,
                    Err(e) => {
                        eprintln!("watcher init: {e}");
                        return;
                    }
                };

                if let Err(e) = watcher.watch(&watch_dir, RecursiveMode::NonRecursive) {
                    eprintln!("watcher: {e}");
                    return;
                }

                for res in rx {
                    let event = match res {
                        Ok(ev) => ev,
                        Err(_) => continue,
                    };

                    if !matches!(event.kind, EventKind::Modify(_) | EventKind::Create(_)) {
                        continue;
                    }

                    let target = event
                        .paths
                        .iter()
                        .filter_map(|p| p.file_name().and_then(|n| n.to_str()))
                        .find(|n| *n == "parameters.json" || *n == "history.json")
                        .map(|s| s.to_string());

                    let target = match target {
                        Some(t) => t,
                        None => continue,
                    };

                    std::thread::sleep(Duration::from_millis(80));

                    let state: tauri::State<state::AppState> = app_handle.state();
                    match target.as_str() {
                        "parameters.json" => {
                            if let Ok(mut store) = state.parameters.lock() {
                                if store.reload().is_ok() {
                                    let current = store.current().clone();
                                    drop(store);
                                    let _ = app_handle.emit("parameters-changed", &current);
                                }
                            }
                        }
                        "history.json" => {
                            if let Ok(mut store) = state.history.lock() {
                                if store.reload().is_ok() {
                                    let current = store.current().clone();
                                    drop(store);
                                    let _ = app_handle.emit("history-changed", &current);
                                }
                            }
                        }
                        _ => {}
                    }
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_parameters,
            commands::get_current_values,
            commands::reset_to_defaults,
            commands::serial_send,
            commands::set_current_values,
            commands::get_history,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}