#!/bin/sh
set -e
mkdir -p "$(dirname "${SQLITE_NAME:-/app/db.sqlite3}")"
python manage.py migrate --noinput
exec gunicorn config.wsgi:application --bind 0.0.0.0:8000
