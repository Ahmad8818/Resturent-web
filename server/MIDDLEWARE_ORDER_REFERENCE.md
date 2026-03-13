# 📋 Express Middleware Order - Critical Reference

## Why Middleware Order Matters

In Express, middleware is executed in the order it's defined. **The order you call `app.use()` is the execution order.** Getting this wrong causes:

- ❌ Routes not found (404 errors on valid routes)
- ❌ Requests getting rejected before reaching handlers
- ❌ Authentication not working
- ❌ File uploads failing
- ❌ CORS errors
- ❌ Headers already sent errors

---

## The Correct Order (Your Current Setup)

```typescript
// 1. CORS (MUST BE FIRST)
app.use(cors({...}));
app.options(/.*/, cors());

// 2. RAW BODY ROUTES (Before JSON parsing)
app.use('/api/orders/stripe-webhook', express.raw({...}));

// 3. SECURITY MIDDLEWARE
app.use(helmet({...}));

// 4. RATE LIMITING
app.use(globalLimiter);

// 5. BODY PARSERS
app.use(express.json({...}));
app.use(express.urlencoded({...}));

// 6. COOKIE PARSER
app.use(cookieParser());

// 7. LOGGING (Development)
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// 8. ROUTE HANDLERS (with validation)
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
// ... other routes

// 9. 404 HANDLER
app.use((req, res, next) => {
    next(new AppError(..., 404));
});

// 10. ERROR HANDLER (MUST BE LAST)
app.use(errorHandler);
```

---

## Step-by-Step: What Happens to a Request

### Example Request

```
POST /api/auth/register
Content-Type: application/json
{
  "name": "<script>alert('xss')</script>",
  "email": "test@example.com",
  "password": "MyPassword123"
}
```

### Step 1: CORS Middleware

```typescript
app.use(cors({...}));
```

**What happens:**
- ✅ Checks if origin is allowed
- ✅ Sets CORS headers in response
- ✅ If preflight (OPTIONS), responds immediately
- ✅ Calls next() to continue

**Why first:** Needs to run before any route handling

---

### Step 2: Raw Body Route (Stripe Webhook)

```typescript
app.use('/api/orders/stripe-webhook', express.raw({...}));
```

**What happens:**
- ✅ Checks if URL matches `/api/orders/stripe-webhook`
- ✅ If matches: body is read as raw bytes (not parsed as JSON)
- ✅ If doesn't match: calls next() to continue

**Why here:** Stripe webhook needs raw body to verify signature

---

### Step 3: Helmet Security Headers

```typescript
app.use(helmet({...}));
```

**What happens:**
- ✅ Adds security headers to response
  ```
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Strict-Transport-Security: ...
  ```
- ✅ Calls next() to continue

**Why here:** Should run early for all requests

---

### Step 4: Rate Limiting

```typescript
app.use(globalLimiter);
```

**What happens:**
- ✅ Checks request count from IP address
- ✅ If under limit: increments counter, calls next()
- ✅ If over limit: returns 429 Too Many Requests

**Why here:** Protects from DoS before we spend CPU parsing body

---

### Step 5: Body Parsers

```typescript
app.use(express.json({...}));
app.use(express.urlencoded({...}));
```

**What happens:**
```
Raw body: {"name": "<script>...", "email": "test@...", ...}
              ↓
           JWT parses JSON
              ↓
req.body = {
  name: "<script>alert('xss')</script>",
  email: "test@example.com",
  password: "MyPassword123"
}
```

- ✅ Reads raw bytes from socket
- ✅ Parses as JSON
- ✅ Sets req.body with parsed object
- ✅ Calls next()

**Why here:** 
- Must be after CORS and helmet (they don't need body)
- Must be before routes (routes need req.body)

---

### Step 6: Cookie Parser

```typescript
app.use(cookieParser());
```

**What happens:**
```
Headers: Cookie: sessionId=abc123def456
             ↓
      cookieParser parses
             ↓
req.cookies = { sessionId: 'abc123def456' }
```

**Why here:** Routes might need cookies for authentication

---

### Step 7: Logger (Development Only)

```typescript
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}
```

**What happens:**
```
POST /api/auth/register 400 123.45ms
```

**Why here:**
- After body parsing (can log request body)
- After all setup (won't pollute logs)
- Optional in production

---

### Step 8: Routes with Validation

```typescript
app.use('/api/auth', authRoutes);
```

**Inside authRoutes:**
```typescript
router.post(
    '/register',
    validate(registerSchema, ValidationSource.BODY),  // ← Runs first
    register                                          // ← Then this
);
```

**What happens:**

```
Request with: {name: "<script>...", ...}
         ↓
  Validation Middleware
         ↓
  Zod.parse(registerSchema)
         ↓
  Regex validates name: /^[a-zA-Z\s'-]+$/
         ↓
  "<script>..." doesn't match regex
         ↓
  ✅ REJECTED with error
  Middleware calls next(new AppError(...))
         ↓
  Validation error → Error Handler
         ↓
  Return 400 Bad Request
```

---

### Step 9: 404 Handler

```typescript
app.use((req: Request, res: Response, next: NextFunction) => {
    next(new AppError(`Route ${req.originalUrl} not found`, 404));
});
```

**What happens:**
- ✅ If request reached here, no route matched
- ✅ Creates 404 AppError
- ✅ Passes to error handler

**Why here:** After all routes (only runs if nothing else handled it)

---

### Step 10: Error Handler (MUST BE LAST)

```typescript
app.use(errorHandler);
```

**What happens:**

```
Any error from above
         ↓
Error Handler catches it
         ↓
Log error (development)
         ↓
Build response
         ↓
Send to client
```

```json
{
  "status": "fail",
  "message": "Validation Error: name: Name can only contain..."
}
```

**Why last:** Must catch errors from all previous middleware and routes

---

## Common Mistakes & Consequences

### ❌ Mistake 1: Routes Before Body Parser

```typescript
// WRONG
app.use('/api/auth', authRoutes);
app.use(express.json());  // ← Too late!
```

**Result:** req.body is always undefined
```
POST /api/auth/register
req.body = undefined  // JSON never parsed!
Error: Cannot read property 'name' of undefined
```

---

### ❌ Mistake 2: Error Handler Not Last

```typescript
// WRONG
app.use(errorHandler);
app.use('/api/auth', authRoutes);  // ← After error handler!
```

**Result:** Errors in routes won't be caught
```
POST /api/auth/register
Validation error is thrown
Error handler doesn't see it
Unhandled error → Server crashes
```

---

### ❌ Mistake 3: Rate Limit After Body Parse

```typescript
// WRONG
app.use(express.json());
app.use(globalLimiter);  // ← Too late!
```

**Result:** Expensive JSON parsing happens even for rate-limited requests
```
1000 requests/sec
  ↓
All parse JSON (CPU intensive)
  ↓
Then rate limiter says "too many"
  ↓
Wasted CPU on parsing
```

---

### ❌ Mistake 4: CORS Not First

```typescript
// WRONG
app.use(helmet());
app.use(cors());  // ← Too late!
```

**Result:** Browser blocks requests (CORS headers missing)
```
Browser: "Server didn't send CORS headers for this origin"
⚠️ Blocked by CORS policy
```

---

### ❌ Mistake 5: Stripe Webhook After Body Parser

```typescript
// WRONG
app.use(express.json());
app.use('/api/orders/stripe-webhook', express.raw());
```

**Result:** Body is parsed as JSON, Stripe signature verification fails
```
Webhook arrives
  ↓
JSON parser converts to object
  ↓
Raw body middleware gets: already-parsed object
  ↓
Signature verification fails
  ↓
Webhook rejected
```

---

## Visual Flow Diagram

```
┌─────────────────────────────────────────────┐
│         INCOMING REQUEST                    │
│      POST /api/auth/register                │
└────────────────┬────────────────────────────┘
                 │
                 ▼
         ┌───────────────────┐
         │  1. CORS Check    │  ← Check origin
         └─────────┬─────────┘
                   │
                   ▼
         ┌───────────────────┐
         │  2. Stripe Route? │  ← Raw body?
         └─────────┬─────────┘
                   │
                   ▼
         ┌───────────────────┐
         │  3. Security      │  ← Helmet headers
         │     Headers       │
         └─────────┬─────────┘
                   │
                   ▼
         ┌───────────────────┐
         │  4. Rate Limit    │  ← Too many requests?
         └─────────┬─────────┘
                   │
                   ▼
         ┌───────────────────┐
         │  5. Parse Body    │  ← req.body = {...}
         │     (JSON)        │
         └─────────┬─────────┘
                   │
                   ▼
         ┌───────────────────┐
         │  6. Parse         │  ← req.cookies = {...}
         │     Cookies       │
         └─────────┬─────────┘
                   │
                   ▼
         ┌───────────────────┐
         │  7. Log Request   │  ← Morgan (dev only)
         └─────────┬─────────┘
                   │
                   ▼
         ┌───────────────────┐
         │  8. Route Match   │  ← /api/auth/register?
         └────┬──────────┬───┘
              │ Match    │ No match
              │          │
              ▼          ▼
         ┌────────┐  ┌──────────┐
         │Validate│  │  9. 404  │
         │(Zod)   │  │ Handler  │
         └────┬───┘  └────┬─────┘
              │           │
        Pass  │ Fail      │
         ┌────┴─┐  ┌──────┴──┐
         │      │  │         │
         ▼      ▼  ▼         ▼
      Handler Error Handler
         │                  │
         └──────────┬───────┘
                    │
                    ▼
         ┌──────────────────────┐
         │ 10. Error Handler    │
         │     (MUST BE LAST)   │
         │                      │
         │ - Format response    │
         │ - Set status code    │
         │ - Send to client     │
         └──────────┬───────────┘
                    │
                    ▼
          ┌──────────────────┐
          │ HTTP Response    │
          │      (200/400)   │
          └──────────────────┘
```

---

## Testing Middleware Order

### Quick Test: Valid Request

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"Pwd12345"}'
```

**Expected: 200 OK or error from controller**

### Test: Invalid JSON

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d 'invalid json'
```

**Expected: 400 Bad Request (JSON parse error)**

### Test: Rate Limit

```bash
for i in {1..100}; do
  curl -X POST http://localhost:5000/api/auth/register \
    -H "Content-Type: application/json" \
    -d '...' &
done
```

**Expected: Some get 429 Too Many Requests**

---

## Summary: The Critical Order

| Order | Middleware | Must be | Reason |
|-------|-----------|---------|--------|
| 1 | CORS | FIRST | Browser needs headers |
| 2 | Raw Body Routes | EARLY | Before parsing |
| 3 | Helmet | EARLY | For all responses |
| 4 | Rate Limit | BEFORE PARSE | Prevent CPU waste |
| 5 | Body Parsers | BEFORE ROUTES | Routes need data |
| 6 | Cookie Parser | BEFORE ROUTES | Routes need cookies |
| 7-8 | Logger/Custom | AFTER PARSE | Can log request |
| 9 | Routes | AFTER SETUP | All setup done |
| 10 | 404 Handler | BEFORE ERROR | Only triggers if no route |
| 11 | Error Handler | LAST | Catches all errors |

---

**Remember: Middleware order is NOT optional. It's architecture.**
