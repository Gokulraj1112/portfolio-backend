# Frontend Integration Guide for Angular

## API Endpoints

### Get All Users
**GET** `/users`

**Response:**
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phoneNumber": "+1234567890",
    "message": "Hello, I'd like to discuss a project...",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
]
```

### Create New User
**POST** `/users`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "message": "Hello, I'd like to discuss a project..."
}
```

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "message": "Hello, I'd like to discuss a project...",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Update User
**PUT** `/users/:id`

**Request Body:** Same as POST
**Response:** Updated user object

### Delete User
**DELETE** `/users/:id`

**Response:** 204 No Content

## Angular Integration

Your existing `ContactService` should work perfectly with this backend. Just make sure to update the `apiUrl` to point to your local server:

```typescript
private apiUrl = 'http://localhost:3000/users';
```

## Required Form Fields
- **name** (required, min 2 characters)
- **email** (required, valid email format)
- **phoneNumber** (required, min 10 characters)
- **message** (required, min 10 characters)

## Data Storage
User submissions are stored in `/data/users.json` with automatic ID assignment and timestamps.

## CORS
CORS is enabled for all origins, so your Angular frontend can communicate with the backend without issues.