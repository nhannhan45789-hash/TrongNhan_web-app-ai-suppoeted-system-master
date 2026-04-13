# Docker Setup Guide

This guide explains how to run the application using Docker and Docker Compose.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+

## Quick Start

### Production

1. Copy environment files:
```bash
cp api/.env.example api/.env
cp web-dashboard/.env.example web-dashboard/.env
```

2. Update environment variables in `api/.env` and `web-dashboard/.env`

3. Build and start all services:
```bash
docker-compose up -d
```

4. Access the application:
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:3000/api
   - API Docs: http://localhost:3000/docs

### Development

1. Copy environment files (same as above)

2. Start services in development mode:
```bash
docker-compose -f docker-compose.dev.yml up -d
```

3. Services will run with hot reload enabled

## Services

### Database (MySQL)
- **Container**: `web-app-db` (production) / `web-app-db-dev` (development)
- **Port**: 3306
- **Data**: Persisted in Docker volume `mysql_data`

### Backend API (NestJS)
- **Container**: `web-app-api` (production) / `web-app-api-dev` (development)
- **Port**: 3000
- **Health Check**: http://localhost:3000/api

### Frontend (Next.js)
- **Container**: `web-app-frontend` (production) / `web-app-frontend-dev` (development)
- **Port**: 3001
- **Health Check**: http://localhost:3001

## Environment Variables

### Backend API (.env in api/)

Required variables:
- `DB_HOST`: Database host (use `database` in Docker)
- `DB_PORT`: Database port (3306)
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password
- `DB_DATABASE`: Database name
- `JWT_SECRET`: JWT secret key

Optional (for AI features):
- `GOOGLE_APPLICATION_CREDENTIALS`: Path to Google Cloud credentials
- `GOOGLE_CLOUD_PROJECT_ID`: Google Cloud project ID
- `OPENAI_API_KEY`: OpenAI API key
- `OPENAI_MODEL`: OpenAI model (default: gpt-3.5-turbo)

### Frontend (.env in web-dashboard/)

Required variables:
- `NEXT_PUBLIC_API_URL`: Backend API URL (use `http://localhost:3000/api` in Docker)

## Docker Compose Commands

### Start services
```bash
# Production
docker-compose up -d

# Development
docker-compose -f docker-compose.dev.yml up -d
```

### Stop services
```bash
# Production
docker-compose down

# Development
docker-compose -f docker-compose.dev.yml down
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f database
```

### Rebuild services
```bash
# Production
docker-compose build --no-cache

# Development
docker-compose -f docker-compose.dev.yml build --no-cache
```

### Access database
```bash
docker-compose exec database mysql -u app_user -p web_app_db
```

### Access container shell
```bash
# API container
docker-compose exec api sh

# Frontend container
docker-compose exec frontend sh
```

## Volumes

- `mysql_data`: MySQL data persistence
- `api_node_modules`: API node_modules (development only)
- `frontend_node_modules`: Frontend node_modules (development only)
- `frontend_next`: Next.js build cache (development only)

## Health Checks

All services include health checks:
- Database: MySQL ping
- API: HTTP GET to /api
- Frontend: HTTP GET to root

## Troubleshooting

### Database connection issues
- Ensure database container is healthy: `docker-compose ps`
- Check database logs: `docker-compose logs database`
- Verify environment variables in `api/.env`

### API not starting
- Check API logs: `docker-compose logs api`
- Verify all required environment variables are set
- Ensure database is healthy before API starts

### Frontend not connecting to API
- Verify `NEXT_PUBLIC_API_URL` in `web-dashboard/.env`
- Check network connectivity: `docker-compose exec frontend ping api`
- Review frontend logs: `docker-compose logs frontend`

### Port conflicts
- Change ports in `docker-compose.yml`:
  - `API_PORT`: Backend port (default: 3000)
  - `FRONTEND_PORT`: Frontend port (default: 3001)
  - `DB_PORT`: Database port (default: 3306)

## Production Deployment

1. Set `APP_ENV=production` in `api/.env`
2. Use strong `JWT_SECRET`
3. Configure proper database credentials
4. Set up SSL/TLS for production
5. Use environment-specific compose file or override with production values

## Notes

- Google Cloud credentials file should be mounted as volume in production
- Database initialization script runs automatically on first start
- Development mode includes hot reload for both frontend and backend
- All services are on the same Docker network for internal communication
