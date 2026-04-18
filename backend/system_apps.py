import subprocess
import os

COMMON_APPS = {
    "chrome": r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "spotify": r"C:\Users\%USERNAME%\AppData\Roaming\Spotify\Spotify.exe",
    "notepad": "notepad.exe",
    "calculator": "calc.exe",
    "vscode": r"C:\Users\%USERNAME%\AppData\Local\Programs\Microsoft VS Code\Code.exe"
}

def open_app(app_name):
    app_name = app_name.lower()

    try:
        if app_name in COMMON_APPS:
            path = os.path.expandvars(COMMON_APPS[app_name])
            print(f"[DEBUG] Executing app from registry: {app_name} | Path: {path}")
            subprocess.Popen(path)
        else:
            # Fallback to system-wide search or startfile
            print(f"[DEBUG] Executing app via system fallback: {app_name}")
            if os.name == 'nt':
                 os.startfile(app_name)
            else:
                 subprocess.Popen(app_name)

        return {"status": "success", "message": f"Summoned {app_name}"}

    except Exception as e:
        return {"status": "error", "message": str(e)}
