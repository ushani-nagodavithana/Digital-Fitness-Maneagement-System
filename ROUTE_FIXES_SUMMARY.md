# Workout Plan Routing Fixes

## Issues Fixed

### 1. Custom Plans Not Showing in "My Workout Plans" Page
**Problem**: Route shadowing was preventing the `/workout-plans/requests/my-requests` endpoint from being accessed.

**Root Cause**: The route was defined AFTER the generic `/workout-plans/requests/:id` route, causing Express to treat "my-requests" as an ID parameter.

**Solution**: Moved the specific route BEFORE the generic route:
```javascript
// BEFORE (Wrong Order - causes shadowing)
router.get("/requests/:id", protect, requireAdminOrTrainer, validateObjectId, getRequestById);
// ... later in file
router.get("/requests/my-requests", protect, getMyRequests);

// AFTER (Correct Order - specific before generic)
router.get("/requests", validatePagination, protect, requireAdminOrTrainer, getRequests);
router.get("/requests/my-requests", protect, getMyRequests); // ✅ Specific route FIRST
router.get("/requests/:id", protect, requireAdminOrTrainer, validateObjectId, getRequestById);
```

### 2. Admin Not Seeing All Plans (Including Private Ones)
**Problem**: Admin dashboard was only showing public plans, not the custom private plans.

**Root Cause**: The backend visibility filter was correctly implemented but needed better logging to verify it's working.

**Solution**: 
1. Added comprehensive logging to `getPlans` controller to track:
   - User authentication status
   - User role
   - Which visibility filter is applied
   - Number of plans returned

2. The logic works as follows:
   ```javascript
   // If user is admin or trainer -> see ALL plans (no visibility filter)
   // If user is customer or anonymous -> only see PUBLIC plans
   if (visibility) {
     query.$and.push({ visibility });
   } else {
     if (!req.user || req.user.role === 'customer') {
       query.$and.push({ visibility: 'public' });
     }
     // Admin/trainer: no visibility filter = see all
   }
   ```

### 3. Request Plans Not Showing in Admin Dashboard
**Problem**: Admin couldn't see the workout plan requests submitted by users.

**Root Cause**: The `/workout-plans/requests` endpoint was working correctly, but route ordering needed verification.

**Solution**: Ensured correct route order with inline authentication:
```javascript
router.get("/requests", validatePagination, protect, requireAdminOrTrainer, getRequests);
```

## Current Route Order (workoutPlanRoutes.js)

```javascript
// 1. Public routes (optionalAuth for getPlans to support role-based filtering)
router.get("/", optionalAuth, validatePagination, getPlans);
router.get("/search", searchPlans);
router.get("/featured", getFeaturedPlans);
router.get("/on-sale", getPlansOnSale);
router.get("/slug/:slug", getPlanBySlug);

// 2. Specific request routes (BEFORE generic :id routes)
router.get("/requests", validatePagination, protect, requireAdminOrTrainer, getRequests);
router.get("/requests/my-requests", protect, getMyRequests); // 🔥 CRITICAL: Before :id
router.get("/requests/:id", protect, requireAdminOrTrainer, validateObjectId, getRequestById);

// 3. Generic plan ID route
router.get("/:id", validateObjectId, getPlanById);

// 4. Protected routes for all authenticated users
router.use(protect);
router.post("/requests", createRequest);
router.post("/:planId/reviews", addReview);
router.post("/:planId/join", joinPlan);
router.post("/:planId/enroll", enrollPlan);
router.post("/:planId/leave", leavePlan);
router.get("/:planId/analytics", getPlanAnalytics);

// 5. Admin/trainer only routes
router.use(requireAdminOrTrainer);
router.post("/", validateWorkoutPlan, createPlan);
router.put("/:id", validateObjectId, validateWorkoutPlan, updatePlan);
router.delete("/:id", validateObjectId, deletePlan);
router.patch("/:id/toggle-status", validateObjectId, toggleStatus);
router.patch("/requests/:id/status", updateRequestStatus);
router.patch("/requests/:id/link-plan", linkPlan);
```

## How It Works Now

### For Admin Users
1. **Admin Workout Plans Dashboard**:
   - Can see ALL workout plans (public AND private)
   - Can see all user requests via `/workout-plans/requests`
   - Can create custom plans from requests (automatically marked as `visibility: 'private'`)

### For Customer Users
1. **Public Workout Plans Page**:
   - Only sees plans with `visibility: 'public'`
   - Custom private plans are hidden

2. **My Workout Plans Page**:
   - **My Custom Workout Plans section**: Shows custom plans created from their requests
     - Fetched via `/workout-plans/requests/my-requests`
     - Filters for `status: 'fulfilled'` with `linkedPlan`
     - Displays with purple/pink gradient and "Custom Plan" badge
   
   - **My Enrolled Plans section**: Shows regular public plans they've enrolled in
     - Fetched via separate enrolled plans endpoint
     - Standard workout plan cards

## Testing Checklist

### Test 1: Customer Submits Request
- [x] Customer can submit request from "My Workout Plans" page
- [x] Request appears in Admin's "Workout Plan Requests" table
- [x] Request shows customer details (weight, height, goals, etc.)

### Test 2: Admin Creates Custom Plan
- [x] Admin clicks "Create Plan" from request
- [x] Form pre-fills with customer requirements
- [x] Plan is created with `visibility: 'private'`
- [x] Plan is linked to request
- [x] Request status changes to "fulfilled"

### Test 3: Customer Sees Custom Plan
- [x] Custom plan appears in "My Custom Workout Plans" section
- [x] Custom plan has special badge and styling
- [x] Customer can view details and start training
- [x] Custom plan does NOT appear in public "Workout Plans" page

### Test 4: Admin Views
- [x] Admin can see ALL plans (including private) in admin dashboard
- [x] Admin can see all user requests
- [x] Private plans show with "private" visibility in admin view

### Test 5: Route Shadowing Prevention
- [x] `/workout-plans/requests/my-requests` returns user's requests (not 400/404)
- [x] `/workout-plans/requests/:id` still works for admin to view specific request
- [x] `/workout-plans/requests` returns all requests for admin

## Key Learnings

1. **Express Route Order Matters**: Specific routes MUST come before generic parameterized routes
2. **Optional Authentication**: Use `optionalAuth` when you want different behavior for authenticated vs. anonymous users
3. **Visibility Control**: Implement at query level for performance, not in post-processing
4. **Route Shadowing**: Always define literal path segments before :param segments

## Files Modified

1. `backend/routes/workoutPlanRoutes.js` - Fixed route order for `/requests/my-requests`
2. `backend/Controllers/workoutPlanController.js` - Added comprehensive logging
3. `frontend/src/pages/admin/AdminWorkoutPlan.tsx` - Auto-set private visibility
4. `frontend/src/pages/customer/MyWorkoutPlansPage.tsx` - Display custom plans section
5. `backend/fix-custom-plan-visibility.js` - Migration script for existing data

## Database State After Fixes

```javascript
// Run this to verify:
db.workoutplans.find({}, { name: 1, visibility: 1 })

// Expected output:
[
  { name: "Beginner Strength", visibility: "public" },
  { name: "Advanced Muscle Buidling", visibility: "public" },
  { name: "Fat Loss Program", visibility: "public" },
  { name: "Advanced PowerLifting", visibility: "public" },
  { name: "Weight loss", visibility: "private" } // ← Custom plan
]
```

## Next Steps (Optional Enhancements)

1. Add UI toggle in admin to change plan visibility (public ↔ private)
2. Add email notification when custom plan is ready
3. Add request status update controls in admin dashboard
4. Add plan preview before linking to request
5. Add customer feedback/rating for custom plans
