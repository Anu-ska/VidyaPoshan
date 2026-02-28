# API Integration Guide

## Quick Reference

This document provides quick reference for connecting the frontend to backend APIs.

---

## Configuration

### Set API URL

**File:** `.env.local`

```env
# Development
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Production
NEXT_PUBLIC_API_URL=https://api.anganwadi.gov.in/api
```

---

## Using API Hooks

### Dashboard Data

```typescript
import { useDashboardData } from '@/hooks/use-anganwadi-data';

export default function Dashboard() {
  const { dashboard, isLoading, error } = useDashboardData();
  
  return (
    <div>
      <p>Total Centers: {dashboard?.totalCenters}</p>
    </div>
  );
}
```

### Centers List

```typescript
import { useCenters } from '@/hooks/use-anganwadi-data';

export default function CentersList() {
  const { centers, isLoading } = useCenters({
    state: 'Maharashtra',
    district: 'Mumbai'
  });
  
  return centers?.map(center => (
    <div key={center.id}>{center.centerName}</div>
  ));
}
```

### Alerts

```typescript
import { useAlerts } from '@/hooks/use-anganwadi-data';

export default function AlertsList() {
  const { alerts } = useAlerts({
    status: 'open',
    severity: 'critical'
  });
  
  return alerts?.map(alert => (
    <div key={alert.id}>{alert.title}</div>
  ));
}
```

### Stock Management

```typescript
import { useStock, useLowStock } from '@/hooks/use-anganwadi-data';

export default function Stock() {
  const { stock } = useStock('center-123');
  const { lowStockItems } = useLowStock();
  
  return (
    <div>
      <p>Total Items: {stock?.length}</p>
      <p>Low Stock: {lowStockItems?.length}</p>
    </div>
  );
}
```

---

## Direct API Calls

### Using apiCall Utility

```typescript
import apiCall from '@/lib/api-client';

// GET request
const data = await apiCall('/centers', {
  method: 'GET',
  params: { state: 'Maharashtra' }
});

// POST request
const result = await apiCall('/distributions', {
  method: 'POST',
  body: JSON.stringify({
    centerId: 'center-1',
    distributionDate: new Date(),
    childrenPresent: 45
  })
});

// Error handling
try {
  const response = await apiCall('/centers/invalid-id');
} catch (error) {
  console.error('API Error:', error.message);
}
```

### Authentication

```typescript
// Login
const loginResponse = await authAPI.login('admin@anganwadi.gov', 'demo123');
localStorage.setItem('auth_token', loginResponse.token);

// Logout
await authAPI.logout();
localStorage.removeItem('auth_token');

// Get Profile
const profile = await authAPI.getProfile();
```

---

## API Endpoints Reference

### Auth Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | User login |
| POST | `/auth/register` | Create account |
| POST | `/auth/logout` | User logout |
| GET | `/auth/profile` | Get user profile |

### Centers Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/centers` | List all centers |
| GET | `/centers/{id}` | Get center details |
| POST | `/centers` | Create new center |
| PUT | `/centers/{id}` | Update center |

### Stock Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stock` | List all stock items |
| GET | `/stock/low-stock` | Get low stock items |
| PUT | `/stock/{id}` | Update stock level |

### Distributions Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/distributions` | List distributions |
| POST | `/distributions` | Create distribution record |
| GET | `/distributions/{id}` | Get distribution details |

### Alerts Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/alerts` | List alerts |
| POST | `/alerts` | Create alert |
| PUT | `/alerts/{id}` | Update alert status |
| GET | `/alerts/center/{centerId}` | Get center alerts |

### Photos Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/photos` | List photos |
| POST | `/photos/upload` | Upload photo (FormData) |
| POST | `/photos/{id}/verify` | Verify face match |

### Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Dashboard stats |
| GET | `/analytics/metrics` | Performance metrics |
| GET | `/analytics/alert-stats` | Alert statistics |
| GET | `/analytics/center-performance` | Center rankings |
| GET | `/analytics/regional-summary` | Regional data |

### Reports Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports` | List reports |
| POST | `/reports/generate` | Generate report |
| POST | `/reports/export/{format}` | Export as PDF/Excel |

---

## Request/Response Examples

### GET Centers

**Request:**
```bash
GET /api/centers?state=Maharashtra&district=Mumbai
Authorization: Bearer token_123
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "center-1",
      "centerId": "AWC-001",
      "centerName": "Central Anganwadi",
      "state": "Maharashtra",
      "district": "Mumbai",
      "latitude": 19.0176,
      "longitude": 72.8292,
      "targetChildren": 50,
      "isActive": true
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 10
}
```

### POST Distribution

**Request:**
```bash
POST /api/distributions
Authorization: Bearer token_123
Content-Type: application/json

{
  "centerId": "center-1",
  "distributionDate": "2024-02-26",
  "childrenPresent": 45,
  "pregnantPresent": 4,
  "foodItemsProvided": ["Rice", "Wheat", "Lentils"],
  "quantityDistributedKg": 120,
  "gpsLatitude": 19.0176,
  "gpsLongitude": 72.8292
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "dist-123",
    "centerId": "center-1",
    "distributionDate": "2024-02-26",
    "childrenPresent": 45,
    "createdAt": "2024-02-26T10:30:00Z"
  }
}
```

### POST Alert

**Request:**
```bash
POST /api/alerts
Authorization: Bearer token_123
Content-Type: application/json

{
  "centerId": "center-1",
  "alertType": "low_stock",
  "severity": "high",
  "title": "Low Stock Alert - Rice",
  "description": "Rice stock below reorder level",
  "anomalyScore": 8.5
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "alert-456",
    "centerId": "center-1",
    "alertType": "low_stock",
    "severity": "high",
    "status": "open",
    "createdAt": "2024-02-26T10:30:00Z"
  }
}
```

---

## Error Handling

### Standard Error Response

```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Invalid authentication token"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Invalid token |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource not found |
| 500 | Server Error - Backend issue |

### Handling Errors in React

```typescript
try {
  const data = await apiCall('/endpoint');
} catch (error) {
  if (error.message.includes('401')) {
    // Redirect to login
    router.push('/auth/login');
  } else if (error.message.includes('404')) {
    // Show not found message
    toast({ description: 'Resource not found' });
  } else {
    // Generic error
    toast({ description: error.message, variant: 'destructive' });
  }
}
```

---

## Authentication Flow

```typescript
// 1. Login
const response = await authAPI.login(email, password);
const token = response.token;

// 2. Store token
localStorage.setItem('auth_token', token);

// 3. Use in requests (automatic in apiCall)
const userData = await authAPI.getProfile();

// 4. Logout
await authAPI.logout();
localStorage.removeItem('auth_token');
```

---

## Data Sync & Caching

All hooks use SWR for client-side caching:

```typescript
// Automatic caching and revalidation
const { data: dashboard } = useDashboardData();

// Manual revalidation
const { dashboard, mutate } = useDashboardData();
mutate(); // Refetch data

// Disable auto-revalidation
const { dashboard } = useDashboardData({ 
  revalidateOnFocus: false,
  revalidateOnReconnect: false 
});
```

---

## Best Practices

1. **Always use hooks** for data fetching in components
2. **Handle loading states** with `isLoading` flag
3. **Error handling** for failed requests
4. **Type safety** - Use TypeScript types from `/lib/types.ts`
5. **Avoid inline API calls** - Use utility functions
6. **Manage auth tokens** carefully - Use localStorage or secure cookies
7. **Implement timeouts** for long operations
8. **Batch requests** to reduce API calls

---

## Debugging

### Enable console logging

```typescript
// In lib/api-client.ts
console.log('[API] Request:', endpoint, options);
console.log('[API] Response:', response);
```

### Check network in browser

- Open DevTools (F12)
- Go to Network tab
- Check request/response details
- Verify auth headers

### Verify token

```typescript
const token = localStorage.getItem('auth_token');
console.log('Token:', token);
```

---

## Rate Limiting

To be implemented in backend:

```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.get("/api/centers")
@limiter.limit("100/minute")
async def list_centers():
    # ...
```

---

## Pagination

```typescript
// List with pagination
const response = await apiCall('/centers', {
  params: {
    page: 1,
    pageSize: 10,
    state: 'Maharashtra'
  }
});

// Response includes:
// - data: Array of items
// - total: Total count
// - page: Current page
// - pageSize: Items per page
// - totalPages: Total pages
```

---

Last Updated: February 2024
