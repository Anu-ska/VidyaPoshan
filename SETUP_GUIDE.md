# Anganwadi Food Distribution Monitoring System - Setup Guide

## Overview

This is a comprehensive production-ready system for monitoring food distribution, nutrition tracking, and fraud detection in Anganwadi centers across India. The project consists of three main components:

1. **React Admin Dashboard** (v0 - This project)
2. **FastAPI Backend** (Separate setup required)
3. **React Native Mobile App** (Separate setup required)

---

## Part 1: Admin Dashboard (Currently Built)

### Quick Start

#### Demo Credentials
- **Email:** `admin@anganwadi.gov`
- **Password:** `demo123`

#### Features Implemented

✅ **Authentication**
- Login page with role-based access
- Session management with localStorage
- Logout functionality

✅ **Dashboard Overview**
- Real-time statistics (total centers, children served, alerts, attendance)
- Attendance trend charts
- Alert distribution visualization
- Low stock alerts
- Quick action buttons

✅ **Location Map View**
- Leaflet-based interactive map
- Center markers with geolocation
- Center details panel
- Center list with filtering

✅ **Alerts & Fraud Detection**
- Alert filtering by status and severity
- Alert statistics and charts
- Risk score visualization
- Severity distribution analysis

✅ **Performance Analytics**
- Center performance rankings
- Compliance metrics by center
- Fraud risk analysis scatter plot
- Multi-metric radar charts

✅ **Stock Management**
- Real-time stock level monitoring
- Critical/low/adequate status badges
- Stock consumption trends
- Center-wise filtering
- Inventory table with actions

✅ **Photo Verification**
- Face recognition status tracking
- Verification confidence scores
- Bulk upload interface
- Manual review queue

✅ **Reports**
- Report generation interface
- Custom report builder
- Report filtering and search
- Download and export functionality

---

## Part 2: Backend Setup (Required for Production)

### Database Setup

1. **Create PostgreSQL database** and run the migration:
   ```bash
   psql -U postgres -d anganwadi_db -f scripts/init-db.sql
   ```

2. **Tables created:**
   - `users` - User accounts and roles
   - `anganwadi_centers` - Center information
   - `food_stock` - Inventory management
   - `daily_distributions` - Distribution records
   - `alerts` - Fraud detection alerts
   - `photo_verifications` - Face recognition data
   - `performance_metrics` - Analytics data
   - `reports` - Generated reports
   - `audit_logs` - System audit trail

### FastAPI Backend Implementation

Create a separate FastAPI project with these endpoints:

#### Authentication APIs
```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout
GET    /api/auth/profile
```

#### Centers APIs
```
GET    /api/centers
GET    /api/centers/{id}
POST   /api/centers
PUT    /api/centers/{id}
```

#### Stock APIs
```
GET    /api/stock
GET    /api/stock/low-stock
PUT    /api/stock/{id}
```

#### Distributions APIs
```
GET    /api/distributions
POST   /api/distributions
GET    /api/distributions/{id}
```

#### Alerts APIs
```
GET    /api/alerts
GET    /api/alerts/{id}
PUT    /api/alerts/{id}
GET    /api/alerts/center/{centerId}
POST   /api/alerts
```

#### Photo APIs
```
GET    /api/photos
POST   /api/photos/upload
POST   /api/photos/{id}/verify
```

#### Analytics APIs
```
GET    /api/analytics/dashboard
GET    /api/analytics/metrics
GET    /api/analytics/alert-stats
GET    /api/analytics/center-performance
GET    /api/analytics/regional-summary
```

#### Reports APIs
```
GET    /api/reports
POST   /api/reports/generate
POST   /api/reports/export/{format}
```

### Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

For production:
```
NEXT_PUBLIC_API_URL=https://api.anganwadi.gov.in/api
```

---

## Part 3: Mobile App Setup (React Native)

Create a React Native app with Expo:

```bash
npx create-expo-app AnganwadiMobile
cd AnganwadiMobile
npm install expo-camera expo-location @react-native-camera-roll/camera-roll
```

Key features:
- Offline-first photo capture
- GPS location tagging
- Real-time distribution entry
- Local database sync

---

## Part 4: Deployment

### Admin Dashboard on Vercel

1. **Connect GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial Anganwadi system setup"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Connect repository to Vercel
   - Set environment variables:
     - `NEXT_PUBLIC_API_URL`: Backend API URL
   - Deploy!

### Backend Deployment

**Option 1: AWS EC2**
```bash
# Install Python dependencies
pip install -r requirements.txt

# Run FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000
```

**Option 2: AWS Lambda with Zappa**
```bash
pip install zappa
zappa init
zappa deploy production
```

**Option 3: Docker (Recommended)**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Database Deployment

**AWS RDS PostgreSQL:**
- Create RDS instance (db.t3.micro for development)
- Run migration script: `psql -h <rds-endpoint> -U admin -d anganwadi_db -f scripts/init-db.sql`

**AWS S3 for Photos:**
- Create S3 bucket: `anganwadi-photos`
- Enable CORS for photo uploads
- Set up IAM role for backend API access

---

## Part 5: Configuration & Customization

### Color Theme

Edit `/app/globals.css` to customize:
- Primary color (Government Green): `oklch(0.538 0.279 142.495)`
- Status colors (success, warning, danger)
- Sidebar styling

### API Configuration

Update `/lib/api-client.ts`:
```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
```

### Data Hooks

Use SWR hooks from `/hooks/use-anganwadi-data.ts` for data fetching:
```typescript
import { useDashboardData, useAlerts, useCenters } from '@/hooks/use-anganwadi-data';

const { dashboard, isLoading } = useDashboardData();
```

---

## Part 6: Advanced Features

### Face Recognition Integration

1. **Install libraries:**
   ```bash
   pip install face-recognition opencv-python
   ```

2. **Endpoint for verification:**
   ```python
   @app.post("/api/photos/{id}/verify")
   async def verify_photo(id: str, file: UploadFile):
       # Run face detection
       # Compare with enrollment database
       # Return verification status
   ```

### Fraud Detection Algorithm

1. **Anomaly Detection:**
   - Attendance pattern deviation
   - Distribution inconsistency
   - Stock usage anomalies
   - GPS location anomalies

2. **Scoring System:**
   - Each anomaly: 0-10 score
   - Overall fraud risk = weighted average
   - Alert generated if score > 7

### Real-time Alerts

Use WebSockets for live notifications:
```python
from fastapi import WebSocket

@app.websocket("/ws/alerts/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await websocket.accept()
    while True:
        data = await websocket.receive_json()
        # Broadcast to connected clients
```

---

## Part 7: Monitoring & Maintenance

### Logging

```python
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.get("/api/centers")
async def list_centers():
    logger.info("Centers list endpoint called")
    # ...
```

### Database Backup

```bash
# Daily backup
pg_dump anganwadi_db | gzip > backup_$(date +%Y%m%d).sql.gz

# Restore
gunzip -c backup_20240226.sql.gz | psql anganwadi_db
```

### Performance Optimization

1. **Add database indexes** (already in migration script)
2. **Implement API caching** with Redis
3. **Optimize image sizes** for S3 upload
4. **Use CDN** for static assets

---

## Part 8: Security Considerations

✅ **Implemented:**
- Password hashing (bcrypt in backend)
- JWT token authentication
- CORS configuration
- SQL injection prevention (parameterized queries)
- Input validation

⚠️ **To Implement:**
- Rate limiting on API endpoints
- Two-factor authentication (2FA)
- Role-based access control (RBAC)
- Data encryption at rest
- HTTPS/TLS enforcement
- Regular security audits

---

## Part 9: Testing

### Unit Tests (Backend)
```bash
pytest tests/ -v
```

### Integration Tests
```bash
pytest tests/integration/ -v
```

### E2E Tests (Frontend)
```bash
npx cypress run
```

---

## Part 10: Support & Troubleshooting

### Common Issues

**1. API Connection Error**
```
Solution: Check NEXT_PUBLIC_API_URL in .env.local
Ensure backend server is running on specified port
```

**2. Database Connection Failed**
```
Solution: Verify PostgreSQL service is running
Check connection string and credentials
```

**3. Face Recognition Not Working**
```
Solution: Install required libraries: pip install face-recognition opencv-python
Ensure Python version 3.8+
```

### Getting Help

- Check logs: `docker logs <container-id>`
- Review database: `psql -d anganwadi_db -c "\dt"`
- API health check: `GET /api/health`

---

## Part 11: Production Checklist

- [ ] Database backup strategy configured
- [ ] API rate limiting enabled
- [ ] Monitoring and alerting set up
- [ ] SSL certificates installed
- [ ] Authentication tokens expire (15 min recommended)
- [ ] Audit logging enabled
- [ ] Error tracking (Sentry) configured
- [ ] Performance monitoring active
- [ ] Load testing completed
- [ ] Disaster recovery plan documented

---

## Part 12: Future Enhancements

1. **Machine Learning Fraud Detection**
   - Train model on historical data
   - Real-time anomaly detection
   - Predictive risk scoring

2. **Mobile App Expansion**
   - Offline data collection
   - Real-time GPS tracking
   - Biometric authentication

3. **Advanced Analytics**
   - Predictive maintenance for stock
   - Regional comparison dashboards
   - Impact analysis reports

4. **Integration**
   - AADHAAR verification
   - Payment gateway integration
   - Public reporting portal

---

## Version Information

- **Next.js:** 16.x
- **React:** 19.x
- **TypeScript:** 5.x
- **Tailwind CSS:** 4.x
- **Python:** 3.11+
- **FastAPI:** 0.104+
- **PostgreSQL:** 14+

---

## License

Government of India - Ministry of Women & Child Development

---

## Contact

For support and inquiries:
- Email: support@anganwadi.gov.in
- Portal: https://anganwadi.gov.in

Last Updated: February 2024
