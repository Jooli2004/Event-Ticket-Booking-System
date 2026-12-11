# Event Ticket Booking System
## 🚀 Live Demo

[Click here to view Event Ticket Booking System](https://event-ticket-booking-frontend-m0em.onrender.com)


A full-stack web application for browsing events, booking tickets, managing bookings, and handling event administration.

## Features

### User Features
- Register and log in securely.
- View upcoming events.
- Search and filter events by name, venue, category, date, and ticket price.
- Book tickets for available events.
- View personal booking history.
- Cancel confirmed bookings before the event starts.
- View booking status and total price.

### Admin Features
- Create new events.
- View and manage events.
- Update event details.
- Add seats to existing events.
- Delete events when booking records do not exist.

### Security and Business Rules
- Passwords are hashed using bcrypt.
- JWT-based authentication.
- Admin-only event management.
- Event codes must be unique.
- Ticket count must be a positive integer.
- Bookings cannot be made for past events.
- Users can cancel only their own bookings.
- Cancelled bookings cannot be cancelled again.
- Cancelled tickets are returned to event availability.

## Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- HTML
- CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

**Testing**
- Jest
- Supertest
- ESLint

## Project Structure

```text
Event Ticket Booking/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── package.json
│
├── prompts/
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Event Ticket Booking"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
MONGODB_DATABASE=your_database_name
JWT_SECRET=your_secure_jwt_secret
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend at:

`http://localhost:5173`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events` | Get upcoming events and apply filters |
| POST | `/api/events` | Create an event (Admin) |
| PUT | `/api/events/:id` | Update an event (Admin) |
| DELETE | `/api/events/:id` | Delete an event (Admin) |
| PATCH | `/api/events/:id/add-seats` | Add seats (Admin) |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Book event tickets |
| GET | `/api/bookings/my-bookings` | View personal bookings |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |

Protected endpoints require a valid JWT token in the Authorization header.

## Running Tests

From the backend folder:

```bash
npm test
```

The backend test suite currently contains **49 passing tests across 10 test suites**.

For frontend code quality:

```bash
cd frontend
npm run lint
```

For production build:

```bash
npm run build
```

## Test Results

- Backend: 49 tests passed.
- Frontend ESLint: Passed.
- Frontend production build: Passed.
- Manual booking and cancellation flow tested.
- Event creation and editing tested.

## AI Usage

AI tools were used as development assistance during this project for guidance, code suggestions, debugging, test development, and documentation.

Details of AI assistance and the relevant conversation history are maintained in the `My AI Usage` documentation and `prompts/` directory, respectively.

## Security Notes

- Keep database credentials and JWT secrets private.
- Do not commit `.env` files.
- Use your own MongoDB connection string when setting up the project.
