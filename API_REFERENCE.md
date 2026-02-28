# AP Food Distribution System - API Reference

## Base URL

- **Development:** `http://localhost:8000/api`
- **Production:** `https://api.apfood.gov.in/api`

## Authentication

All endpoints (except `/auth/login`) require JWT token in Authorization header:

```
Authorization: Bearer <access_token>
```

### Example Request with Authentication

```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  https://api.apfood.gov.in/api/centers
```

---

## Authentication Endpoints

### POST /auth/login

Authenticate user and receive JWT token.

**Request:**
```json
{
  "email": "center@apfood.gov.in",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "role": "center_staff",
  "center_id": "550e8400-e29b-41d4-a716-446655440001"
}
```

**Error Responses:**
- `401 Unauthorized`: Invalid credentials
- `400 Bad Request`: Missing email or password

---

### GET /auth/profile

Get current user profile information.

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "center@apfood.gov.in",
  "first_name": "John",
  "last_name": "Doe",
  "role": "center_staff",
  "center_id": "550e8400-e29b-41d4-a716-446655440001",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## Centers Endpoints

### GET /centers

Get list of food distribution centers.

**Query Parameters:**
- `district` (optional): Filter by district name
- `block` (optional): Filter by block name
- `status` (optional): Filter by status (active, inactive, suspended)
- `skip` (optional): Number of records to skip (default: 0)
- `limit` (optional): Number of records to return (default: 50)

**Example:**
```bash
GET /centers?district=Vizianagaram&status=active&limit=20
```

**Response (200):**
```json
{
  "total": 150,
  "count": 20,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Government School No. 1",
      "center_code": "AP-VZG-001",
      "center_type": "school",
      "location": "Main Road, Vizianagaram",
      "district": "Vizianagaram",
      "block": "Vizianagaram",
      "latitude": 18.1124,
      "longitude": 83.2153,
      "capacity": 150,
      "beneficiaries_count": 145,
      "status": "active",
      "last_distribution": "2024-01-15T08:30:00Z",
      "created_at": "2023-12-01T00:00:00Z"
    }
  ]
}
```

---

### GET /centers/{center_id}

Get detailed information for a specific center.

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Government School No. 1",
  "center_code": "AP-VZG-001",
  "center_type": "school",
  "location": "Main Road, Vizianagaram",
  "district": "Vizianagaram",
  "block": "Vizianagaram",
  "latitude": 18.1124,
  "longitude": 83.2153,
  "capacity": 150,
  "beneficiaries_count": 145,
  "status": "active",
  "in_charge_name": "Ms. Priya Kumar",
  "in_charge_phone": "+91-9876543210",
  "in_charge_email": "priya@school.gov.in",
  "last_distribution": "2024-01-15T08:30:00Z",
  "last_attendance_mark": "2024-01-15T09:00:00Z",
  "stock_status": "adequate",
  "compliance_score": 95,
  "created_at": "2023-12-01T00:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z"
}
```

---

### GET /centers/{center_id}/stats

Get statistics for a specific center.

**Response (200):**
```json
{
  "center_id": "550e8400-e29b-41d4-a716-446655440000",
  "total_beneficiaries": 145,
  "avg_attendance_rate": 92.5,
  "total_distributions_this_month": 20,
  "total_quantity_distributed": 2500,
  "stock_items_count": 15,
  "low_stock_items": 2,
  "pending_verifications": 3,
  "compliance_score": 95,
  "last_audit_date": "2024-01-10T00:00:00Z"
}
```

---

## Meal Distribution Endpoints

### POST /meals

Record a meal distribution event.

**Request:**
```json
{
  "center_id": "550e8400-e29b-41d4-a716-446655440000",
  "meal_date": "2024-01-15",
  "meal_type_id": "550e8400-e29b-41d4-a716-446655440001",
  "quantity_prepared": 100,
  "quantity_distributed": 95,
  "beneficiaries_count": 48,
  "remarks": "All beneficiaries attended"
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "center_id": "550e8400-e29b-41d4-a716-446655440000",
  "meal_date": "2024-01-15",
  "meal_type": "Lunch",
  "quantity_prepared": 100,
  "quantity_distributed": 95,
  "beneficiaries_count": 48,
  "status": "recorded",
  "remarks": "All beneficiaries attended",
  "photo_verified": false,
  "created_at": "2024-01-15T08:30:00Z",
  "created_by": "center_staff@apfood.gov.in"
}
```

---

### GET /meals

Get meal distribution records.

**Query Parameters:**
- `center_id` (optional): Filter by center
- `status` (optional): pending, recorded, verified, rejected
- `meal_date_from` (optional): Start date (YYYY-MM-DD)
- `meal_date_to` (optional): End date (YYYY-MM-DD)
- `limit` (optional): Number of records (default: 50)

**Response (200):**
```json
{
  "total": 450,
  "count": 50,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "center_id": "550e8400-e29b-41d4-a716-446655440000",
      "center_name": "Government School No. 1",
      "meal_date": "2024-01-15",
      "meal_type": "Lunch",
      "quantity_distributed": 95,
      "beneficiaries_count": 48,
      "status": "verified",
      "photo_verified": true,
      "created_at": "2024-01-15T08:30:00Z"
    }
  ]
}
```

---

## Stock Management Endpoints

### GET /stock

Get inventory items for centers.

**Query Parameters:**
- `center_id` (optional): Filter by center
- `status` (optional): critical, low, adequate
- `item_id` (optional): Filter by item type

**Response (200):**
```json
{
  "total": 250,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "center_id": "550e8400-e29b-41d4-a716-446655440000",
      "item_id": "550e8400-e29b-41d4-a716-446655440004",
      "item_name": "Rice",
      "quantity": 150,
      "unit": "kg",
      "status": "adequate",
      "min_level": 50,
      "max_level": 300,
      "last_updated": "2024-01-15T10:00:00Z",
      "last_restock": "2024-01-10T14:30:00Z"
    }
  ]
}
```

---

### POST /stock/{stock_id}/transaction

Record stock transaction (receipt, usage, adjustment, waste).

**Request:**
```json
{
  "transaction_type": "usage",
  "quantity": 25,
  "transaction_date": "2024-01-15T09:00:00Z",
  "notes": "Daily consumption for lunch distribution"
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440005",
  "stock_id": "550e8400-e29b-41d4-a716-446655440003",
  "transaction_type": "usage",
  "quantity": 25,
  "balance_before": 150,
  "balance_after": 125,
  "transaction_date": "2024-01-15T09:00:00Z",
  "notes": "Daily consumption for lunch distribution",
  "created_by": "center_staff@apfood.gov.in",
  "created_at": "2024-01-15T09:15:00Z"
}
```

---

## Attendance Endpoints

### POST /attendance

Record daily attendance.

**Request:**
```json
{
  "center_id": "550e8400-e29b-41d4-a716-446655440000",
  "date": "2024-01-15",
  "beneficiaries_present": 48,
  "beneficiaries_absent": 2,
  "beneficiaries_total": 50,
  "notes": "One student sick"
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440006",
  "center_id": "550e8400-e29b-41d4-a716-446655440000",
  "date": "2024-01-15",
  "beneficiaries_present": 48,
  "beneficiaries_absent": 2,
  "beneficiaries_total": 50,
  "attendance_rate": 96.0,
  "notes": "One student sick",
  "created_at": "2024-01-15T09:30:00Z"
}
```

---

### GET /attendance/stats/{center_id}

Get attendance statistics for a center.

**Query Parameters:**
- `days` (optional): Number of days to aggregate (default: 30)
- `from_date` (optional): Start date (YYYY-MM-DD)
- `to_date` (optional): End date (YYYY-MM-DD)

**Response (200):**
```json
{
  "center_id": "550e8400-e29b-41d4-a716-446655440000",
  "period": {
    "from_date": "2023-12-16",
    "to_date": "2024-01-15",
    "days": 30
  },
  "attendance_rate": 94.5,
  "total_records": 20,
  "total_present": 945,
  "total_absent": 55,
  "total_expected": 1000,
  "avg_daily_present": 47.25,
  "trend": [
    {
      "date": "2024-01-15",
      "present": 48,
      "absent": 2,
      "rate": 96.0
    }
  ]
}
```

---

## Photo Verification Endpoints

### POST /verification/upload

Upload and verify photo.

**Request (multipart/form-data):**
- `meal_entry_id`: UUID of meal entry
- `file`: Image file (JPG, PNG)

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440007",
  "meal_entry_id": "550e8400-e29b-41d4-a716-446655440002",
  "photo_url": "https://s3.ap-south-1.amazonaws.com/ap-food-distribution/photos/2024/01/15/xxx.jpg",
  "status": "pending",
  "face_count": 48,
  "confidence_score": 0.92,
  "created_at": "2024-01-15T08:45:00Z"
}
```

---

### GET /verification/pending

Get pending photo verifications.

**Query Parameters:**
- `center_id` (optional): Filter by center
- `limit` (optional): Number of records (default: 50)

**Response (200):**
```json
{
  "count": 12,
  "verifications": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440007",
      "center_id": "550e8400-e29b-41d4-a716-446655440000",
      "center_name": "Government School No. 1",
      "meal_date": "2024-01-15",
      "photo_url": "https://s3.ap-south-1.amazonaws.com/ap-food-distribution/photos/2024/01/15/xxx.jpg",
      "face_count": 48,
      "confidence_score": 0.92,
      "status": "pending",
      "created_at": "2024-01-15T08:45:00Z"
    }
  ]
}
```

---

### PUT /verification/{verification_id}

Approve or reject verification.

**Request:**
```json
{
  "status": "approved",
  "notes": "Photo verified - face count matches"
}
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440007",
  "status": "approved",
  "verified_by": "admin@apfood.gov.in",
  "verified_at": "2024-01-15T10:00:00Z",
  "notes": "Photo verified - face count matches"
}
```

---

## Reports Endpoints

### POST /reports/generate

Generate custom report.

**Request:**
```json
{
  "report_type": "performance",
  "start_date": "2024-01-01",
  "end_date": "2024-01-31",
  "centers": ["550e8400-e29b-41d4-a716-446655440000"],
  "metrics": ["attendance", "distribution", "stock", "compliance"]
}
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440008",
  "report_type": "performance",
  "status": "generating",
  "progress": 0,
  "created_at": "2024-01-15T10:00:00Z",
  "estimated_completion": "2024-01-15T10:05:00Z"
}
```

---

### GET /reports/{report_id}

Get generated report details and download link.

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440008",
  "report_type": "performance",
  "status": "completed",
  "file_format": "pdf",
  "download_url": "https://s3.ap-south-1.amazonaws.com/ap-food-distribution/reports/2024/01/15/xxx.pdf",
  "file_size": 2048000,
  "created_at": "2024-01-15T10:00:00Z",
  "completed_at": "2024-01-15T10:05:00Z"
}
```

---

## Health Check Endpoints

### GET /health

System health check.

**Response (200):**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:00:00Z",
  "database": "connected",
  "s3": "connected",
  "version": "1.0.0"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "detail": "Invalid request parameters",
  "errors": {
    "field": "error message"
  }
}
```

### 401 Unauthorized

```json
{
  "detail": "Invalid or expired token"
}
```

### 403 Forbidden

```json
{
  "detail": "You do not have permission to access this resource"
}
```

### 404 Not Found

```json
{
  "detail": "Resource not found"
}
```

### 500 Internal Server Error

```json
{
  "detail": "An unexpected error occurred"
}
```

---

## Rate Limiting

API endpoints are rate-limited:
- **Authenticated requests:** 1000 requests per hour
- **Login endpoint:** 5 requests per minute per IP
- **Public endpoints:** 100 requests per minute per IP

Rate limit headers:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1705324800
```

---

## Pagination

List endpoints support pagination:

**Query Parameters:**
- `skip`: Number of records to skip (default: 0)
- `limit`: Number of records to return (default: 50, max: 500)

**Response:**
```json
{
  "total": 1000,
  "count": 50,
  "skip": 0,
  "limit": 50,
  "data": [...]
}
```

---

## Webhook Events

The system supports webhooks for real-time notifications:

**Supported Events:**
- `meal.created`
- `meal.verified`
- `stock.critical`
- `attendance.recorded`
- `verification.completed`

**Example Webhook Payload:**
```json
{
  "event": "meal.verified",
  "timestamp": "2024-01-15T10:00:00Z",
  "data": {
    "meal_id": "550e8400-e29b-41d4-a716-446655440002",
    "center_id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "verified"
  }
}
```

To configure webhooks, use the admin dashboard or contact support.
