use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager, PhysicalPosition, Position, WindowEvent,
};

#[cfg(target_os = "windows")]
mod win_desktop {
    use std::sync::atomic::{AtomicIsize, Ordering};
    use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
    use windows::Win32::UI::Accessibility::{SetWinEventHook, HWINEVENTHOOK};
    use windows::Win32::UI::WindowsAndMessaging::{
        GetWindowLongPtrA, PostMessageA, SetWindowLongPtrA, SetWindowPos, ShowWindow,
        EVENT_SYSTEM_FOREGROUND, GWL_EXSTYLE, HWND_BOTTOM, SC_RESTORE, SWP_NOACTIVATE, SWP_NOMOVE,
        SWP_NOSIZE, SW_SHOWNOACTIVATE, WINEVENT_OUTOFCONTEXT, WM_SYSCOMMAND, WS_EX_NOACTIVATE,
        WS_EX_TOOLWINDOW,
    };

    static WIDGET_HWND: AtomicIsize = AtomicIsize::new(0);

    unsafe extern "system" fn win_event_proc(
        _hook: HWINEVENTHOOK,
        _event: u32,
        _hwnd: HWND,
        _id_object: i32,
        _id_child: i32,
        _id_event_thread: u32,
        _dwms_event_time: u32,
    ) {
        let raw = WIDGET_HWND.load(Ordering::Relaxed);
        if raw != 0 {
            let widget = HWND(raw as *mut core::ffi::c_void);
            // Restore if Win+D minimized it, and keep it pinned at the bottom of Z-order
            let _ = PostMessageA(
                widget,
                WM_SYSCOMMAND,
                WPARAM(SC_RESTORE as usize),
                LPARAM(0),
            );
            let _ = ShowWindow(widget, SW_SHOWNOACTIVATE);
            let _ = SetWindowPos(
                widget,
                HWND_BOTTOM,
                0,
                0,
                0,
                0,
                SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
            );
        }
    }

    pub fn pin_interactive_desktop_widget(window: &tauri::WebviewWindow) {
        if let Ok(raw_hwnd) = window.hwnd() {
            let hwnd = HWND(raw_hwnd.0);
            WIDGET_HWND.store(raw_hwnd.0 as isize, Ordering::Relaxed);

            unsafe {
                // Keep out of Alt+Tab while preserving full mouse/keyboard interaction
                let ex_style = GetWindowLongPtrA(hwnd, GWL_EXSTYLE);
                let new_style =
                    (ex_style | WS_EX_TOOLWINDOW.0 as isize) & !(WS_EX_NOACTIVATE.0 as isize);
                SetWindowLongPtrA(hwnd, GWL_EXSTYLE, new_style);

                let _ = SetWindowPos(
                    hwnd,
                    HWND_BOTTOM,
                    0,
                    0,
                    0,
                    0,
                    SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                );

                // Hook foreground changes (including Win+D Show Desktop) to immediately re-show at bottom
                let _ = SetWinEventHook(
                    EVENT_SYSTEM_FOREGROUND,
                    EVENT_SYSTEM_FOREGROUND,
                    None,
                    Some(win_event_proc),
                    0,
                    0,
                    WINEVENT_OUTOFCONTEXT,
                );
            }
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let show_i = MenuItem::with_id(app, "show", "Show Calendar", true, None::<&str>)?;
            let reset_i = MenuItem::with_id(app, "reset", "Reset Position", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_i, &reset_i, &quit_i])?;

            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Malayalam Calendar Widget")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.unminimize();
                        }
                    }
                    "reset" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.set_position(Position::Physical(PhysicalPosition {
                                x: 850,
                                y: 40,
                            }));
                            let _ = win.show();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .build(app)?;

            if let Some(win) = app.get_webview_window("main") {
                #[cfg(target_os = "windows")]
                win_desktop::pin_interactive_desktop_widget(&win);
            }

            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                let _ = window.hide();
                api.prevent_close();
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
