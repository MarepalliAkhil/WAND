import os
import platform
import subprocess
import webbrowser
import psutil
from system_monitor import get_system_health
import system_controls
from system_volume import *
from system_apps import open_app as launch_app
import asyncio
import winsdk.windows.media.control as wmc

SYSTEM = platform.system()

# -------------------------------
# UTILITY SPELLS
# -------------------------------
def health_check():
    return get_system_health()

def battery_health():
    battery = psutil.sensors_battery()
    if battery:
        return f"Battery is at {battery.percent}% health."
    return "Battery health not available on this device."

def system_info():
    return {
        "os": platform.system(),
        "os_version": platform.version(),
        "processor": platform.processor(),
        "machine": platform.machine()
    }

def clear_cache():
    temp_path = os.getenv("TEMP", "/tmp")
    for root, dirs, files in os.walk(temp_path):
        for file in files:
            try:
                os.remove(os.path.join(root, file))
            except:
                pass
    return "Temporary files cleared."


# -------------------------------
# BRIGHTNESS CONTROL
# -------------------------------
def set_brightness(value):
    try:
        import screen_brightness_control as sbc
        sbc.set_brightness(value)
        return f"Brightness set to {value}%"
    except Exception as e:
        return str(e)

def brightness_inc():
    try:
        import screen_brightness_control as sbc
        current = sbc.get_brightness()[0]
        return set_brightness(min(current + 10, 100))
    except Exception as e:
        return str(e)

def brightness_max():
    return set_brightness(100)

def brightness_min():
    return set_brightness(30)


# -------------------------------
# LIGHT & DISPLAY CONTROLS
# -------------------------------
def voice_stop():
    """
    Stops the auditory processing (Voice Mode). 
    The actual termination is handled by the frontend, 
    but this provides the necessary backend acknowledgement.
    """
    return "Auditory focus extinguished. Voice Mode deactivated."


# -------------------------------
# VOLUME CONTROL (CROSS-PLATFORM)
# -------------------------------
def get_current_volume():
    """Returns volume as integer 0-100."""
    try:
        if SYSTEM == "Windows":
            from ctypes import cast, POINTER
            from comtypes import CLSCTX_ALL
            from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
            devices = AudioUtilities.GetSpeakers()
            interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
            volume = cast(interface, POINTER(IAudioEndpointVolume))
            return int(volume.GetMasterVolumeLevelScalar() * 100)
        elif SYSTEM == "Darwin":
            output = subprocess.check_output(["osascript", "-e", "output volume of (get volume settings)"])
            return int(output.strip())
        elif SYSTEM == "Linux":
            output = subprocess.check_output("amixer -D pulse get Master | grep -oP '\d+(?=%)' | head -1", shell=True)
            return int(output.strip())
    except Exception as e:
        print(f"[ERROR] Could not fetch current volume: {e}")
    return 50 # Fallback

def set_volume(level):
    level = max(0, min(100, level))
    try:
        if SYSTEM == "Windows":
            from ctypes import cast, POINTER
            from comtypes import CLSCTX_ALL
            from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
            devices = AudioUtilities.GetSpeakers()
            interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
            volume = cast(interface, POINTER(IAudioEndpointVolume))
            volume.SetMasterVolumeLevelScalar(level / 100, None)
        elif SYSTEM == "Darwin":
            subprocess.run(["osascript", "-e", f"set volume output volume {level}"])
        elif SYSTEM == "Linux":
            subprocess.run(["amixer", "-D", "pulse", "sset", "Master", f"{level}%"])
            
        print(f"[SYSTEM] 🔊 Volume adjusted to {level}%")
        return f"Volume set to {level}%"
    except Exception as e:
        print(f"[ERROR] Failed to set volume: {e}")
        return str(e)

def volume_max():
    return set_volume(100)

def volume_min():
    return set_volume(0)

def volume_mute():
    curr = get_current_volume()
    if curr > 0:
        return set_volume(0)
    else:
        return set_volume(30) # Unmute to a default level

def volume_inc():
    curr = get_current_volume()
    return set_volume(curr + 10)

def volume_dec():
    curr = get_current_volume()
    return set_volume(curr - 10)


# -------------------------------
# MEDIA CONTROLS
# -------------------------------
import ctypes

def next_track():
    """Simulate hardware Media Next key."""
    try:
        ctypes.windll.user32.keybd_event(0xB0, 0, 0, 0) # Press
        ctypes.windll.user32.keybd_event(0xB0, 0, 2, 0) # Release
        print("[SYSTEM] ⏭️ Next track triggered (WinAPI)")
        return "Next track played."
    except Exception as e:
        print(f"[ERROR] WinAPI Next failed: {e}")
        return str(e)

def prev_track():
    """Simulate hardware Media Prev key."""
    try:
        ctypes.windll.user32.keybd_event(0xB1, 0, 0, 0) # Press
        ctypes.windll.user32.keybd_event(0xB1, 0, 2, 0) # Release
        print("[SYSTEM] ⏮️ Previous track triggered (WinAPI)")
        return "Previous track played."
    except Exception as e:
        print(f"[ERROR] WinAPI Prev failed: {e}")
        return str(e)

async def _get_playback_status():
    try:
        sessions = await wmc.GlobalSystemMediaTransportControlsSessionManager.request_async()
        current_session = sessions.get_current_session()
        if current_session:
            info = current_session.get_playback_info()
            return info.playback_status # 4 = Playing, 5 = Paused
    except Exception as e:
        print(f"[MEDIA ERR] {e}")
    return None

def get_media_status():
    try:
        # Create a new event loop for this sync call
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        status = loop.run_until_complete(_get_playback_status())
        loop.close()
        if status == 4: return "playing"
        if status == 5: return "paused"
    except:
        pass
    return "unknown"

def play_music():
    """Play music only if currently paused/stopped."""
    status = get_media_status()
    if status == "playing":
        return "error: The resonance is already flowing, archmage."
        
    try:
        ctypes.windll.user32.keybd_event(0xB3, 0, 0, 0) # Press
        ctypes.windll.user32.keybd_event(0xB3, 0, 2, 0) # Release
        print("[SYSTEM] ▶️ Play triggered (State-Aware)")
        return "Resonance initiated."
    except Exception as e:
        return str(e)

def pause_music():
    """Pause music only if currently playing."""
    status = get_media_status()
    if status == "paused":
        return "error: The spirits of the song are already still."
        
    try:
        ctypes.windll.user32.keybd_event(0xB3, 0, 0, 0) # Press
        ctypes.windll.user32.keybd_event(0xB3, 0, 2, 0) # Release
        print("[SYSTEM] ⏸️ Pause triggered (State-Aware)")
        return "Resonance stilled."
    except Exception as e:
        return str(e)


# -------------------------------
# APPLICATION CONTROLS
# -------------------------------
def open_app(app_name):
    result = launch_app(app_name)
    return result.get("message", f"Attempted to summon {app_name}")

def close_app():
    """ALT + F4 fallback."""
    try:
        ctypes.windll.user32.keybd_event(0x12, 0, 0, 0) # Alt
        ctypes.windll.user32.keybd_event(0x73, 0, 0, 0) # F4
        ctypes.windll.user32.keybd_event(0x73, 0, 2, 0) # F4 release
        ctypes.windll.user32.keybd_event(0x12, 0, 2, 0) # Alt release
        return "Active application closed."
    except:
        return "Failed to close application."

def minimize_app():
    """Alt + Space + N (Standard Windows minimize shortcut sequence)."""
    try:
        # Press Alt + Space to open system menu
        ctypes.windll.user32.keybd_event(0x12, 0, 0, 0) # Alt
        ctypes.windll.user32.keybd_event(0x20, 0, 0, 0) # Space
        ctypes.windll.user32.keybd_event(0x20, 0, 2, 0) # Space Release
        ctypes.windll.user32.keybd_event(0x12, 0, 2, 0) # Alt Release
        
        # Give it a tiny moment to open the menu
        import time
        time.sleep(0.05)
        
        # Press 'N' to select minimize
        ctypes.windll.user32.keybd_event(0x4E, 0, 0, 0) # N
        ctypes.windll.user32.keybd_event(0x4E, 0, 2, 0) # N Release
        
        return "Application minimized."
    except:
        return "Failed to minimize application."

def lock_screen():
    if SYSTEM == "Windows":
        import ctypes
        ctypes.windll.user32.LockWorkStation()
    return "Screen locked."


# -------------------------------
# WEB SPELLS
# -------------------------------
def open_youtube():
    webbrowser.open("https://www.youtube.com")
    return "YouTube opened."

def open_google():
    webbrowser.open("https://www.google.com")
    return "Google opened."

def open_spotify():
    webbrowser.open("https://open.spotify.com")
    return "Spotify opened."

def open_web_portal(target):
    if not target:
        return "Gateway target missing."
        
    portals = {
        "youtube": "https://www.youtube.com",
        "spotify": "https://open.spotify.com",
        "google": "https://www.google.com",
        "github": "https://www.github.com",
        "stackoverflow": "https://stackoverflow.com",
        "chatgpt": "https://chat.openai.com",
        "reddit": "https://www.reddit.com",
        "x": "https://x.com",
        "twitter": "https://twitter.com",
        "instagram": "https://www.instagram.com",
        "facebook": "https://www.facebook.com"
    }
    
    slug = target.lower().strip()
    url = portals.get(slug, f"https://www.google.com/search?q={target}")
    webbrowser.open(url)
    return f"Portal opened to {target}."


# -------------------------------
# ACTION MAP
# -------------------------------
ACTION_MAP = {
    "health_check": health_check,
    "system_info": system_info,
    "clear_cache": clear_cache,
    "brightness_inc": brightness_inc,
    "brightness_max": brightness_max,
    "brightness_min": brightness_min,
    "voice_stop": voice_stop,
    "flashlight_on": lambda: "Flashlight not supported on desktop.",
    "flashlight_off": lambda: "Flashlight not supported on desktop.",
    "open_youtube": open_youtube,
    "open_google": open_google,
    "open_spotify": open_spotify,
    "close_app": close_app,
    "minimize_app": minimize_app,
    "volume_max": volume_maximum,
    "volume_min": volume_minimum,
    "volume_mute": system_controls.volume_mute,
    "volume_inc": volume_up,
    "volume_dec": volume_down,
    "next_track": next_track,
    "prev_track": prev_track,
    "play_music": play_music,
    "pause_music": pause_music,
    "lock_screen": lock_screen,
    "open_youtube_play": lambda: "Portal manifested.",
    "open_web_portal": lambda: "Portal requires a target.",
}

def execute_system_action(action, parameter=None):
    if action == "open_app" and parameter:
        return open_app(parameter)
    elif action == "open_web_portal" and parameter:
        return open_web_portal(parameter)
    elif action == "open_youtube_play" and parameter:
        return parameter
    elif action == "brightness_set" and parameter is not None:
        return set_brightness(int(parameter))

    if action == "battery_health":
        return battery_health()

    if action == "greet_user":
        from system_greetings import greet_user
        if parameter and "|" in parameter:
            u_name, s_name = parameter.split("|", 1)
            return greet_user(u_name, s_name)
        return greet_user(parameter or "Wizard")

    func = ACTION_MAP.get(action)
    if func:
        print(f"[DEBUG] Executing action from map: {action}")
        return func()

    return f"Action '{action}' not implemented."


