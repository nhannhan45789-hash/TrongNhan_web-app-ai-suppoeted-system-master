# Web Dashboard - Conversation Management System

Web dashboard system for managing conversations with 3 user types: Admin, Staff, and Customer.

## Features

### Admin
- Manage staff (CRUD)
- Manage customers (View list, search)
- Manage conversations (View list, filter by time, issue type, staff, customer)
- View conversation details and messages

### Staff
- Upload audio and process via AI to create conversation
- Manage conversations (View list, filter by time, issue type, customer)
- View conversation details and send messages

### Customer
- Register account
- Login
- View conversation history (filter by time, issue type, staff)
- View conversation details and send messages

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (or copy from `.env.example` if available):
```env
# Required: Backend API base URL
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Optional: Base path if app is served from subdirectory
NEXT_PUBLIC_BASE_PATH=

# Optional: Port for production server (defaults to 3003)
PORT=3003
```

**Important**: `NEXT_PUBLIC_API_URL` must be set before running `npm run build` because Next.js embeds this value at build time.

3. Verify environment configuration (optional):
```bash
npm run check-env
```

4. Run development server:
```bash
npm run dev
```

4. Access the application at: `http://localhost:3001`

## Project Structure

```
src/
├── app/
│   ├── admin/          # Pages for Admin and Staff
│   │   ├── dashboard/
│   │   ├── users/
│   │   ├── customers/
│   │   ├── conversations/
│   │   └── upload-audio/
│   ├── customer/       # Pages for Customer
│   │   └── conversations/
│   └── auth/           # Authentication pages
│       ├── sign-in/
│       └── sign-up/
├── components/
│   ├── tables/         # DataTable component
│   ├── filters/        # Filter components
│   ├── loading/        # Loading components
│   └── error/          # Error components
├── contexts/
│   └── AuthContext.tsx # Authentication context
├── services/
│   └── api.ts          # API service
└── types/
    └── api.ts          # TypeScript types
```

## API Integration

The system integrates with API backend at `NEXT_PUBLIC_API_URL`. Ensure the API server is running before using the frontend.

### Environment Variables

- **NEXT_PUBLIC_API_URL** (Required): Backend API base URL
  - Development: `http://localhost:3000/api`
  - Production: Set to your production API URL
  - **Important**: This value is embedded at build time. You must set it before running `npm run build`.

- **NEXT_PUBLIC_BASE_PATH** (Optional): Base path if app is served from a subdirectory

- **PORT** (Optional): Port for production server (defaults to 3003)

### Building and Starting

1. **Set environment variables** before building:
   ```bash
   export NEXT_PUBLIC_API_URL=http://localhost:3000/api
   # Or create .env file with the variables
   ```

2. **Build the application**:
   ```bash
   npm run build
   ```
   The build script will automatically check environment variables.

3. **Start the production server**:
   ```bash
   npm start
   ```
   The start script will display the configured API URL.

## Routes

### Admin/Staff Routes
- `/admin/dashboard` - Dashboard
- `/admin/users` - Manage staff (Admin only)
- `/admin/customers` - Manage customers (Admin only)
- `/admin/conversations` - Manage conversations
- `/admin/conversations/[id]` - Conversation details
- `/admin/upload-audio` - Upload audio (Staff/Admin)

### Customer Routes
- `/customer/conversations` - Conversation history
- `/customer/conversations/[id]` - Conversation details

### Auth Routes
- `/auth/sign-in` - Login
- `/auth/sign-up` - Register (Customer only)

## Components

### DataTable
Reusable data table component with row click support.

### ConversationFilters
Filter component for conversations with options:
- Filter by time (startDate, endDate)
- Filter by issue type (issueType)
- Filter by status (status)
- Filter by staff (staffId)
- Filter by customer (customerId)

### LoadingSpinner
Component to display loading state.

### ErrorMessage
Component to display errors with retry capability.

## Authentication

The system uses JWT tokens stored in localStorage. Auth context manages:
- User authentication state
- User/Customer information
- Login/Logout functionality
- Role-based access control

## Notes

- Audio upload currently uses simulation. In production, needs integration with actual AI service.
- All API calls have error handling and loading states.
- UI is designed to be responsive with Chakra UI.
