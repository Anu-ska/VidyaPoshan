# Anganwadi Food Distribution Monitoring System - Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│              Anganwadi Monitoring System                     │
├──────────────────┬────────────────────┬─────────────────────┤
│                  │                    │                     │
│  Admin Web       │  Mobile App        │  Coordinator       │
│  Dashboard       │  (React Native)    │  Portal             │
│  (React/Next)    │  (Expo)            │                     │
│                  │                    │                     │
└────────┬─────────┴────────┬───────────┴──────────┬──────────┘
         │                  │                      │
         │    HTTPS         │    HTTPS             │
         │                  │                      │
         └──────────────────┼──────────────────────┘
                            │
                      ┌─────▼─────┐
                      │   API     │
                      │  Gateway  │
                      │           │
                      └─────┬─────┘
                            │
            ┌───────────────┼───────────────┐
            │               │               │
      ┌─────▼────┐    ┌────▼────┐   ┌─────▼────┐
      │  FastAPI │    │Auth Svc │   │Analytics │
      │  Backend │    │          │   │Service   │
      └─────┬────┘    └──────────┘   └──────────┘
            │
      ┌─────▼───────────────┐
      │  PostgreSQL DB      │
      │                     │
      │  - Users            │
      │  - Centers          │
      │  - Distributions    │
      │  - Alerts           │
      │  - Photos           │
      │  - Metrics          │
      │  - Reports          │
      └───────────────────┘

         ┌──────────────────┐
         │   AWS S3         │
         │  Photo Storage   │
         └──────────────────┘
```

---

## Frontend Architecture

### Technology Stack

- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Styling:** Tailwind CSS 4 + CSS Variables
- **Components:** shadcn/ui
- **Charts:** Recharts
- **Maps:** Leaflet
- **Data Fetching:** SWR (stale-while-revalidate)
- **Forms:** React Hook Form
- **Notifications:** Sonner
- **Icons:** Lucide React

### Directory Structure

```
/vercel/share/v0-project/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home redirect
│   ├── globals.css             # Global styles & design tokens
│   ├── auth/
│   │   └── login/
│   │       └── page.tsx        # Login page
│   └── dashboard/
│       ├── layout.tsx          # Protected layout
│       ├── page.tsx            # Dashboard overview
│       ├── map/
│       │   └── page.tsx        # Location map
│       ├── alerts/
│       │   └── page.tsx        # Alerts & fraud detection
│       ├── stock/
│       │   └── page.tsx        # Stock management
│       ├── performance/
│       │   └── page.tsx        # Performance analytics
│       ├── verification/
│       │   └── page.tsx        # Photo verification
│       └── reports/
│           └── page.tsx        # Reports & exports
├── components/
│   ├── layout/
│   │   ├── sidebar.tsx         # Navigation sidebar
│   │   └── header.tsx          # Top header
│   ├── map/
│   │   └── map-view.tsx        # Leaflet map component
│   └── ui/                     # shadcn components
├── hooks/
│   └── use-anganwadi-data.ts   # Custom data hooks
├── lib/
│   ├── api-client.ts           # API utility functions
│   ├── types.ts                # TypeScript interfaces
│   └── utils.ts                # Utility functions
├── scripts/
│   └── init-db.sql             # Database schema
├── public/                      # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.mjs
```

### Page Components

#### Dashboard Pages

1. **Login** (`/auth/login`)
   - Authentication with mock demo credentials
   - Session management
   - Error handling

2. **Overview** (`/dashboard`)
   - KPI statistics cards
   - Attendance trend chart
   - Alert distribution pie chart
   - Low stock alerts
   - Quick action buttons

3. **Map View** (`/dashboard/map`)
   - Leaflet interactive map
   - Center markers with clustering
   - Center details panel
   - Center list with filtering

4. **Alerts** (`/dashboard/alerts`)
   - Alert list with filters
   - Severity-based sorting
   - Risk score visualization
   - Alert distribution charts

5. **Stock Management** (`/dashboard/stock`)
   - Real-time stock levels
   - Status badges (critical/low/adequate)
   - Stock consumption trends
   - Inventory table with actions

6. **Performance** (`/dashboard/performance`)
   - Center rankings
   - Multi-metric radar charts
   - Performance trends
   - Fraud risk analysis

7. **Photo Verification** (`/dashboard/verification`)
   - Photo grid display
   - Face count and confidence
   - Verification status
   - Manual review queue

8. **Reports** (`/dashboard/reports`)
   - Report generator interface
   - Custom report builder
   - Report list with filters
   - Export functionality

### Component Hierarchy

```
App
├── RootLayout
│   ├── DashboardLayout (protected route)
│   │   ├── Sidebar
│   │   ├── Header
│   │   └── Main Content
│   │       ├── DashboardPage
│   │       ├── MapPage
│   │       ├── AlertsPage
│   │       ├── StockPage
│   │       ├── PerformancePage
│   │       ├── VerificationPage
│   │       └── ReportsPage
│   └── LoginPage
```

---

## Backend Architecture

### API Endpoints Structure

```
/api/
├── /auth
│   ├── POST   /login
│   ├── POST   /register
│   ├── POST   /logout
│   └── GET    /profile
├── /centers
│   ├── GET    /           # List all
│   ├── GET    /{id}       # Get single
│   ├── POST   /           # Create
│   └── PUT    /{id}       # Update
├── /stock
│   ├── GET    /           # List all
│   ├── GET    /low-stock  # Critical items
│   └── PUT    /{id}       # Update level
├── /distributions
│   ├── GET    /           # List
│   ├── POST   /           # Create record
│   └── GET    /{id}       # Get details
├── /alerts
│   ├── GET    /           # List alerts
│   ├── POST   /           # Create alert
│   ├── PUT    /{id}       # Update status
│   └── GET    /center/{id}# Center alerts
├── /photos
│   ├── GET    /           # List photos
│   ├── POST   /upload     # Upload photo
│   └── POST   /{id}/verify# Verify face
├── /analytics
│   ├── GET    /dashboard  # Dashboard stats
│   ├── GET    /metrics    # Performance metrics
│   ├── GET    /alert-stats# Alert statistics
│   ├── GET    /center-performance # Rankings
│   └── GET    /regional-summary   # Regional data
└── /reports
    ├── GET    /           # List reports
    ├── POST   /generate   # Generate report
    └── POST   /export/{fmt}# Export as PDF/Excel
```

### Database Schema

```sql
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │
│ email (UNIQUE)  │
│ password_hash   │
│ full_name       │
│ role            │
│ phone           │
│ is_active       │
│ created_at      │
└─────────────────┘
        │
        └──────┐
               │
    ┌──────────▼───────────┐
    │anganwadi_centers     │
    ├──────────────────────┤
    │ id (PK)              │
    │ center_id (UNIQUE)   │
    │ center_name          │
    │ state, district      │
    │ latitude, longitude  │
    │ coordinator_id (FK)  │
    │ target_children      │
    │ is_active            │
    │ created_at           │
    └──────────────────────┘
            │
    ┌───────┼────────┬──────────────┐
    │       │        │              │
┌───▼──┐┌──▼──┐┌──▼────┐┌────────┐
│stock ││dist ││alerts ││photos  │
├────┐ │├────┐│├─────┐ │├─────┐  │
│FK  │ ││FK  ││FK    │ ││FK    │  │
│item││ ││date││type  │ ││photo │  │
│qty │ ││qty │││sev   │ ││url   │  │
│stat││ ││ch+ ││score │ ││conf  │  │
└────┘ │└────┘│└─────┘ │└─────┘  │
       └──────┴──────────┴────────┘
            │
        ┌───▼────────┐
        │  metrics   │
        ├────────────┤
        │ center_id  │
        │ date       │
        │ attendance │
        │ fraud_risk │
        │ compliance │
        └────────────┘

    ┌──────────────┐  ┌─────────┐
    │  reports     │  │audit_log│
    ├──────────────┤  ├─────────┤
    │ id           │  │ user_id │
    │ type         │  │ action  │
    │ period       │  │ changes │
    │ data (JSONB) │  │ created │
    │ status       │  └─────────┘
    └──────────────┘
```

### Data Models

```typescript
// User model
interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'coordinator' | 'nutritionist' | 'volunteer';
  isActive: boolean;
  createdAt: Date;
}

// Center model
interface AnganwadiCenter {
  id: string;
  centerId: string;
  centerName: string;
  state: string;
  district: string;
  latitude?: number;
  longitude?: number;
  targetChildren: number;
  targetPregnants: number;
  isActive: boolean;
}

// Stock model
interface FoodStock {
  id: string;
  centerId: string;
  itemName: string;
  quantityKg: number;
  status: 'adequate' | 'low' | 'critical';
}

// Alert model
interface Alert {
  id: string;
  centerId: string;
  alertType: AlertType;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  status: 'open' | 'acknowledged' | 'resolved';
  anomalyScore?: number;
}
```

---

## Data Flow

### User Authentication

```
1. User enters email/password
2. Frontend sends POST /api/auth/login
3. Backend validates credentials
4. Backend returns JWT token
5. Frontend stores token in localStorage
6. Token included in all subsequent requests
7. Backend validates token in middleware
8. Access granted/denied based on token validity
```

### Data Fetching

```
1. Component mounts
2. useHook() called (SWR)
3. Check cache (valid?)
4. If valid: return cached data
5. If invalid: fetch from API
6. Backend queries database
7. Returns data as JSON
8. SWR caches response
9. Component re-renders
10. On data change: auto-refetch if enabled
```

### Alert Generation

```
1. Distribution recorded
2. Backend triggers fraud detection
3. Algorithm analyzes patterns
4. Score calculated (0-10)
5. If score > threshold:
   - Create alert in database
   - Send notification
   - Broadcast to connected clients
6. Frontend detects new alert
7. Alert displayed in dashboard
```

---

## Deployment Architecture

### Development

```
Local Machine
├── Next.js Dev Server (3000)
├── Backend Server (8000)
├── PostgreSQL (localhost:5432)
└── S3 Mock (or local)
```

### Production

```
AWS Infrastructure
├── CloudFront (CDN)
│   └── S3 (Static Assets)
├── Vercel (Frontend)
│   └── Next.js App
├── AWS ECS/Lambda (Backend)
│   └── FastAPI
├── AWS RDS (PostgreSQL)
├── AWS S3 (Photo Storage)
├── AWS CloudWatch (Monitoring)
└── AWS WAF (Security)
```

---

## Security Architecture

### Authentication
- JWT tokens (15-30 min expiry)
- Refresh tokens (7 days)
- Secure HTTP-only cookies (option)

### Authorization
- Role-based access control (RBAC)
- Endpoint-level permissions
- Data-level access control

### Data Protection
- Password hashing (bcrypt)
- SQL injection prevention
- CSRF protection
- CORS policy
- Rate limiting
- DDoS protection (WAF)

### Encryption
- HTTPS/TLS for all traffic
- Data encryption at rest (option)
- Sensitive data masking in logs

---

## Performance Optimization

### Frontend
- Code splitting by route
- Image optimization
- CSS-in-JS caching
- Component memoization
- Lazy loading
- SWR client-side caching

### Backend
- Database connection pooling
- Query optimization with indexes
- API response caching (Redis)
- Pagination for large datasets
- Async processing for heavy tasks

### Infrastructure
- CDN for static assets
- Load balancing
- Auto-scaling
- Database read replicas
- Object storage for media

---

## Monitoring & Logging

### Application Metrics
- API response times
- Error rates
- User engagement
- Feature usage

### System Metrics
- CPU usage
- Memory consumption
- Database performance
- Network throughput

### Logging Levels
- DEBUG: Detailed flow information
- INFO: General informational messages
- WARNING: Warning messages
- ERROR: Error messages
- CRITICAL: Critical issues

### Tools
- CloudWatch (AWS)
- Sentry (Error tracking)
- DataDog (APM)
- ELK Stack (Logging)

---

## Scalability Considerations

### Horizontal Scaling
- Stateless API servers (easily scaled)
- Database connection pooling
- Session management via Redis

### Vertical Scaling
- Increase server resources
- Database indexing optimization
- Query result caching

### Database Scaling
- Read replicas for queries
- Sharding by region (if needed)
- Archive old data

---

## Disaster Recovery

### Backup Strategy
- Daily database backups
- Weekly full backups
- Monthly archive backups
- Geographic redundancy

### Recovery Time Objectives (RTO)
- Database: < 1 hour
- Application: < 15 minutes
- Infrastructure: < 30 minutes

### Business Continuity
- Redundant servers
- Failover automation
- Data replication
- Regular DR drills

---

## Future Architecture Enhancements

1. **Microservices**
   - Analytics service
   - Notification service
   - Document generation service

2. **Event-Driven**
   - Kafka/RabbitMQ for events
   - Real-time processing
   - Webhook system

3. **Machine Learning**
   - ML Pipeline service
   - Model serving (TensorFlow)
   - Real-time predictions

4. **Mobile**
   - Native apps (iOS/Android)
   - Offline-first sync
   - Biometric auth

---

Last Updated: February 2024
