# Employee Management System (MERN Stack)

A full-stack Employee Management System built with MongoDB, Express.js, React (Vite), and Node.js.

## Features

- Create, read, update, and delete (CRUD) employee records
- Summary cards for Total, Active, and Inactive employees
- Debounced search (name, email, department, designation) and status filtering via backend query params
- Reusable Add/Edit modal form with client-side and server-side validation
- Employee details modal with formatted dates
- Delete confirmation dialog, loading states, dismissible error/retry banner, and success notifications
- Responsive layout (table on desktop/tablet, card layout on mobile)

## Setup & Run Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd employee-management/server
npm install
cp .env.example .env
```

Update `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/employee_management
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd employee-management/client
npm install
cp .env.example .env
```

Update `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend dev server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production deployment

The project includes `client/.env.production`, which points Vercel builds at the
Render API:

```env
VITE_API_URL=https://employee-managent-1.onrender.com/api
```

On Render, set `CLIENT_ORIGIN` to the deployed Vercel URL:

```env
CLIENT_ORIGIN=https://client-zeta-two-95.vercel.app
```

Vercel preview and production `*.vercel.app` domains are also accepted, so a
new Vercel deployment URL can call the API without another CORS code change.

Set `MONGO_URI` in Render's environment variables; do not commit database
credentials. Redeploy the Render service after changing its environment
variables, then redeploy Vercel so it rebuilds the frontend with the production
API URL.

---

## API Documentation

Base URL: `/api/employees`

### 1. Create Employee
- **POST** `/api/employees`
- **Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "phone": "9876543210",
  "department": "Engineering",
  "designation": "Senior Software Engineer",
  "joiningDate": "2024-06-15",
  "status": "Active"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": {
    "_id": "66f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Aarav Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "9876543210",
    "department": "Engineering",
    "designation": "Senior Software Engineer",
    "joiningDate": "2024-06-15T00:00:00.000Z",
    "status": "Active",
    "createdAt": "2026-11-26T07:00:00.000Z",
    "updatedAt": "2026-11-26T07:00:00.000Z"
  }
}
```

### 2. Get All Employees
- **GET** `/api/employees?search=aarav&status=Active`
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Employees fetched successfully",
  "data": [
    {
      "_id": "66f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Aarav Sharma",
      "email": "aarav.sharma@example.com",
      "phone": "9876543210",
      "department": "Engineering",
      "designation": "Senior Software Engineer",
      "joiningDate": "2024-06-15T00:00:00.000Z",
      "status": "Active"
    }
  ],
  "counts": {
    "total": 1,
    "active": 1,
    "inactive": 0
  }
}
```

### 3. Get Single Employee
- **GET** `/api/employees/:id`
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Employee fetched successfully",
  "data": {
    "_id": "66f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Aarav Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "9876543210",
    "department": "Engineering",
    "designation": "Senior Software Engineer",
    "joiningDate": "2024-06-15T00:00:00.000Z",
    "status": "Active"
  }
}
```

### 4. Update Employee
- **PUT** `/api/employees/:id`
- **Request Body:** Same fields as Create Employee.
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Employee updated successfully",
  "data": {
    "_id": "66f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Aarav Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "9876543210",
    "department": "Engineering",
    "designation": "Staff Software Engineer",
    "joiningDate": "2024-06-15T00:00:00.000Z",
    "status": "Active"
  }
}
```

### 5. Delete Employee
- **DELETE** `/api/employees/:id`
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Employee deleted successfully",
  "data": {
    "_id": "66f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Aarav Sharma"
  }
}
```

---

## Manual CRUD Test Checklist

- **Create**
  - Submit valid employee -> 201 created, modal closes, success banner appears, table and summary cards update.
  - Submit empty/invalid fields (e.g. 1-char name, invalid email, 8-digit phone, future joining date) -> inline field errors block submission.
  - Submit duplicate email -> 409 error displayed inside the form modal without closing it.
- **Read**
  - Initial load -> spinner displays, then employee list and Total/Active/Inactive counts render.
  - Search -> type in search box, verify debounced (~400ms) API request filters by name, email, department, or designation.
  - Status filter -> switch between All / Active / Inactive and verify filtered results.
  - Single employee -> click View, verify all fields and formatted joining date appear in details modal.
- **Update**
  - Click Edit -> form opens prefilled; update fields and submit -> "Saving..." state shows, list refreshes with updated data.
  - Edit with invalid fields or another employee's email -> inline / 409 error displays inside form.
- **Delete**
  - Click Delete -> confirmation dialog appears; click Cancel -> dialog closes with no deletion.
  - Click Delete -> confirm -> "Deleting..." state shows, employee is removed, counts update, success message appears.
- **Error Handling**
  - Stop backend server and reload/retry -> dismissible error banner with Retry button appears.
  - Request `GET /api/employees/invalid-id` -> 400 Invalid employee ID format; `GET /api/employees/66f1a2b3c4d5e6f7a8b9c0d9` -> 404 Employee not found.
- **Responsive Layout**
  - Desktop (> 768px): 3-column summary grid, full table with horizontal scroll fallback.
  - Mobile (<= 768px): 1-column summary cards, mobile card layout instead of table, full-width stacked form fields.
