# Product Detail Page Debugging Guide

## Issue Status
Product detail page is not working. No changes were made to product-related files in recent commits.

## Files Involved
- `src/app/product/[slug]/page.tsx` - Server component with SSR
- `src/app/product/[slug]/ProductPageClient.tsx` - Client component
- `src/app/api/products/[slug]/route.ts` - API route

## Changes Made (Recent Commit)
The following were changed in commit 35c9234:
1. Header subcategories limit (unrelated)
2. ClientsMarquee styling (unrelated)
3. Product categories admin page (unrelated)
4. Category management API (unrelated)
5. Sale page banner removal (unrelated)

**Project page conversion to SSR was done separately and does NOT affect product pages.**

## Troubleshooting Steps

### 1. Clear Next.js Cache
```bash
rm -rf .next
npm run dev
```

### 2. Check Browser Console
Open browser DevTools (F12) → Console tab and look for:
- JavaScript errors
- Failed API calls
- 404 errors

### 3. Check Network Tab
Open browser DevTools → Network tab:
- Look for failed requests to `/api/products/[slug]`
- Check response status codes (404, 500, etc.)
- Check response body for error messages

### 4. Test with Specific Product
Try different product URLs:
- `/product/test-product-1`
- `/product/test-product-2`
- Note which ones work and which don't

### 5. Check Server Logs
Look at terminal where `npm run dev` is running:
- Database connection errors
- API route errors
- Timeout errors

### 6. Verify Database Connection
Check if MongoDB connection is working:
```bash
# Test the health endpoint
curl http://localhost:3000/api/health
```

### 7. Check Product API Directly
Test the API route directly:
```bash
# Replace 'your-product-slug' with actual product slug
curl http://localhost:3000/api/products/your-product-slug
```

### 8. Check Environment Variables
Verify `.env` file has:
```
NEXT_PUBLIC_BASE_URL=http://localhost:3000
MONGODB_URI=your_mongodb_connection_string
```

## What to Look For

### If ALL products fail:
- Database connection issue
- API route problem
- Environment variable issue

### If SPECIFIC products fail:
- Product data corruption
- Missing required fields
- Invalid category references

### If page loads but looks broken:
- Client-side JavaScript error
- State management issue
- Props not being passed correctly

## Quick Fixes to Try

### Fix 1: Force Cache Clear
```bash
rm -rf .next
rm -rf node_modules/.cache
npm run dev
```

### Fix 2: Check if issue is in production
```bash
npm run build
npm start
```

### Fix 3: Verify product exists in database
Check MongoDB directly or use the products admin page at `/admin/products`

## Expected Behavior

1. User visits `/product/[slug]`
2. Server component fetches product via internal API call using `headers()`
3. Product data passed to `ProductPageClient` as `initialProduct`
4. Client component renders product details
5. Client-side fetches reviews and sale info separately

## Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| "Product Not Found" | Product doesn't exist or slug is wrong | Check product slug and database |
| "Database connection timeout" | MongoDB connection failed | Check MONGODB_URI and network |
| Blank page | JavaScript error | Check browser console |
| 500 error | Server-side error | Check server logs |

## Contact Points
If issue persists after these checks, provide:
1. Browser console errors (screenshot)
2. Network tab showing failed requests
3. Server terminal logs
4. Specific product slug that's failing
