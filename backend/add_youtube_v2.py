import sqlite3
import os

db_path = os.path.join('backend', 'wand.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check if it exists first
cursor.execute("SELECT id FROM spells WHERE action = 'open_youtube_play'")
row = cursor.fetchone()

if not row:
    print("Adding 'Play on YouTube' spell to the archives...")
    cursor.execute("""
        INSERT INTO spells (name, category, description, action, aliases)
        VALUES (
            'Play on YouTube', 
            'Web & Application', 
            'Search and autoplay a video on YouTube.', 
            'open_youtube_play', 
            'play video name youtube, play youtube, play video, play on youtube, search youtube'
        )
    """)
    conn.commit()
    print("Spell added successfully.")
else:
    print("'Play on YouTube' spell already exists.")

conn.close()
