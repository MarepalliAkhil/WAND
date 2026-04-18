from ctypes import cast, POINTER
from comtypes import CLSCTX_ALL
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume

import comtypes

def get_volume_interface():
    try:
        # Initialize COM for the current thread (Flask uses threads)
        comtypes.CoInitialize()
        devices = AudioUtilities.GetSpeakers()
        interface = devices.Activate(
            IAudioEndpointVolume._iid_, CLSCTX_ALL, None
        )
        return cast(interface, POINTER(IAudioEndpointVolume))
    except Exception as e:
        print(f"[ERROR] Volume hardware interface failed: {e}")
        return None

def volume_max():
    volume = get_volume_interface()
    if volume:
        volume.SetMasterVolumeLevelScalar(1.0, None)
        return {"status": "success", "message": "Volume set to maximum"}
    return {"status": "error", "message": "Hardware mismatch"}

def volume_min():
    volume = get_volume_interface()
    if volume:
        volume.SetMasterVolumeLevelScalar(0.0, None)
        return {"status": "success", "message": "Volume set to minimum"}
    return {"status": "error", "message": "Hardware mismatch"}

def volume_mute():
    volume = get_volume_interface()
    if volume:
        volume.SetMute(1, None)
        return {"status": "success", "message": "System muted"}
    return {"status": "error", "message": "Hardware mismatch"}

def volume_inc():
    volume = get_volume_interface()
    if volume:
        current = volume.GetMasterVolumeLevelScalar()
        volume.SetMasterVolumeLevelScalar(min(1.0, current + 0.1), None)
        return {"status": "success", "message": "Volume increased"}
    return {"status": "error", "message": "Hardware mismatch"}

def volume_dec():
    volume = get_volume_interface()
    if volume:
        current = volume.GetMasterVolumeLevelScalar()
        volume.SetMasterVolumeLevelScalar(max(0.0, current - 0.1), None)
        return {"status": "success", "message": "Volume decreased"}
    return {"status": "error", "message": "Hardware mismatch"}
