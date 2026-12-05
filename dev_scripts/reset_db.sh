#!/bin/bash

set -e

if [ "$(docker inspect -f '{{.State.Running}}' dev_app_db 2>/dev/null)" = "false" ]; then
    echo "Development database is not running"
    exit 0
fi

echo "Removing old development database..."
docker rm -fv dev_app_db && docker volume rm data

echo "Starting a fresh one..."
docker start dev_app_db 2>/dev/null || docker run -d \
    --name dev_app_db \
    -e POSTGRES_USER=dev_user \
    -e POSTGRES_PASSWORD=password \
    -e POSTGRES_DB=app_db \
    -p 5432:5432 \
    -v data:/var/lib/postgresql \
    pgvector/pgvector:pg18

