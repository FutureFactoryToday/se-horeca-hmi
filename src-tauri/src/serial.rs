use serialport::SerialPort;
use tauri::{AppHandle, Emitter, Manager};

use crate::models::ParameterValues;
use crate::state::AppState;

/// Бриф: запускает фоновый поток чтения serial-порта.
/// Тема: «Многопоточность» — std::thread::spawn владеет портом.
/// Тема: «Обработка ошибок» — ошибки чтения логируются, поток не паникует.
pub fn spawn_serial_reader(mut port: Box<dyn SerialPort>, app_handle: AppHandle) {
    std::thread::spawn(move || {
        let mut buf = [0u8; 256];
        let mut line_buf: Vec<u8> = Vec::new();

        loop {
            match port.read(&mut buf) {
                Ok(n) if n > 0 => {
                    line_buf.extend_from_slice(&buf[..n]);

                    // Ищем перевод строки: протокол — одна JSON-строка на сообщение.
                    while let Some(pos) = line_buf.iter().position(|&b| b == b'\n') {
                        let line: Vec<u8> = line_buf.drain(..=pos).collect();
                        let trimmed = line.strip_suffix(b"\n").unwrap_or(&line);

                        if trimmed.is_empty() {
                            continue;
                        }

                        match serde_json::from_slice::<ParameterValues>(trimmed) {
                            Ok(values) => {
                                let state: tauri::State<AppState> = app_handle.state();
                                if let Ok(mut store) = state.parameters.lock() {
                                    if store.update_current(values).is_ok() {
                                        let current = store.current().clone();
                                        drop(store);
                                        let _ = app_handle.emit("parameters-changed", &current);
                                    }
                                }
                            }
                            Err(e) => {
                                eprintln!("serial json parse error: {e}");
                            }
                        }
                    }
                }
                Ok(_) => {}
                Err(ref e) if e.kind() == std::io::ErrorKind::TimedOut => continue,
                Err(e) => {
                    eprintln!("serial read error: {e}");
                    std::thread::sleep(std::time::Duration::from_millis(500));
                }
            }
        }
    });
}