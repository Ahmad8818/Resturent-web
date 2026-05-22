# 📡 Advanced Analytics API Reference

**Base URL**: `/api/analytics`  
**Authentication**: Required (Bearer token)  
**Authorization**: admin, manager roles only

---

## Endpoints Overview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/overview` | GET | Analytics overview with filters |
| `/top-products` | GET | Top selling products |
| `/order-type-breakdown` | GET | Breakdown by order type |

---

## 1. GET /overview

Returns analytics overview with KPIs, chart data, and order type breakdown.

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `orderType` | string | No | All types | Filter: `dinein`, `takeaway`, `online` |
| `fromDate` | ISO date | No | 7 days ago | Start date (e.g., `2026-05-01T00:00:00Z`) |
| `toDate` | ISO date | No | Now | End date (e.g., `2026-05-22T23:59:59Z`) |
| `useCache` | boolean | No | true | Enable Redis caching |

### Request Examples

**All data (default)**
```bash
GET /api/analytics/overview
Authorization: Bearer {token}
```

**Dine-in only**
```bash
GET /api/analytics/overview?orderType=dinein
```

**Date range**
```bash
GET /api/analytics/overview?fromDate=2026-05-01T00:00:00Z&toDate=2026-05-22T23:59:59Z
```

**Combined filters**
```bash
GET /api/analytics/overview?orderType=online&fromDate=2026-05-01T00:00:00Z&toDate=2026-05-22T23:59:59Z
```

### Response Format

```json
{
  "success": true,
  "message": "Analytics overview retrieved successfully",
  "data": {
    "overview": {
      "totalRevenue": 150000,
      "totalCost": 45000,
      "totalProfit": 105000,
      "profitMargin": 70,
      "totalOrders": 450,
      "completedOrdersCount": 450
    },
    "chartData": [
      {
        "name": "Sun",
        "date": "2026-05-17",
        "revenue": 25000,
        "cost": 7500,
        "profit": 17500
      },
      {
        "name": "Mon",
        "date": "2026-05-18",
        "revenue": 0,
        "cost": 0,
        "profit": 0
      }
    ],
    "breakdown": [
      {
        "orderType": "dinein",
        "totalOrders": 250,
        "totalRevenue": 100000,
        "averageOrderValue": 400
      },
      {
        "orderType": "online",
        "totalOrders": 150,
        "totalRevenue": 50000,
        "averageOrderValue": 333.33
      },
      {
        "orderType": "takeaway",
        "totalOrders": 50,
        "totalRevenue": 20000,
        "averageOrderValue": 400
      }
    ]
  }
}
```

### Response Fields

**overview**
- `totalRevenue` (number): Sum of all paid completed orders
- `totalCost` (number): Cost of goods based on recipes
- `totalProfit` (number): Revenue minus cost
- `profitMargin` (number): Percentage (0-100)
- `totalOrders` (number): Count of completed paid orders
- `completedOrdersCount` (number): Same as totalOrders

**chartData** (array of 7 days by default)
- `name` (string): Day abbreviation (Sun, Mon, etc.)
- `date` (string): YYYY-MM-DD format
- `revenue` (number): Daily revenue
- `cost` (number): Daily cost
- `profit` (number): Daily profit

**breakdown** (array by order type)
- `orderType` (string): Type (dinein, online, takeaway)
- `totalOrders` (number): Orders of this type
- `totalRevenue` (number): Revenue from this type
- `averageOrderValue` (number): Average order value

### Error Responses

```json
{
  "success": false,
  "message": "Branch context is required for analytics",
  "statusCode": 400
}
```

---

## 2. GET /top-products

Returns the most selling products by quantity.

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `orderType` | string | No | All types | Filter: `dinein`, `takeaway`, `online` |
| `fromDate` | ISO date | No | 7 days ago | Start date |
| `toDate` | ISO date | No | Now | End date |
| `limit` | number | No | 10 | Max results (capped at 50) |

### Request Examples

**Top 10 products**
```bash
GET /api/analytics/top-products
```

**Top 5 dine-in products**
```bash
GET /api/analytics/top-products?orderType=dinein&limit=5
```

**Top online products for date range**
```bash
GET /api/analytics/top-products?orderType=online&fromDate=2026-05-01T00:00:00Z&toDate=2026-05-22T23:59:59Z&limit=15
```

### Response Format

```json
{
  "success": true,
  "message": "Top selling products retrieved successfully",
  "data": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "productName": "Biryani - Chicken",
      "totalSold": 450,
      "totalRevenue": 67500,
      "averagePrice": 150
    },
    {
      "productId": "507f1f77bcf86cd799439012",
      "productName": "Biryani - Mutton",
      "totalSold": 380,
      "totalRevenue": 62700,
      "averagePrice": 165
    },
    {
      "productId": "507f1f77bcf86cd799439013",
      "productName": "Burger - Grilled",
      "totalSold": 320,
      "totalRevenue": 32000,
      "averagePrice": 100
    }
  ]
}
```

### Response Fields

- `productId` (string): MongoDB ObjectId
- `productName` (string): Product name
- `totalSold` (number): Units sold (quantity)
- `totalRevenue` (number): Revenue from this product
- `averagePrice` (number): Average price per unit

### Sorting

Results are sorted by `totalSold` (quantity) in descending order. This gives the most-sold products first, which is typically what restaurants want to optimize.

---

## 3. GET /order-type-breakdown

Returns performance metrics grouped by order type.

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `fromDate` | ISO date | No | 7 days ago | Start date |
| `toDate` | ISO date | No | Now | End date |

### Request Examples

**All order types**
```bash
GET /api/analytics/order-type-breakdown
```

**Date range**
```bash
GET /api/analytics/order-type-breakdown?fromDate=2026-05-01T00:00:00Z&toDate=2026-05-22T23:59:59Z
```

### Response Format

```json
{
  "success": true,
  "message": "Order type breakdown retrieved successfully",
  "data": [
    {
      "orderType": "dinein",
      "totalOrders": 250,
      "totalRevenue": 100000,
      "averageOrderValue": 400
    },
    {
      "orderType": "online",
      "totalOrders": 200,
      "totalRevenue": 60000,
      "averageOrderValue": 300
    },
    {
      "orderType": "takeaway",
      "totalOrders": 100,
      "totalRevenue": 35000,
      "averageOrderValue": 350
    }
  ]
}
```

### Response Fields

- `orderType` (string): `dinein`, `online`, or `takeaway`
- `totalOrders` (number): Orders of this type
- `totalRevenue` (number): Total revenue from this type
- `averageOrderValue` (number): Average revenue per order

### Sorting

Results are sorted by `totalRevenue` in descending order (highest revenue first).

---

## Date Format Guide

### ISO 8601 Format (Required)

Use ISO 8601 format for all dates:

```
2026-05-22T00:00:00Z          // Midnight UTC
2026-05-22T12:30:45Z          // Specific time UTC
2026-05-22T12:30:45+05:00     // With timezone offset
```

### JavaScript Examples

```javascript
// Start of day
new Date('2026-05-01').toISOString()
// Output: "2026-05-01T00:00:00.000Z"

// End of day
new Date('2026-05-22').toISOString()
// Output: "2026-05-22T00:00:00.000Z"

// Current time
new Date().toISOString()
// Output: "2026-05-22T18:30:45.123Z"
```

### React/Frontend Examples

```javascript
// Using Date object
const fromDate = new Date('2026-05-01').toISOString();
const toDate = new Date('2026-05-22').toISOString();

// Using Date input
const dateInput = document.querySelector('input[type="date"]');
const isoDate = new Date(dateInput.value).toISOString();

// Using Day.js
import dayjs from 'dayjs';
const fromDate = dayjs('2026-05-01').toISOString();
```

---

## Common Use Cases

### 1. Dashboard Overview (Last 7 Days)
```bash
GET /api/analytics/overview
```

### 2. Weekly Performance by Order Type
```bash
GET /api/analytics/overview?fromDate=2026-05-15T00:00:00Z&toDate=2026-05-22T23:59:59Z
```

### 3. Top Dine-in Products This Month
```bash
GET /api/analytics/top-products?orderType=dinein&fromDate=2026-05-01T00:00:00Z&limit=10
```

### 4. Online Orders Performance Comparison
```bash
GET /api/analytics/order-type-breakdown?fromDate=2026-05-15T00:00:00Z&toDate=2026-05-22T23:59:59Z
```

### 5. Top 5 Most Profitable Products
**Note**: Use chart data to calculate profit per product
```bash
GET /api/analytics/top-products?limit=5
```

---

## Caching Strategy

### Default Behavior
- Results are cached for **5 minutes**
- Cache key includes filters
- Different filters = different cache entries

### Cache Key Structure
```
analytics:overview:{branchId}:{orderType}:{fromDate}:{toDate}
analytics:top-products:{branchId}:{orderType}:{fromDate}:{toDate}:{limit}
```

### Disable Caching
```bash
GET /api/analytics/overview?useCache=false
```

---

## Rate Limiting

- **10 requests per second** per user
- **100 requests per minute** per IP
- Headers included: `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Authentication

All endpoints require Bearer token authentication:

```bash
GET /api/analytics/overview \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Token Format
- Type: JWT (JSON Web Token)
- Duration: 7 days (configurable)
- Scope: admin, manager roles

---

## Error Handling

### Common Error Codes

| Code | Message | Solution |
|------|---------|----------|
| 400 | Branch context is required | Check branchId configuration |
| 401 | Unauthorized | Verify authentication token |
| 403 | Forbidden | Verify user role (admin/manager) |
| 404 | Not found | Verify endpoint path |
| 500 | Internal server error | Check server logs |

### Example Error Response
```json
{
  "success": false,
  "message": "Branch context is required for analytics",
  "statusCode": 400,
  "error": {
    "code": "MISSING_BRANCH_CONTEXT",
    "details": "BranchId not found in request"
  }
}
```

---

## Performance Tips

### 1. Use Date Range Filters
Narrower date ranges = faster queries
```bash
# Good - specific range
GET /api/analytics/overview?fromDate=2026-05-15T00:00:00Z&toDate=2026-05-22T23:59:59Z

# Slower - 30 days
GET /api/analytics/overview?fromDate=2026-04-22T00:00:00Z&toDate=2026-05-22T23:59:59Z
```

### 2. Use OrderType Filters
Filtering reduces data volume
```bash
# Good - filtered
GET /api/analytics/top-products?orderType=dinein&limit=10

# Less efficient - all types
GET /api/analytics/top-products?limit=10
```

### 3. Set Appropriate Limits
```bash
# Reasonable
GET /api/analytics/top-products?limit=10

# Might be slow
GET /api/analytics/top-products?limit=1000
```

### 4. Leverage Caching
Same query twice = instant response
```javascript
// First call: ~500ms (DB query)
GET /api/analytics/overview

// Second call: ~10ms (cache hit)
GET /api/analytics/overview
```

---

## Integration Examples

### React Component
```javascript
import { useAnalyticsOverview } from '../hooks/analytics';

export const Dashboard = () => {
  const [filters, setFilters] = useState({});
  const { data, isLoading } = useAnalyticsOverview(filters);

  return (
    <div>
      <button onClick={() => setFilters({ orderType: 'dinein' })}>
        Dine-in
      </button>
      {isLoading ? <Loader /> : <Stats data={data} />}
    </div>
  );
};
```

### cURL
```bash
curl -X GET \
  'http://localhost:5000/api/analytics/overview?orderType=online' \
  -H 'Authorization: Bearer TOKEN'
```

### JavaScript Fetch
```javascript
const response = await fetch(
  '/api/analytics/overview?orderType=dinein',
  {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
);
const data = await response.json();
```

### Python
```python
import requests

headers = {
    'Authorization': f'Bearer {token}'
}

response = requests.get(
    'http://localhost:5000/api/analytics/overview',
    headers=headers,
    params={
        'orderType': 'online',
        'limit': 10
    }
)
data = response.json()
```

---

## Changelog

### v2.0 (May 22, 2026)
- ✅ Added `/top-products` endpoint
- ✅ Added `/order-type-breakdown` endpoint
- ✅ Added filter parameters to all endpoints
- ✅ Fixed double-counting in aggregations
- ✅ Improved performance with indexes
- ✅ Added timezone handling
- ✅ Production-ready release

### v1.0 (Previous)
- Basic analytics overview
- Limited filtering

---

## Support

For issues or questions, check:
1. [Main Documentation](./ANALYTICS_UPGRADE_COMPLETE.md)
2. [Troubleshooting Guide](./TROUBLESHOOTING.md)
3. Backend logs: `npm run dev`
4. Verification: `npm run verify-analytics`

---

**Last Updated**: May 22, 2026  
**API Version**: 2.0  
**Status**: Production Ready ✅
