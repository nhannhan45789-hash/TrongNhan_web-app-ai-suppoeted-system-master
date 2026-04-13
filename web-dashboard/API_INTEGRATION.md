# API Integration Guide

## API Base URL
- Default: `http://localhost:3000/api`
- Configurable via environment variable: `NEXT_PUBLIC_API_URL`

## Authentication
All API requests (except auth endpoints) require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Auth Endpoints (No authentication required)
- `POST /api/auth/login` - Admin/Staff login
- `POST /api/auth/customer/login` - Customer login  
- `POST /api/auth/customer/register` - Customer registration

### User Endpoints (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Customer Endpoints (Admin only)
- `GET /api/customers` - Get all customers (with filters)
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create customer
- `PATCH /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Conversation Endpoints
- `GET /api/conversations` - Get all conversations (Admin/Staff)
- `GET /api/conversations/my-conversations` - Get customer's conversations
- `GET /api/conversations/:id` - Get conversation by ID
- `POST /api/conversations` - Create conversation (Admin/Staff)
- `PATCH /api/conversations/:id` - Update conversation (Admin/Staff)
- `DELETE /api/conversations/:id` - Delete conversation (Admin only)
- `POST /api/conversations/upload-audio` - Upload audio (Admin/Staff)

### Message Endpoints
- `GET /api/messages?conversationId=:id` - Get messages
- `GET /api/messages/:id` - Get message by ID
- `POST /api/messages` - Create message
- `PATCH /api/messages/:id` - Update message
- `DELETE /api/messages/:id` - Delete message

## Error Handling
API service handles:
- 401 Unauthorized: Automatically logs out and redirects to sign-in
- Network errors: Shows user-friendly message
- NestJS error format: Extracts message from `{ message: string | string[] }`

## CORS Configuration
Backend CORS is configured to allow:
- All origins (development)
- Credentials
- All common HTTP methods
- Authorization and Content-Type headers

