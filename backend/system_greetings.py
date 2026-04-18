from datetime import datetime

def greet_user(user_name="Wizard", spell_name="Expecto Spectronum"):
    hour = datetime.now().hour

    if hour < 12:
        greeting = "Good Morning"
    elif hour < 17:
        greeting = "Good Afternoon"
    elif hour < 20:
        greeting = "Good Evening"
    else:
        greeting = "Good Night"

    return {
        "status": "success",
        "message": f"{greeting}, {user_name}! Welcome to W.A.N.D. ✨",
        "spell": spell_name
    }
