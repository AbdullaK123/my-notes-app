#!/bin/bash

set -e

if [ "$(docker inspect -f '{{.State.Running}}' dev_app_db 2>/dev/null)" = "true" ]; then
    echo "Development database is already running"
    exit 0
fi

echo "Freeing port 5432..."
docker stop $(docker ps -q --filter publish=5432) 2>/dev/null
sudo systemctl stop postgresql 2>/dev/null
sudo fuser -k -9 5432/tcp 2>/dev/null

echo "Starting development database..."
docker start dev_app_db 2>/dev/null || docker run -d \
    --name dev_app_db \
    -e POSTGRES_USER=dev_user \
    -e POSTGRES_PASSWORD=password \
    -e POSTGRES_DB=app_db \
    -p 5432:5432 \
    -v data:/var/lib/postgresql \
    pgvector/pgvector:pg18