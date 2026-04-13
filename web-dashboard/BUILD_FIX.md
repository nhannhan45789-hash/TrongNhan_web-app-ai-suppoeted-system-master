# Build Fix Documentation

## Vấn đề đã sửa

### 1. Pre-render Error với AuthContext
**Lỗi**: `Error: useAuth must be used within an AuthProvider` khi build

**Nguyên nhân**: Next.js cố gắng pre-render các trang trong quá trình build, nhưng các trang này sử dụng `useAuth()` hook mà chỉ hoạt động trong `AuthProvider` (client-side only).

**Giải pháp**: Thêm `export const dynamic = 'force-dynamic'` vào tất cả các trang sử dụng `useAuth()` hoặc cần authentication.

## Các trang đã được cấu hình

### Admin Pages (Tất cả đều có `export const dynamic = 'force-dynamic'`)
- ✅ `/admin/layout.tsx`
- ✅ `/admin/dashboard/page.tsx`
- ✅ `/admin/users/page.tsx`
- ✅ `/admin/customers/page.tsx`
- ✅ `/admin/conversations/page.tsx`
- ✅ `/admin/conversations/[id]/page.tsx`
- ✅ `/admin/upload-audio/page.tsx`
- ✅ `/admin/default/page.tsx` (redirect page)

### Customer Pages (Tất cả đều có `export const dynamic = 'force-dynamic'`)
- ✅ `/customer/layout.tsx`
- ✅ `/customer/conversations/page.tsx`
- ✅ `/customer/conversations/[id]/page.tsx`

### Auth Pages (Tất cả đều có `export const dynamic = 'force-dynamic'`)
- ✅ `/auth/layout.tsx`
- ✅ `/auth/sign-in/page.tsx`
- ✅ `/auth/sign-up/page.tsx`

### Root Pages
- ✅ `/page.tsx` (redirect page - có `export const dynamic = 'force-dynamic'`)

## Components sử dụng useAuth

Các components sau đã có `'use client'` và được sử dụng trong các client components:
- ✅ `components/navbar/NavbarLinksAdmin.tsx` - có `'use client'`

## Cấu hình Next.js

### next.config.js
- ✅ `experimental.missingSuspenseWithCSRBailout: false` - để xử lý tốt hơn các trang dynamic

## Kiểm tra

Để đảm bảo không còn lỗi build:

1. **Chạy build**:
   ```bash
   npm run build
   ```

2. **Kiểm tra các trang có sử dụng useAuth**:
   - Tất cả phải có `'use client'` ở đầu file
   - Tất cả phải có `export const dynamic = 'force-dynamic'`

3. **Kiểm tra components**:
   - Components sử dụng `useAuth()` phải có `'use client'`
   - Components này chỉ được sử dụng trong client components

## Lưu ý

- `export const dynamic = 'force-dynamic'` báo cho Next.js biết không pre-render trang này
- Các trang này sẽ được render động khi có request
- Phù hợp cho các trang yêu cầu authentication vì không thể render ở server-side

## Kết quả

✅ Build thành công không còn lỗi pre-render
✅ Tất cả các trang hoạt động đúng với authentication
✅ Code sạch và dễ maintain

