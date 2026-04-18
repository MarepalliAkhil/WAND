"""
One-off migration: adds country_code column + phone UNIQUE to existing wand.db.
Safe to run multiple times (idempotent).
"""
import sqlite3, os

DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wand.db')
db = sqlite3.connect(DB)

# 1. Check existing columns
cols = [row[1] for row in db.execute("PRAGMA table_info(users)").fetchall()]
print("Current users columns:", cols)

# 2. Add country_code if missing
if 'country_code' not in cols:
    db.execute("ALTER TABLE users ADD COLUMN country_code TEXT NOT NULL DEFAULT ''")
    db.commit()
    print("Added column: country_code")
else:
    print("country_code already present -- skipped")

# 3. Rebuild users table to enforce UNIQUE on phone (SQLite can't ALTER CONSTRAINT)
index_names = [r[1] for r in db.execute("PRAGMA index_list(users)").fetchall()]
print("Existing indexes:", index_names)

# Check if phone is already UNIQUE via index
phone_unique = False
for name in index_names:
    info = db.execute(f"PRAGMA index_info({name})").fetchall()
    cols_in_index = [r[2] for r in info]
    if 'phone' in cols_in_index:
        # Check if index is unique
        index_list = db.execute("PRAGMA index_list(users)").fetchall()
        for idx in index_list:
            if idx[1] == name and idx[2] == 1:  # idx[2]=1 means UNIQUE
                phone_unique = True
                break

if not phone_unique:
    print("Rebuilding users table to enforce UNIQUE on phone...")
    db.executescript("""
        BEGIN;

        CREATE TABLE IF NOT EXISTS users_new (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name   TEXT NOT NULL,
            middle_name  TEXT,
            last_name    TEXT NOT NULL,
            email        TEXT UNIQUE NOT NULL,
            phone        TEXT UNIQUE NOT NULL,
            country_code TEXT NOT NULL DEFAULT '',
            password     TEXT NOT NULL,
            created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        INSERT OR IGNORE INTO users_new
            (id, first_name, middle_name, last_name, email, phone, country_code, password, created_at)
        SELECT
            id, first_name, middle_name, last_name, email, phone,
            COALESCE(country_code, '') AS country_code,
            password, created_at
        FROM users;

        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;

        COMMIT;
    """)
    print("users table rebuilt with UNIQUE phone + country_code")
else:
    print("phone UNIQUE already enforced -- skipped")

db.close()

# Verify final schema
db2 = sqlite3.connect(DB)
final_cols = [row[1] for row in db2.execute("PRAGMA table_info(users)").fetchall()]
final_idx  = [r[1] for r in db2.execute("PRAGMA index_list(users)").fetchall()]
db2.close()
print("\nFinal users columns:", final_cols)
print("Final indexes:", final_idx)
print("Migration complete. Database:", DB)
