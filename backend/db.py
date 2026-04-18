import sqlite3
import os

# Single, unified database file path — always resolves relative to this file
DATABASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wand.db')


def get_db():
    """
    Open a connection to wand.db with Row factory enabled.
    Caller is responsible for closing the connection.
    Use as a context manager via 'with get_db() as db:' is NOT supported here —
    use the returned connection directly and call db.close() when done,
    or use the helper below in route handlers.
    """
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    return db


def init_db():
    """
    Initialise wand.db by creating all tables (safe, idempotent).
    Existing data is preserved — no DROP statements.
    Also seeds the spells table on first run.
    Called automatically when the Flask app starts.
    """
    db = get_db()
    try:
        cursor = db.cursor()

        # ── Users ─────────────────────────────────────────────────────────────
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name   TEXT NOT NULL,
                middle_name  TEXT,
                last_name    TEXT NOT NULL,
                email        TEXT UNIQUE NOT NULL,
                phone        TEXT UNIQUE NOT NULL,
                country_code TEXT NOT NULL,
                password     TEXT NOT NULL,
                created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # ── OTP ───────────────────────────────────────────────────────────────
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS otp (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                email      TEXT NOT NULL,
                otp        TEXT NOT NULL,
                expires_at DATETIME NOT NULL
            )
        """)

        # ── Contact / Feedback ────────────────────────────────────────────────
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS contact (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                name       TEXT NOT NULL,
                email      TEXT NOT NULL,
                message    TEXT NOT NULL,
                rating     INTEGER CHECK(rating BETWEEN 1 AND 5),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # ── Spells ────────────────────────────────────────────────────────────
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS spells (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                name        TEXT NOT NULL,
                category    TEXT NOT NULL,
                description TEXT,
                action      TEXT NOT NULL,
                aliases     TEXT
            )
        """)

        # Backward compatibility: add 'aliases' column if missing
        try:
            cursor.execute("ALTER TABLE spells ADD COLUMN aliases TEXT")
        except sqlite3.OperationalError:
            pass # column already exists

        # ── Spell History ─────────────────────────────────────────────────────
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS history (
                id        INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id   INTEGER NOT NULL,
                spell     TEXT NOT NULL,
                action    TEXT NOT NULL,
                status    TEXT DEFAULT 'success',
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        """)

        # Backward compatibility for existing databases: add 'status' column if missing
        try:
            cursor.execute("ALTER TABLE history ADD COLUMN status TEXT DEFAULT 'success'")
        except sqlite3.OperationalError:
            pass # column already exists

        db.commit()

        # ── Seed spells (Overwrites automatically on startup to ensure latest) ────
        cursor.execute("DELETE FROM spells")
        spells = [
            # HP Themed Spells
            ("Lumos Maxima", "Light & Display", "Increase brightness to maximum", "brightness_max", "lumos maxima, max brightness, full brightness"),
            ("Lumos Minima", "Light & Display", "Decrease brightness to minimum", "brightness_min", "lumos minima, min brightness, low brightness"),
            ("KNox", "Light & Display", "Stop voice assistant", "voice_stop", "knox, nox, stop, turn off, deactivate"),
            ("Expecto Spectronum", "Utility", "Greet user", "greet_user", "hello, greet me"),
            ("open <web app name>", "Web & Application", "Open web applications", "open_web_portal", "open app, alohomora, open web, open"),
            ("Silencio", "System Control", "Mute system volume", "volume_min", "mute, volume off, silence"),
            ("Sonorus Maxima", "System Control", "Set volume to 100%", "volume_max", "max volume, full volume, loud"),
            ("Sonorus", "System Control", "Increase system volume", "volume_inc", "increase volume, louder, volume up"),
            ("Quietus", "System Control", "Decrease system volume", "volume_dec", "decrease volume, lower, volume down"),
            
            # Additional Web & Apps
            ("Finite Appare",    "Web & Application","Close the current active app.",                "close_app", "close app, exit"),
            ("Minima",           "Web & Application","Minimize the active app.",                     "minimize_app", "minimize"),
            
            # Additional System
            ("Next Song",        "System Control",   "Play next track.",                             "next_track", "next song, skip"),
            ("Previous Song",    "System Control",   "Play previous track.",                         "prev_track", "previous song, back"),
            ("Play Music",       "System Control",   "Play or resume music.",                        "play_music", "play, resume"),
            ("Pause Music",      "System Control",   "Pause music playback.",                        "pause_music", "pause"),
            ("Lock Screen",      "System Control",   "Lock the device and stop voice mode.",         "lock_screen", "lock, screen lock"),
            
            # Special Effects
            ("Rainstorm",        "Special Effects",  "Realistic rain effect.",                       "fx_rain", "rain, storm"),
            ("Thunderstrike",    "Special Effects",  "Lightning and thunder effect.",                "fx_thunder", "thunder, lightning"),
            ("Snowfall",         "Special Effects",  "Snow animation.",                              "fx_snow", "snow"),
            ("Fog",              "Special Effects",  "Mystical fog effect.",                         "fx_fog", "foggy, mist"),
            ("Glass Break",      "Special Effects",  "Glass shattering effect.",                     "fx_glass", "break, glass"),
            ("Water Splash",     "Special Effects",  "Splash animation.",                            "fx_water", "splash, water"),
            ("Aurora Glow",      "Special Effects",  "Northern lights magical effect.",              "fx_aurora", "aurora"),
            ("Stardust",         "Special Effects",  "Sparkling magical particles.",                 "fx_stardust", "stardust, sparkle"),
            ("Crackers",         "Special Effects",  "Magical firecracker explosion.",               "fx_crackers", "crackers, fireworks"),
            ("Embers",           "Special Effects",  "Floating magical embers effect.",              "fx_ember", "embers, fire"),

            # Harry Potter Special Effects (High-Fidelity)
            ("Celestial Lumos",     "Harry Potter Special Effects", "Ignites a celestial magical light source.",      "fx_hp_lumos", "lumos, light, glow"),
            ("Shadow Nox",          "Harry Potter Special Effects", "Extinguishes light and brings shadow.",          "fx_hp_nox", "nox, dark, darkness"),
            ("Blast Expelliarmus",  "Harry Potter Special Effects", "Disarms with an energy blast.",                  "fx_hp_expelliarmus", "expelliarmus, blast, disarm"),
            ("Summon Accio",        "Harry Potter Special Effects", "Summons an object toward the caster.",           "fx_hp_accio", "accio, pull, summon"),
            ("Shield Protego",      "Harry Potter Special Effects", "Creates a magical shield of energy.",            "fx_hp_protego", "protego, shield, barrier"),
            ("Gate Alohomora",      "Harry Potter Special Effects", "Unlocks and opens sealed gates.",                "fx_hp_alohomora", "alohomora, unlock, open gate"),
            ("Fire Incendio",       "Harry Potter Special Effects", "Conjures magical fire.",                         "fx_hp_incendio", "incendio, fire, burn"),
            ("Wave Aguamenti",      "Harry Potter Special Effects", "Produces a stream of magical water.",            "fx_hp_aguamenti", "aguamenti, water, splash"),
            ("Spirit Patronum",     "Harry Potter Special Effects", "Summons a protective spirit wave.",              "fx_hp_expecto_patronum", "patronum, spirit, wave"),
            ("Dispell Finite",      "Harry Potter Special Effects", "Dispels all active magical effects.",             "fx_hp_finite", "finite, stop effects, clear"),
        ]
        cursor.executemany(
            "INSERT INTO spells (name, category, description, action, aliases) VALUES (?, ?, ?, ?, ?)",
            spells
        )
        db.commit()
        print("[DB] Spells strictly synchronized.")

        print(f"[DB] Database initialised at: {DATABASE}")

    finally:
        db.close()
