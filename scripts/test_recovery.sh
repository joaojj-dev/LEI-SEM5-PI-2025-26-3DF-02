#!/bin/bash

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

if [ -f "$PROJECT_ROOT/.env" ]; then
    set -a
    source "$PROJECT_ROOT/.env"
    set +a
fi

DB_CONTAINER_NAME=${DB_CONTAINER_NAME:-absantee-postgres}
POSTGRES_USER=${POSTGRES_USER:-postgres}
BACKUP_DIR=${BACKUP_DIR:-"$SCRIPT_DIR/backups"}
LOG_FILE=${RECOVERY_LOG_FILE:-"$PROJECT_ROOT/deploy-logs/recovery_test.log"}
TEMP_DB_NAME="restore_test_$(date +%s)"

CLOUD_DESTINATION=${CLOUD_DESTINATION:-"gdrive:absantee-backups"}

mkdir -p "$(dirname "$LOG_FILE")"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

send_alert() {
    local message="$1"
    log "ALERT: $message"
    
    local ALERT_SCRIPT=${ALERT_SCRIPT:-"$SCRIPT_DIR/send_alert.sh"}
    
    if [ -x "$ALERT_SCRIPT" ]; then
        log "Triggering alert script: $ALERT_SCRIPT"
        "$ALERT_SCRIPT" "$message"
    else
        echo "ALERT: $message" >&2
        log "No executable alert script found at $ALERT_SCRIPT. Alert logged only."
    fi
}

log "Starting recovery test process..."

mkdir -p "$BACKUP_DIR"

LATEST_BACKUP=$(find "$BACKUP_DIR" -name "*.sql.gz" -type f -printf '%T@ %p\n' | sort -n | tail -1 | cut -f2- -d" ")

if [ -z "$LATEST_BACKUP" ]; then
    log "No local backups found in $BACKUP_DIR. Checking cloud storage..."
    
    if command -v rclone &> /dev/null; then
        log "Listing files in $CLOUD_DESTINATION..."
        LATEST_CLOUD_FILE=$(rclone lsl "$CLOUD_DESTINATION" | grep ".sql.gz$" | sort -k2,3 | tail -1 | awk '{print $4}')
        
        if [ -n "$LATEST_CLOUD_FILE" ]; then
            log "Found latest cloud backup: $LATEST_CLOUD_FILE. Downloading..."
            if rclone copy "$CLOUD_DESTINATION/$LATEST_CLOUD_FILE" "$BACKUP_DIR"; then
                LATEST_BACKUP="$BACKUP_DIR/$LATEST_CLOUD_FILE"
                log "Successfully downloaded: $LATEST_BACKUP"
            else
                log "Error: Failed to download $LATEST_CLOUD_FILE from cloud."
            fi
        else
            log "No .sql.gz backup files found in cloud storage."
        fi
    else
        log "rclone not installed. Cannot fetch from cloud."
    fi
fi

if [ -z "$LATEST_BACKUP" ]; then
    log "Error: No backup files found (local or cloud)."
    send_alert "Recovery Test Failed: No backups found."
    exit 1
fi

log "Latest backup found: $LATEST_BACKUP"

log "Creating temporary database '$TEMP_DB_NAME' in container '$DB_CONTAINER_NAME'..."
if docker exec "$DB_CONTAINER_NAME" psql -U "$POSTGRES_USER" -c "CREATE DATABASE \"$TEMP_DB_NAME\";"; then
    log "Temporary database created."
else
    log "Error: Failed to create temporary database."
    send_alert "Recovery Test Failed: Could not create temp DB."
    exit 1
fi

log "Restoring backup to '$TEMP_DB_NAME'..."
set +e 
zcat "$LATEST_BACKUP" | docker exec -i "$DB_CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$TEMP_DB_NAME" > /dev/null 2>&1
RESTORE_EXIT_CODE=$?
set -e

if [ $RESTORE_EXIT_CODE -eq 0 ]; then
    log "Restore operation completed successfully."
else
    log "Error: Restore operation failed with exit code $RESTORE_EXIT_CODE."
    send_alert "Recovery Test Failed: Restore operation failed."
    docker exec "$DB_CONTAINER_NAME" psql -U "$POSTGRES_USER" -c "DROP DATABASE IF EXISTS \"$TEMP_DB_NAME\";" || true
    exit 1
fi

log "Validating restored data..."
TABLE_COUNT=$(docker exec "$DB_CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$TEMP_DB_NAME" -t -c "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';")
TABLE_COUNT=$(echo "$TABLE_COUNT" | xargs)

if [[ "$TABLE_COUNT" -gt 0 ]]; then
    log "Validation Successful: Found $TABLE_COUNT tables in restored database."
    
    CRITICAL_TABLE_CHECK=$(docker exec "$DB_CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$TEMP_DB_NAME" -t -c "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'ActivationTokens');")
    CRITICAL_TABLE_CHECK=$(echo "$CRITICAL_TABLE_CHECK" | xargs)
    
    if [[ "$CRITICAL_TABLE_CHECK" == "t" ]]; then
         log "Deep Validation Successful: Critical table 'ActivationTokens' found."
    else
         log "Warning: Critical table 'ActivationTokens' not found. Restore might be incomplete."
    fi
    
else
    log "Validation Failed: No tables found in restored database."
    send_alert "Recovery Test Failed: Database is empty after restore."
    docker exec "$DB_CONTAINER_NAME" psql -U "$POSTGRES_USER" -c "DROP DATABASE IF EXISTS \"$TEMP_DB_NAME\";" || true
    exit 1
fi

log "Cleaning up temporary database..."
if docker exec "$DB_CONTAINER_NAME" psql -U "$POSTGRES_USER" -c "DROP DATABASE IF EXISTS \"$TEMP_DB_NAME\";"; then
    log "Cleanup successful."
else
    log "Warning: Failed to drop temporary database '$TEMP_DB_NAME'. Manual cleanup required."
fi

log "Recovery test completed successfully."
exit 0

