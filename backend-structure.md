# EcomAdmin Pro - Node.js Backend Blueprint

This document outlines the **implementation-ready structure** for the Node.js/Express backend required by the Admin Panel.

## 1. Folder Structure
```
/root
  /src
    /api
      /v1
        /routes           # Express Routes
        /controllers      # Request Handlers
        /middlewares      # Guards (Auth, Role)
    /services             # Business Logic & Firestore calls
    /models               # Data Interfaces
    /config               # Firebase Admin & Envs
    /utils                # Helpers (CSV parser, date formatter)
  /tests                  # Unit & Integration tests
  .env                    # Environment Variables
  package.json
  server.ts               # Entry Point
```

## 2. Admin Authentication (Auth Guard)
We use Firebase Authentication ID Tokens.
**Middleware: `verifyAdmin.ts`**
```typescript
// Hindi Comment: Token verify karein aur claim check karein
export const verifyAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    if (decodedToken.role !== 'ADMIN') {
      throw new Error('Unauthorized');
    }
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Unauthorized Access' });
  }
};
```

## 3. Customer Analytics Logic (Critical)
**Module:** `services/analyticsService.ts`

**Logic:**
To calculate "New" vs "Existing" customers for a selected date range (`start` to `end`):
1. **Existing Customers:** Count users where `firstOrderDate` < `start`.
2. **New Customers:** Count users where `firstOrderDate` >= `start` AND `firstOrderDate` <= `end`.
3. **Repeat Rate:** (Customers with > 1 order in range) / (Total customers in range).

## 4. API Endpoints (Core)

| Method | Endpoint | Description | Guard |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/admin-login` | Admin login logic | Public |
| `GET` | `/products` | List all products (with filters) | Admin |
| `POST` | `/products` | Create new product | Admin |
| `PATCH` | `/products/:id/stock` | Update stock level | Admin |
| `GET` | `/orders` | List orders (pagination) | Admin |
| `POST` | `/orders/:id/status` | Update order status (flow) | Admin |
| `GET` | `/analytics/dashboard` | Get KPI cards & Charts data | Admin |
| `POST` | `/inventory/bulk-update`| CSV Import logic | Admin |

## 5. Firestore Database Entity Mapping

### Collection: `products`
```json
{
  "name": "String",
  "sku": "String (Index)",
  "price": "Number",
  "stock": "Number",
  "status": "ACTIVE | DEACTIVE",
  "collectionId": "Ref",
  "metadata": { "tags": [], "seoTitle": "" }
}
```

### Collection: `orders`
```json
{
  "userId": "String",
  "items": [{ "productId": "", "qty": 1, "price": 100 }],
  "total": "Number",
  "status": "PENDING -> SHIPPED -> DELIVERED",
  "createdAt": "Timestamp",
  "paymentId": "String"
}
```

### Collection: `users` (Enhanced for Analytics)
```json
{
  "uid": "String",
  "email": "String",
  "role": "CUSTOMER | ADMIN",
  "stats": {
    "firstOrderDate": "Timestamp",
    "totalSpent": "Number",
    "orderCount": "Number"
  }
}
```

## 6. Deployment (Vercel)
1. Add `vercel.json`:
   ```json
   {
     "version": 2,
     "builds": [{ "src": "src/server.ts", "use": "@vercel/node" }],
     "routes": [{ "src": "/(.*)", "dest": "src/server.ts" }]
   }
   ```
2. Set Environment Variables in Vercel Dashboard:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY`
