# Database Migration Guide

This guide will help you migrate from Supabase (third-party hosted) to a self-hosted PostgreSQL database.

## Option 1: Self-hosted PostgreSQL with Supabase Client

### Prerequisites
- PostgreSQL 13+ installed on your server
- Node.js and npm installed

### Setup Steps

1. **Install PostgreSQL**
   ```bash
   # On macOS with Homebrew
   brew install postgresql
   brew services start postgresql
   
   # On Ubuntu/Debian
   sudo apt update
   sudo apt install postgresql postgresql-contrib
   sudo systemctl start postgresql
   ```

2. **Create Database and User**
   ```bash
   # Connect to PostgreSQL as superuser
   sudo -u postgres psql
   
   # Create database and user
   CREATE DATABASE guruai;
   CREATE USER guruai_user WITH PASSWORD 'your_secure_password';
   GRANT ALL PRIVILEGES ON DATABASE guruai TO guruai_user;
   \q
   ```

3. **Run Database Setup Script**
   ```bash
   # Connect to your database and run the setup script
   psql -h localhost -U guruai_user -d guruai -f database/setup.sql
   ```

4. **Configure Environment Variables**
   ```bash
   # Copy the example environment file
   cp frontend/env.example frontend/.env.local
   
   # Edit the file with your database credentials
   nano frontend/.env.local
   ```

5. **Update Environment Variables**
   ```env
   VITE_DATABASE_URL=postgresql://guruai_user:your_secure_password@localhost:5432/guruai
   VITE_DATABASE_HOST=localhost
   VITE_DATABASE_PORT=5432
   VITE_DATABASE_NAME=guruai
   VITE_DATABASE_USER=guruai_user
   VITE_DATABASE_PASSWORD=your_secure_password
   VITE_JWT_SECRET=your-super-secret-jwt-key-here
   ```

## Option 2: Direct PostgreSQL Client (Recommended for Production)

If you want to completely remove Supabase dependencies:

1. **Install PostgreSQL Client**
   ```bash
   npm install postgres
   npm install @types/pg --save-dev
   ```

2. **Update Database Client**
   Uncomment the PostgreSQL client code in `src/integrations/database/client.ts`

3. **Update All Database Calls**
   Replace Supabase client calls with direct SQL queries using the `postgres` client.

## Option 3: Docker PostgreSQL (Easy Setup)

1. **Create Docker Compose File**
   ```yaml
   # docker-compose.yml
   version: '3.8'
   services:
     postgres:
       image: postgres:15
       environment:
         POSTGRES_DB: guruai
         POSTGRES_USER: guruai_user
         POSTGRES_PASSWORD: your_secure_password
       ports:
         - "5432:5432"
       volumes:
         - postgres_data:/var/lib/postgresql/data
         - ./database/setup.sql:/docker-entrypoint-initdb.d/setup.sql
   
   volumes:
     postgres_data:
   ```

2. **Start Database**
   ```bash
   docker-compose up -d
   ```

## Migration from Supabase

If you have existing data in Supabase:

1. **Export Data from Supabase**
   ```sql
   -- Export each table
   COPY (SELECT * FROM profiles) TO '/tmp/profiles.csv' WITH CSV HEADER;
   COPY (SELECT * FROM classes) TO '/tmp/classes.csv' WITH CSV HEADER;
   COPY (SELECT * FROM sessions) TO '/tmp/sessions.csv' WITH CSV HEADER;
   ```

2. **Import to Self-hosted Database**
   ```bash
   psql -h localhost -U guruai_user -d guruai -c "\COPY profiles FROM '/tmp/profiles.csv' WITH CSV HEADER;"
   psql -h localhost -U guruai_user -d guruai -c "\COPY classes FROM '/tmp/classes.csv' WITH CSV HEADER;"
   psql -h localhost -U guruai_user -d guruai -c "\COPY sessions FROM '/tmp/sessions.csv' WITH CSV HEADER;"
   ```

## Security Considerations

1. **Use Strong Passwords**
2. **Enable SSL in Production**
3. **Configure Firewall Rules**
4. **Regular Backups**
5. **Update JWT Secret**

## Testing the Setup

1. **Start the Application**
   ```bash
   cd frontend
   npm run dev
   ```

2. **Test Database Connection**
   - Try creating a new account
   - Create a class
   - Start a session

## Troubleshooting

- **Connection Issues**: Check firewall and PostgreSQL configuration
- **Authentication Errors**: Verify user permissions and passwords
- **Schema Issues**: Ensure all tables and functions are created properly

## Production Deployment

For production deployment:

1. Use a managed PostgreSQL service (AWS RDS, Google Cloud SQL, etc.)
2. Enable SSL connections
3. Set up automated backups
4. Configure monitoring and logging
5. Use environment-specific configuration files
