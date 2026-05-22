# 🏗️ ENTERPRISE-SCALE ANALYTICS ARCHITECTURE
## For Multi-Tenant Restaurant Systems (Like KFC, Albaik, Subway)

---

## 📊 SYSTEM OVERVIEW

### Current State (Your System - Pre-Fix)
```
MongoDB ← Queries ← Analytics Service ← Frontend Dashboard
Issue: Direct queries on 1M+ orders = Slow + Inaccurate
```

### Production-Ready (Enterprise Scale)
```
Orders Stream
    ↓
Event Bus (Kafka/Redis)
    ├→ Real-time Analytics Update (WebSocket)
    ├→ Daily Batch Jobs (Cron)
    ├→ Time-Series DB (InfluxDB/TimescaleDB)
    ├→ Cache Layer (Redis)
    └→ Data Warehouse (Snowflake/BigQuery)
         ↓
    Admin Dashboard (Sub-second queries)
    Report Engine (CSV, PDF exports)
    Mobile App (Real-time KPIs)
```

---

## 🎯 ARCHITECTURE FOR 100+ BRANCHES (Like KFC Egypt)

### 1. MULTI-TENANT DATA MODEL

```typescript
// Schema organization for 100+ franchises

// Branch (Independent franchise/location)
{
  _id: ObjectId,
  name: "KFC Cairo Downtown",
  region: "Egypt",
  timezone: "Africa/Cairo",
  currency: "EGP",
  manager: UserId,
  isActive: true
}

// Order (Always scoped to branch)
{
  _id: ObjectId,
  branchId: BranchId,        // ← CRITICAL: Every query filters by this
  orderCode: "KFC-2026-0001",
  orderStatus: "COMPLETED",
  paymentStatus: "paid",
  totalAmount: 150,
  createdAt: Date,
  // ... other fields
}

// Analytics Views (Pre-calculated per branch)
{
  _id: ObjectId,
  branchId: BranchId,        // ← Indexed for fast filtering
  date: Date,                 // ← Local timezone date
  revenue: 5000,
  cost: 1500,
  ordersCount: 50,
  topItems: [...]
}
```

### Indexes Strategy
```javascript
// MANDATORY indexes for multi-tenant
db.ResturentOrder.createIndex({ branchId: 1, createdAt: -1 })  // Branch timeline
db.ResturentOrder.createIndex({ branchId: 1, orderStatus: 1 })  // Status filtering
db.ResturentOrder.createIndex({ branchId: 1, paymentStatus: 1, createdAt: -1 })  // Analytics

// OPTIONAL: Compound indexes for common queries
db.ResturentOrder.createIndex({ branchId: 1, orderType: 1, createdAt: -1 })  // Order type analysis
db.ResturentOrder.createIndex({ branchId: 1, assignedTo: 1, orderStatus: 1 })  // Chef workflows
```

---

## 🚀 REAL-TIME ANALYTICS ARCHITECTURE

### Option A: Redis Pub/Sub + WebSocket (Small to Medium - Recommended for MVP)

**Best for**: 10-50 branches, 100-500 orders/day

```
┌─────────────────────────────────────────────────────────────┐
│                   ADMIN DASHBOARD (React)                     │
│  Real-time KPI cards, WebSocket connection                   │
└────────────┬────────────────────────────────────────────────┘
             │
    ┌────────▼─────────┐
    │   WebSocket.io   │◄──┐
    └──────┬───────────┘   │
           │                │
    ┌──────▼──────────┐    │
    │  Node.js Server │    │
    │  (Express.io)   │    │
    └──────┬──────────┘    │
           │                │
    ┌──────▼──────────┐    │
    │  Redis Pub/Sub  │    │
    │  (in-memory)    │    │
    └──────┬──────────┘    │
           │                │
    ┌──────▼──────────────────────┐
    │ Event Publishers            │
    │ (Order Service)             │
    │ - orderCreated              │
    │ - orderCompleted            │
    │ - paymentProcessed          │
    │ - statusChanged             │
    └─────────────────────────────┘
           │
    ┌──────▼──────────┐
    │   MongoDB       │
    │   (Persistent)  │
    └─────────────────┘
```

**Implementation**:

```typescript
// /server/src/modules/order/order.service.ts

import { EventEmitter } from 'events';
import redis from 'redis';

const redisClient = redis.createClient();
const publisher = redisClient.duplicate();
const eventEmitter = new EventEmitter();

class OrderService {
  static async completeOrder(orderId: string) {
    const order = await OrderModel.findByIdAndUpdate(
      orderId,
      { 
        orderStatus: 'COMPLETED',
        completedAt: new Date()
      },
      { new: true }
    );

    // Publish event to Redis (all servers can listen)
    await publisher.publish('orders:events', JSON.stringify({
      type: 'order:completed',
      orderId,
      branchId: order.branchId,
      amount: order.totalAmount,
      timestamp: new Date()
    }));

    // Also emit locally for immediate subscribers
    eventEmitter.emit('order:completed', order);

    return order;
  }
}

// /server/src/websocket/analytics.websocket.ts

import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

export function setupAnalyticsWebSocket(httpServer: HttpServer) {
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' }
  });

  io.on('connection', (socket) => {
    console.log(`Admin connected: ${socket.id}`);

    const branchId = socket.handshake.auth.branchId;
    if (!branchId) {
      socket.disconnect();
      return;
    }

    // Join branch-specific room
    socket.join(`branch:${branchId}`);

    // Subscribe to Redis for order events
    const subscriber = redis.createClient();
    subscriber.subscribe('orders:events', (message) => {
      const event = JSON.parse(message);

      if (event.branchId === branchId) {
        // Send only relevant branch events to this client
        socket.emit('order:event', {
          type: event.type,
          orderId: event.orderId,
          amount: event.amount,
          timestamp: event.timestamp
        });
      }
    });

    socket.on('disconnect', () => {
      subscriber.unsubscribe();
      console.log(`Admin disconnected: ${socket.id}`);
    });
  });

  return io;
}

// /admin/src/hooks/analytics/useRealtimeAnalytics.ts

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import io, { Socket } from 'socket.io-client';

export const useRealtimeAnalytics = (branchId: string) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Connect to WebSocket
    const newSocket = io(import.meta.env.VITE_API_URL, {
      auth: { branchId },
      reconnection: true
    });

    newSocket.on('order:event', (event) => {
      // Invalidate analytics cache on new order event
      // This forces a fresh API call
      queryClient.invalidateQueries(['analytics', 'overview']);

      // Optional: Update KPI cards with immediate feedback
      queryClient.setQueryData(['analytics', 'lastOrderAmount'], event.amount);
    });

    setSocket(newSocket);

    return () => newSocket.disconnect();
  }, [branchId, queryClient]);

  return socket;
};

// Usage in DashboardView.tsx
export const DashboardView = () => {
  const { user: currentUser } = useAuth();
  useRealtimeAnalytics(currentUser?.branchId);  // ← Auto-refresh on order events
  
  // ... rest of component
};
```

---

### Option B: Kafka + Spark Streaming (Enterprise Scale)

**Best for**: 100+ branches, 10,000+ orders/day, 10M+ total orders

```
┌──────────────────────────────────────────────────────────────┐
│                   ORDER EVENTS STREAM                          │
└────────┬─────────────────────────────────────────────────────┘
         │ (100 msgs/sec)
    ┌────▼──────────┐
    │ Kafka Cluster │ ◄── Order Service publishes events
    └────┬──────────┘
         │
    ┌────▼──────────────────────────┐
    │ Spark Streaming Pipeline       │
    │ (Real-time aggregation)        │
    │                                │
    │ Input: Raw order events        │
    │ Windows: 5-min, hourly, daily  │
    │ Output: Aggregated metrics     │
    └────┬──────────────────────────┘
         │
    ┌────▼───────────────────────────────┐
    │ Analytics Data Warehouse            │
    │ (Snowflake / BigQuery / Druid)      │
    │                                      │
    │ Pre-calculated:                     │
    │ - Branch KPIs (sub-second)          │
    │ - Order type breakdowns             │
    │ - Item-level profitability          │
    │ - Trend analysis                    │
    └────┬───────────────────────────────┘
         │
    ┌────▼─────────────────┐
    │ Dashboard (Superset) │
    │ (Sub-second queries) │
    └──────────────────────┘
```

**Implementation Sketch**:

```python
# /analytics/spark_streaming.py (PySpark)

from pyspark.sql import SparkSession
from pyspark.sql.functions import *
from pyspark.sql.types import *

spark = SparkSession.builder \
  .appName("RestaurantAnalytics") \
  .getOrCreate()

# Read from Kafka
df = spark.readStream \
  .format("kafka") \
  .option("kafka.bootstrap.servers", "kafka:9092") \
  .option("subscribe", "restaurant-orders") \
  .option("startingOffsets", "latest") \
  .load()

# Parse JSON
parsed_df = df.select(
  get_json_object(col("value"), "$.orderId").alias("orderId"),
  get_json_object(col("value"), "$.branchId").alias("branchId"),
  get_json_object(col("value"), "$.amount").cast("double").alias("amount"),
  get_json_object(col("value"), "$.cost").cast("double").alias("cost"),
  to_timestamp(get_json_object(col("value"), "$.timestamp")).alias("timestamp")
)

# 5-minute window aggregation
windowed_df = parsed_df.groupBy(
  window("timestamp", "5 minutes"),
  "branchId"
).agg(
  count("orderId").alias("orders_count"),
  sum("amount").alias("revenue"),
  sum("cost").alias("cost")
)

# Write to data warehouse (every 5 minutes)
query = windowed_df.writeStream \
  .format("jdbc") \
  .option("url", "jdbc:snowflake://account.snowflakecomputing.com") \
  .option("user", "analytics") \
  .option("password", "***") \
  .option("dbtable", "analytics.metrics_5min") \
  .option("checkpointLocation", "/tmp/checkpoint") \
  .start()

query.awaitTermination()
```

---

## 💾 CACHING STRATEGY

### Layer 1: In-Memory Cache (Redis)
```typescript
// 5-minute TTL for dashboard overview
class AnalyticsCacheService {
  static async getOverviewStats(branchId: string) {
    const key = `analytics:overview:${branchId}`;
    
    // Try cache first
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached);

    // Cache miss: calculate
    const stats = await AnalyticsService.getOverviewStats(branchId);

    // Store with 5-min expiry
    await redis.setex(key, 300, JSON.stringify(stats));
    
    return stats;
  }

  // Invalidate on order events
  static async invalidateOnOrderChange(branchId: string) {
    await redis.del(`analytics:overview:${branchId}`);
    // Also invalidate aggregates cache
    await redis.del(`analytics:daily:${branchId}:*`);
  }
}
```

### Layer 2: Client-Side Cache (React Query)
```typescript
export const useAnalyticsOverview = () => {
  return useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsService.fetchAnalyticsOverview(),
    staleTime: 5 * 60 * 1000,      // 5 min
    gcTime: 30 * 60 * 1000,         // Keep 30 min in memory
    refetchInterval: 60 * 1000,     // Refetch every 1 min
  });
};
```

### Layer 3: CDN Cache (for static reports)
```typescript
// API response headers
res.setHeader('Cache-Control', 'public, max-age=300');  // 5 min CDN cache
```

---

## 📈 PERFORMANCE TARGETS

### For Different Scale Levels

| Metric | Small (1 branch) | Medium (10 branches) | Enterprise (100 branches) |
|--------|------------------|----------------------|--------------------------|
| Orders/Day | 100-500 | 1000-5000 | 50,000+ |
| Query Time | <100ms | <200ms | <50ms (with caching) |
| DB Scan | OK | Need indexes | Must use cache |
| Storage | <1GB | 10-50GB | 1TB+ (archive old) |
| Real-time | Not needed | WebSocket | Kafka + Streaming |
| Backend | Single server | 2-3 servers | 10+ servers + load balancer |

### Optimization Checklist
- [ ] All queries have indexes
- [ ] 5-min cache for frequent queries
- [ ] WebSocket for real-time updates
- [ ] Batch jobs for heavy calculations
- [ ] Archive orders > 2 years old
- [ ] Separate read replicas for analytics
- [ ] Connection pooling (min 10, max 50)
- [ ] Query result compression (gzip)

---

## 🔄 DATA RETENTION & ARCHIVAL POLICY

For 100+ branches storing 10M+ orders annually:

```typescript
class DataArchivalService {
  // Monthly cleanup job
  static async archiveOldData() {
    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);

    // Move to archive collection
    await OrderModel.updateMany(
      { createdAt: { $lt: twoYearsAgo } },
      { archived: true }
    );

    // Optional: Move to cold storage (AWS S3, Google Cloud Storage)
    const oldOrders = await OrderModel.find({ archived: true });
    await uploadToS3('orders-archive', oldOrders);

    // Delete from hot storage (optional, keep 2 years online)
    // await OrderModel.deleteMany({ archived: true, createdAt: { $lt: threeYearsAgo } });
  }
}

// Run at 2 AM every month
cron.schedule('0 2 1 * *', async () => {
  await DataArchivalService.archiveOldData();
});
```

---

## 🎯 BRANCH-LEVEL ANALYTICS API

For franchise managers to monitor their location:

```typescript
// /api/branch/:branchId/analytics

GET /api/branch/branch-123/analytics/overview
{
  "revenue": 45000,
  "cost": 15000,
  "profit": 30000,
  "profitMargin": 66.7,
  "ordersCount": 250,
  "averageOrderValue": 180,
  "topItems": [
    { "name": "Biryani", "sold": 50, "revenue": 4000, "margin": 60 }
  ],
  "comparison": {
    "vs_yesterday": "+15%",
    "vs_last_week": "+8.5%",
    "vs_last_month": "-2%"
  }
}

GET /api/branch/branch-123/analytics/hourly?date=2026-05-22
{
  "data": [
    { "hour": "09:00", "revenue": 2000, "orders": 15 },
    { "hour": "10:00", "revenue": 3500, "orders": 25 },
    // ...
    { "hour": "22:00", "revenue": 4000, "orders": 30 }
  ],
  "peakHour": "20:00",
  "totalRevenue": 45000
}
```

---

## 🚨 MONITORING & ALERTS

```typescript
class AnalyticsMonitoring {
  // Alert if analytics data becomes stale
  static async checkDataFreshness() {
    const lastUpdate = await redis.get('analytics:last_update');
    const now = Date.now();

    if (now - lastUpdate > 5 * 60 * 1000) {  // > 5 min old
      await alertManager.sendAlert({
        severity: 'warning',
        message: 'Analytics data is stale',
        action: 'Trigger recalculation'
      });
    }
  }

  // Alert if profit margin is unusual
  static async checkProfitMargin(branchId: string, currentMargin: number) {
    const history = await redis.get(`analytics:margin:${branchId}:history`);
    const avgMargin = history.reduce((a, b) => a + b) / history.length;

    if (currentMargin < avgMargin * 0.8) {  // 20% drop
      await alertManager.sendAlert({
        severity: 'critical',
        message: `Profit margin dropped to ${currentMargin}% (avg: ${avgMargin}%)`,
        branchId,
        action: 'Review cost structure and pricing'
      });
    }
  }

  // Alert if orders count is unusual (spike = opportunity, drop = problem)
  static async checkOrderVolume(branchId: string, currentOrders: number) {
    const history = await redis.get(`analytics:orders:${branchId}:history`);
    const avgOrders = history.reduce((a, b) => a + b) / history.length;

    if (currentOrders < avgOrders * 0.7) {  // 30% drop
      await alertManager.sendAlert({
        severity: 'warning',
        message: `Order volume dropped to ${currentOrders} (avg: ${avgOrders})`,
        branchId,
        action: 'Check for operational issues'
      });
    }
  }
}
```

---

## 📱 MOBILE APP ANALYTICS (For Franchise Owners)

```typescript
// Native mobile app gets real-time KPIs

// iOS/Android app connects to analytics WebSocket
const socket = IOManager.connect(endpoint: "wss://api.restaurant.com/analytics") {
  auth: ["Authorization": authToken, "branchId": selectedBranch]
}

socket.on("analytics:update", { data in
  // Update dashboard cards in real-time
  updateRevenueCard(data.todayRevenue)
  updateOrdersCard(data.todayOrders)
  updateProfitCard(data.todayProfit)
  
  // Notification for milestones
  if data.todayOrders == 100 {
    showNotification("Congratulations! 100 orders today")
  }
})
```

---

## ✅ FINAL PRODUCTION CHECKLIST

- [ ] **Data Integrity**
  - [ ] All orders have paymentStatus = 'paid'
  - [ ] All products have costPrice > 0
  - [ ] No duplicate orders in database
  - [ ] Indexes created and verified

- [ ] **Performance**
  - [ ] Queries < 100ms with 1M records
  - [ ] Cache hit rate > 80%
  - [ ] Memory usage < 2GB
  - [ ] API response time < 200ms

- [ ] **Reliability**
  - [ ] Analytics recalculates on order change
  - [ ] Monitoring/alerting configured
  - [ ] Backup strategy in place
  - [ ] Disaster recovery tested

- [ ] **Security**
  - [ ] Analytics data scoped by branchId
  - [ ] Admin can't see other branches' data
  - [ ] API uses authentication
  - [ ] Sensitive data encrypted

- [ ] **Scalability**
  - [ ] Can handle 10x current volume
  - [ ] Horizontal scaling possible
  - [ ] Read replicas configured
  - [ ] Query optimization for growth

---

**Status**: 🚀 Enterprise-Ready Architecture  
**Maintenance**: Weekly index health check, Monthly data archival  
**Team Required**: Backend Engineer (2), DevOps (1), Data Engineer (1)
