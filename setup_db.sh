#!/bin/bash

# Database initialization script
# Run this script to set up the PostgreSQL database

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo "Starting database setup..."

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    echo -e "${RED}PostgreSQL is not installed or not in PATH${NC}"
    exit 1
fi

# Create database
DB_NAME="data_engineering_platform"
DB_USER="user"
DB_PASSWORD="password"

echo "Creating database and user..."

psql -U postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || psql -U postgres -c "CREATE DATABASE $DB_NAME;"

psql -U postgres -tc "SELECT 1 FROM pg_roles WHERE rolname = '$DB_USER'" | grep -q 1 || psql -U postgres -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';"

psql -U postgres -c "ALTER ROLE $DB_USER SET client_encoding TO 'utf8';"
psql -U postgres -c "ALTER ROLE $DB_USER SET default_transaction_isolation TO 'read committed';"
psql -U postgres -c "ALTER ROLE $DB_USER SET default_transaction_deferrable TO on;"
psql -U postgres -c "ALTER ROLE $DB_USER SET default_transaction_read_uncommitted TO off;"
psql -U postgres -c "ALTER ROLE $DB_USER SET timezone TO 'UTC';"
psql -U postgres -c "ALTER DATABASE $DB_NAME OWNER TO $DB_USER;"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"

echo -e "${GREEN}Database setup completed!${NC}"
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo "Password: $DB_PASSWORD"
