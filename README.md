# Schedulify - Booking Service

A modern, Calendly-like booking service built with React, Node.js, and MongoDB. Users can create accounts, set their availability, and share booking links for others to schedule appointments.

## Features

- **User Authentication**: Secure registration and login system
- **Availability Management**: Set custom availability for each day of the week
- **Calendar Interface**: Beautiful monthly calendar view with booking management
- **Booking System**: External users can book appointments through shared links
- **Real-time Updates**: Instant booking status updates and notifications
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Modern UI**: Clean, intuitive interface built with Tailwind CSS

## Tech Stack

### Frontend
- React 19
- React Router for navigation
- Tailwind CSS for styling
- Lucide React for icons
- Axios for API calls
- React Hot Toast for notifications
- Date-fns for date manipulation

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Express Validator for input validation
- Moment.js for date handling

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Schedulify
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Set up environment variables**
   
   Create a `.env` file in the server directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/schedulify
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   ```

5. **Start MongoDB**
   
   Make sure MongoDB is running on your system. If using MongoDB Atlas, update the connection string in the `.env` file.

6. **Run the development servers**

   In the server directory:
   ```bash
   npm run dev
   ```

   In the client directory (new terminal):
   ```bash
   npm run dev
   ```

7. **Access the application**
   
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## Usage

### For Hosts (Service Providers)

1. **Register/Login**: Create an account or sign in
2. **Set Availability**: Go to Profile page and configure your available hours
3. **Share Link**: Copy your booking link and share it with clients
4. **Manage Bookings**: View and manage incoming booking requests

### For Guests (Clients)

1. **Access Booking Link**: Use the link shared by the host
2. **Select Date**: Choose from available dates
3. **Pick Time Slot**: Select from available time slots
4. **Fill Details**: Enter your name, email, and optional notes
5. **Confirm Booking**: Submit the booking request

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### User Management
- `GET /api/user/profile` - Get user profile (authenticated)
- `GET /api/user/:id` - Get user by ID (public)
- `PUT /api/user/availability` - Update availability (authenticated)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/host` - Get hosted bookings (authenticated)
- `GET /api/bookings/guest` - Get guest bookings (authenticated)
- `PUT /api/bookings/:id/status` - Update booking status (authenticated)

### Availability
- `GET /api/availability/:hostId/:date` - Get available slots for a host on a date

## Project Structure

```
Schedulify/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # App entry point
│   └── package.json
├── server/                # Node.js backend
│   ├── server.js          # Express server
│   └── package.json
└── README.md
```

## Features in Detail

### Calendar View
- Monthly calendar with booking indicators
- Click on dates to view detailed booking information
- Color-coded booking types (hosting vs. guest)
- Navigation between months

### Availability Management
- Set different hours for each day of the week
- Enable/disable specific days
- Quick actions for common availability patterns
- Real-time availability updates

### Booking System
- Conflict detection to prevent double bookings
- Automatic time slot generation based on availability
- Booking status management (pending, confirmed, cancelled)
- Email notifications (can be extended)

### Dashboard
- Overview of upcoming bookings
- Quick actions for common tasks
- Booking status management
- Share booking link functionality

## Future Enhancements

- Email notifications for booking confirmations
- Calendar integration (Google Calendar, Outlook)
- Video conferencing integration
- Payment processing
- Recurring bookings
- Team scheduling
- Analytics and reporting
- Mobile app

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.
