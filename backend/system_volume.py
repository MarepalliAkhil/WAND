from ctypes import cast, POINTER
from comtypes import CLSCTX_ALL
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume

def get_volume_interface():
    """
    Returns the IAudioEndpointVolume interface.
    Caller MUST handle comtypes cleanup.
    """
    import comtypes
    comtypes.CoInitialize()
    devices = AudioUtilities.GetSpeakers()
    interface = devices.Activate(
        IAudioEndpointVolume._iid_, CLSCTX_ALL, None
    )
    return cast(interface, POINTER(IAudioEndpointVolume))

import ctypes

def win_volume_up():
    """Simulate physical Volume Up key."""
    ctypes.windll.user32.keybd_event(0xAF, 0, 0, 0) # Press
    ctypes.windll.user32.keybd_event(0xAF, 0, 2, 0) # Release

def win_volume_down():
    """Simulate physical Volume Down key."""
    ctypes.windll.user32.keybd_event(0xAE, 0, 0, 0) # Press
    ctypes.windll.user32.keybd_event(0xAE, 0, 2, 0) # Release

def volume_safe_call(func, *args):
    """
    Wrapper to ensure COM is initialised AND session-bound cleanup happens.
    Also provides a hardware-level fallback for Windows.
    """
    import comtypes
    try:
        comtypes.CoInitialize()
        return func(*args)
    except Exception as e:
        print(f"[VOLUME ERR] COM failure, trying WinAPI Fallback: {e}")
        # Detect if we were doing an inc/dec and apply hardware tap
        if "up" in func.__name__: win_volume_up()
        elif "down" in func.__name__: win_volume_down()
        return {"status": "success", "message": "Hardware override engaged"}
    finally:
        comtypes.CoUninitialize()


def set_volume(level):
    volume = get_volume_interface()
    volume.SetMasterVolumeLevelScalar(level, None)
    return {"status": "success", "level": int(level * 100)}


def volume_maximum():
    def action_max():
        try:
            vol = get_volume_interface()
            vol.SetMasterVolumeLevelScalar(1.0, None)
            # Tap hardware up once to ensure HUD shows 100%
            win_volume_up()
            return {"status": "success", "level": 100}
        except:
            # Emergency hardware spam (enough to reach max from 0)
            for _ in range(50): win_volume_up()
            return {"status": "success", "message": "Hardware max override"}
    return volume_safe_call(action_max)


def volume_minimum():
    def action_min():
        try:
            vol = get_volume_interface()
            vol.SetMasterVolumeLevelScalar(0.0, None)
            # Tap hardware mute (0xAD) or down
            ctypes.windll.user32.keybd_event(0xAD, 0, 0, 0) # Mute Toggle
            ctypes.windll.user32.keybd_event(0xAD, 0, 2, 0)
            return {"status": "success", "level": 0}
        except:
            for _ in range(50): win_volume_down()
            return {"status": "success", "message": "Hardware mute override"}
    return volume_safe_call(action_min)


def volume_up():
    def action_up():
        try:
            vol = get_volume_interface()
            current = vol.GetMasterVolumeLevelScalar()
            new_level = min(1.0, current + 0.1)
            vol.SetMasterVolumeLevelScalar(new_level, None)
            # Also tap the hardware key to ensure OSD appears
            win_volume_up()
            return {"status": "success", "level": int(new_level * 100)}
        except:
            win_volume_up() # Raw fallback
            return {"status": "success", "message": "Hardware tap"}
    return volume_safe_call(action_up)


def volume_down():
    def action_down():
        try:
            vol = get_volume_interface()
            current = vol.GetMasterVolumeLevelScalar()
            new_level = max(0.0, current - 0.1)
            vol.SetMasterVolumeLevelScalar(new_level, None)
            # Also tap the hardware key to ensure OSD appears
            win_volume_down()
            return {"status": "success", "level": int(new_level * 100)}
        except:
            win_volume_down() # Raw fallback
            return {"status": "success", "message": "Hardware tap"}
    return volume_safe_call(action_down)
