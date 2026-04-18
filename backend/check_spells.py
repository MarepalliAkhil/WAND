import sqlite3
import os

db_path = os.path.join('backend', 'wand.db')
conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

query = "SELECT id, name, aliases, action FROM spells WHERE name LIKE '%Play%' OR aliases LIKE '%play%' OR action LIKE '%play%'"
rows = cursor.execute(query).fetchall()

print("| ID | Name | Action | Aliases |")
print("|---|---|---|---|")
for row in rows:
    print(f"| {row['id']} | {row['name']} | {row['action']} | {row['aliases']} |")

conn.close()
