import psutil

def get_system_health():
    """
    Fetches real-time system health metrics using psutil.
    Returns a dictionary with Battery, CPU, and RAM stats.
    """
    try:
        # Battery Stats
        battery = psutil.sensors_battery()
        battery_data = {
            "percent": battery.percent if battery else 0,
            "power_plugged": battery.power_plugged if battery else False,
            "has_battery": battery is not None
        }

        # CPU Stats
        cpu_usage = psutil.cpu_percent(interval=0.1)

        # RAM Stats
        memory = psutil.virtual_memory()
        ram_data = {
            "percent": memory.percent,
            "total_gb": round(memory.total / (1024 ** 3), 2),
            "used_gb": round(memory.used / (1024 ** 3), 2)
        }

        return {
            "status": "success",
            "battery": battery_data,
            "cpu": cpu_usage,
            "ram": ram_data
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
