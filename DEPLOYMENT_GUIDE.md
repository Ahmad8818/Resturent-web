# Manager Portal - Deployment & Setup Guide

## Quick Start (Development)

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm/yarn

### Installation

```bash
# 1. Install dependencies (all workspaces)
cd admin && npm install
cd ../server && npm install
cd ../client && npm install

# 2. Set environment variables
cp server/.env.example server/.env
# Edit server/.env with your configuration

# 3. Start development servers
cd server && npm run dev     # Terminal 1 - starts on port 5000
cd admin && npm run dev      # Terminal 2 - starts on port 5174
```

### Access

- **Admin Panel:** http://localhost:5174
- **API:** http://localhost:5000
- **Manager Portal:** http://localhost:5174/admin/manager-portal

### Test Login

```
Role: manager
Email: manager@example.com
Password: password123
```

## Production Deployment

### 1. Database Setup

```javascript
// MongoDB Indexes (run once)
db.users.createIndex({ 
  role: 1, 
  restaurantId: 1, 
  branchId: 1 
});

db.staffprofiles.createIndex({ 
  restaurantId: 1, 
  branchId: 1 
});

db.attendance.createIndex({ 
  branchId: 1, 
  date: 1 
});

db.shifts.createIndex({ 
  branchId: 1 
});

db.leaves.createIndex({ 
  branchId: 1, 
  status: 1 
});

db.payroll.createIndex({ 
  branchId: 1, 
  month: 1, 
  year: 1 
});
```

### 2. Environment Setup

```bash
# server/.env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/restaurant
JWT_SECRET=your-super-secret-key-here-min-32-chars
JWT_EXPIRE=7d
FRONTEND_URL=https://restaurant.com
ADMIN_URL=https://admin.restaurant.com
FIREBASE_API_KEY=...
```

### 3. Build for Production

```bash
# Admin Panel
cd admin
npm run build
# Output: dist/

# Server
cd ../server
npm run build
# Output: dist/

# Client (optional)
cd ../client
npm run build
# Output: dist/
```

### 4. Server Deployment (Railway, Vercel, or VPS)

#### Railway.app
```bash
# Connect GitHub repo
# Set environment variables in Railway dashboard
# Deploy automatically from main branch
```

#### Vercel (Backend)
```bash
# Create vercel.json (already in server/)
# Connect GitHub repo
# Deploy
```

#### VPS (DigitalOcean, AWS, etc.)
```bash
# SSH into VPS
ssh root@your-vps-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs

# Clone repository
git clone https://github.com/yourusername/restaurant-system.git
cd restaurant-system/server

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
nano .env  # Edit configuration

# Build
npm run build

# Run with PM2
npm install -g pm2
pm2 start dist/server.js --name "restaurant-api"
pm2 startup
pm2 save
```

### 5. Admin Panel Deployment

#### Vercel
```bash
cd admin
npm run build
# Connect to Vercel - automatic deployment
```

#### Netlify
```bash
cd admin
npm run build
# Upload dist/ folder to Netlify
# Configure environment variables
```

#### Traditional Hosting
```bash
cd admin
npm run build
# Upload dist/ to web server
# Configure base URL in vercel.json
```

### 6. SSL Certificate

```bash
# Let's Encrypt (free)
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --standalone -d admin.restaurant.com
```

### 7. Nginx Configuration (VPS)

```nginx
# /etc/nginx/sites-available/restaurant-api
upstream api_server {
  server 127.0.0.1:5000;
}

server {
  listen 443 ssl http2;
  server_name api.restaurant.com;

  ssl_certificate /etc/letsencrypt/live/api.restaurant.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.restaurant.com/privkey.pem;

  location / {
    proxy_pass http://api_server;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}

server {
  listen 80;
  server_name api.restaurant.com;
  return 301 https://$server_name$request_uri;
}
```

### 8. Database Backups

```bash
# Automated daily backup
0 2 * * * mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/restaurant" --out=/backups/mongo-$(date +\%Y\%m\%d)
```

### 9. Monitoring

```bash
# PM2 Monitoring
pm2 start dist/server.js --name "restaurant-api"
pm2 web  # Access dashboard on http://localhost:9615
```

### 10. CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy Restaurant System

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Build Server
        run: |
          cd server
          npm install
          npm run build
      
      - name: Build Admin
        run: |
          cd admin
          npm install
          npm run build
      
      - name: Deploy to Production
        env:
          DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
        run: |
          # Deploy script here
          echo "Deploying to production..."
```

## Post-Deployment Verification

### 1. Health Check

```bash
curl https://api.restaurant.com/health
```

### 2. Create Admin Account

```bash
# SSH into server
pm2 logs

# In MongoDB shell
db.users.insertOne({
  name: "Admin User",
  email: "admin@restaurant.com",
  password: "hashed-password",
  role: "admin",
  restaurantId: "your-restaurant-id"
})
```

### 3. Create Test Manager

Via API:
```bash
curl -X POST https://api.restaurant.com/staff \
  -H "Authorization: Bearer admin-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Manager",
    "email": "manager@restaurant.com",
    "position": "manager",
    "managerScope": "branch",
    "branchId": "branch-id"
  }'
```

### 4. Test Manager Login

```bash
curl -X POST https://api.restaurant.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "manager@restaurant.com",
    "password": "temporary-password"
  }'
```

## Troubleshooting

### Common Issues

**Issue: "Permission denied" on HTTPS**
```bash
# Fix: Ensure certificate permissions
sudo chown www-data:www-data /etc/letsencrypt/live/
sudo chmod 755 /etc/letsencrypt/live/
```

**Issue: "Cannot GET /admin/manager-portal"**
```bash
# Fix: Ensure route is registered
# Check: admin/src/App.tsx has ManagerPortal import and route

# Rebuild and deploy
cd admin && npm run build
```

**Issue: "403 Forbidden - Missing permission"**
```bash
# Fix: Ensure manager has required permissions
# Check manager record in MongoDB:
db.users.findOne({ role: "manager", email: "manager@restaurant.com" })

# Update permissions if needed:
db.users.updateOne(
  { email: "manager@restaurant.com" },
  { $set: { permissions: ["staff.create", "staff.view", "staff.manage", ...] } }
)
```

**Issue: "Branch-scoped manager attempted to access different branch"**
```bash
# This is expected behavior!
# Branch managers can ONLY see their assigned branch
# Solution: Assign manager to correct branch in admin panel
```

## Performance Optimization

### 1. Caching

```typescript
// Cache frequently accessed data (1 hour)
const cacheShifts = async (branchId: string) => {
  const cacheKey = `shifts:${branchId}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  const shifts = await Shift.find({ branchId });
  await redis.setex(cacheKey, 3600, JSON.stringify(shifts));
  return shifts;
};
```

### 2. Database Indexing

All recommended indexes are already in Quick Start section above.

### 3. Pagination

Always use pagination for list endpoints:
```bash
GET /api/staff?page=1&limit=20&branchId=branch-id
```

## Security Hardening

### 1. Rate Limiting (Already Implemented)
- Auth: 5 req/min per IP
- API: 100 req/min per user
- Bulk: 10 req/min per user

### 2. Input Validation (Already Implemented)
- Zod schema validation on all endpoints
- No SQL injection risk (MongoDB)
- Type-safe TypeScript

### 3. CORS Configuration (Already Implemented)
```typescript
cors({
  origin: [process.env.FRONTEND_URL, process.env.ADMIN_URL],
  credentials: true
})
```

### 4. Additional Security

```bash
# Install security headers middleware
npm install helmet

# Enable in server/src/app.ts
app.use(helmet());
```

## Monitoring & Logs

### 1. PM2 Logs
```bash
pm2 logs restaurant-api
```

### 2. MongoDB Logs
```bash
# Check replication lag
db.serverStatus().repl

# Check oplog
db.getReplicationInfo()
```

### 3. Error Tracking (Optional)
```bash
npm install sentry
```

## Maintenance Tasks

### Daily
- Check server health: `pm2 status`
- Monitor database size: `db.stats()`

### Weekly
- Review error logs
- Check backup completion
- Update SSL certificate status

### Monthly
- Review performance metrics
- Update dependencies: `npm audit fix`
- Analyze user activity

## Contact & Support

- **Issue Tracker:** GitHub Issues
- **Email:** support@restaurant.com
- **Documentation:** See MANAGER_PORTAL_GUIDE.md and API_REFERENCE.md
