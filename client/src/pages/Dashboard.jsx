import axios from 'axios';
import { format } from 'date-fns';
import { Calendar, CheckCircle, Clock, Clock as ClockIcon, ExternalLink, Plus, User, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Dashboard = ({ user }) => {
  const [hostBookings, setHostBookings] = useState([]);
  const [guestBookings, setGuestBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const [hostResponse, guestResponse] = await Promise.all([
        axios.get('/bookings/host'),
        axios.get('/bookings/guest')
      ]);

      setHostBookings(hostResponse.data.bookings);
      setGuestBookings(guestResponse.data.bookings);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      await axios.put(`/bookings/${bookingId}/status`, { status });
      toast.success(`Booking ${status}`);
      fetchBookings();
    } catch (error) {
      toast.error('Failed to update booking status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'status-confirmed';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
        return <ClockIcon className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  // Filter out duplicate bookings (same booking appearing in both host and guest lists)
  const filterDuplicateBookings = (hostBookings, guestBookings) => {
    const hostIds = new Set(hostBookings.map(booking => booking._id));
    const filteredGuestBookings = guestBookings.filter(booking => !hostIds.has(booking._id));
    
    return {
      hostBookings,
      guestBookings: filteredGuestBookings
    };
  };

  const { hostBookings: filteredHostBookings, guestBookings: filteredGuestBookings } = 
    filterDuplicateBookings(hostBookings, guestBookings);

  const upcomingHostBookings = filteredHostBookings
    .filter(booking => new Date(booking.date) >= new Date() && booking.status !== 'cancelled')
    .slice(0, 5);

  const upcomingGuestBookings = filteredGuestBookings
    .filter(booking => new Date(booking.date) >= new Date() && booking.status !== 'cancelled')
    .slice(0, 5);

  const totalBookings = filteredHostBookings.length + filteredGuestBookings.length;
  const pendingBookings = filteredHostBookings.filter(b => b.status === 'pending').length;
  const upcomingBookings = upcomingHostBookings.length + upcomingGuestBookings.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="soft-text-secondary">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Welcome Section */}
      <div className="glass rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className="profile-avatar w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center">
            <span className="text-white text-xl sm:text-2xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold soft-text mb-2">
              Welcome back, {user.name}! 👋
            </h1>
            <p className="soft-text-secondary text-base sm:text-lg">
              Here's what's happening with your schedule today
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        <div className="stat-card rounded-2xl p-4 sm:p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="soft-text-muted text-xs sm:text-sm font-medium">Total Bookings</p>
              <p className="text-2xl sm:text-3xl font-bold soft-text">{totalBookings}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="stat-card rounded-2xl p-4 sm:p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="soft-text-muted text-xs sm:text-sm font-medium">Hosting</p>
              <p className="text-2xl sm:text-3xl font-bold soft-text">{filteredHostBookings.length}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-green-500 to-teal-600 rounded-xl flex items-center justify-center">
              <User className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="stat-card rounded-2xl p-4 sm:p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="soft-text-muted text-xs sm:text-sm font-medium">Upcoming</p>
              <p className="text-2xl sm:text-3xl font-bold soft-text">{upcomingBookings}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center">
              <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="stat-card rounded-2xl p-4 sm:p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="soft-text-muted text-xs sm:text-sm font-medium">Pending</p>
              <p className="text-2xl sm:text-3xl font-bold soft-text">{pendingBookings}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <ClockIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        <div className="glass rounded-2xl p-4 sm:p-6 card-hover group flex flex-col">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-4">
              <h3 className="text-base sm:text-lg font-semibold soft-text">View Calendar</h3>
              <p className="soft-text-secondary text-sm">See all your bookings</p>
            </div>
          </div>
          <div className="mt-auto">
            <Link
              to="/calendar"
              className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center"
            >
              Open Calendar
            </Link>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 sm:p-6 card-hover group flex flex-col">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-green-500 to-teal-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <User className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-4">
              <h3 className="text-base sm:text-lg font-semibold soft-text">Manage Profile</h3>
              <p className="soft-text-secondary text-sm">Update availability</p>
            </div>
          </div>
          <div className="mt-auto">
            <Link
              to="/profile"
              className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-teal-600 text-white text-sm font-medium rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center"
            >
              Manage Profile
            </Link>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 sm:p-6 flex flex-col">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Plus className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-4">
              <h3 className="text-base sm:text-lg font-semibold soft-text">Share Link</h3>
              <p className="soft-text-secondary text-sm">Let others book with you</p>
            </div>
          </div>
          <div className="space-y-3 mt-auto">
            <div className="flex items-center space-x-2 p-2 sm:p-3 bg-white/10 rounded-xl text-xs sm:text-sm">
              <span className="soft-text-secondary truncate flex-1">
                {window.location.origin}/book/{user._id}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/book/${user._id}`);
                  toast.success('Link copied to clipboard!');
                }}
                className="text-blue-300 hover:text-blue-200 transition-colors flex-shrink-0"
              >
                <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/book/${user._id}`);
                toast.success('Link copied to clipboard!');
              }}
              className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white text-sm font-medium rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center"
            >
              Copy Link
            </button>
          </div>
        </div>
      </div>

      {/* Bookings Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
        {/* Host Bookings */}
        <div className="glass rounded-2xl shadow-2xl">
          <div className="p-4 sm:p-6 border-b border-white/20">
            <h2 className="text-lg sm:text-xl font-semibold soft-text">Your Hosted Bookings</h2>
            <p className="soft-text-secondary text-sm">Upcoming appointments you're hosting</p>
          </div>
          <div className="p-4 sm:p-6 max-h-96 overflow-y-auto">
            {upcomingHostBookings.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <p className="soft-text-secondary text-sm">No upcoming hosted bookings</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {upcomingHostBookings.map((booking) => (
                  <div key={booking._id} className="booking-card p-3 sm:p-4">
                    <div className="flex justify-between items-start mb-2 sm:mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{booking.guestName}</h3>
                        <p className="text-xs sm:text-sm text-gray-600">{booking.guestEmail}</p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        <span className="ml-1 capitalize">{booking.status}</span>
                      </span>
                    </div>
                    <div className="flex items-center text-xs sm:text-sm text-gray-600 mb-2">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {format(new Date(booking.date), 'MMM dd, yyyy')}
                    </div>
                    <div className="flex items-center text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {booking.startTime} - {booking.endTime} ({booking.duration} min)
                    </div>
                    {booking.status === 'pending' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => updateBookingStatus(booking._id, 'confirmed')}
                          className="px-3 py-1 sm:px-4 sm:py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs sm:text-sm rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => updateBookingStatus(booking._id, 'cancelled')}
                          className="px-3 py-1 sm:px-4 sm:py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs sm:text-sm rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Guest Bookings */}
        <div className="glass rounded-2xl shadow-2xl">
          <div className="p-4 sm:p-6 border-b border-white/20">
            <h2 className="text-lg sm:text-xl font-semibold soft-text">Your Bookings</h2>
            <p className="soft-text-secondary text-sm">Appointments you've scheduled</p>
          </div>
          <div className="p-4 sm:p-6 max-h-96 overflow-y-auto">
            {upcomingGuestBookings.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <p className="soft-text-secondary text-sm">No upcoming bookings</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {upcomingGuestBookings.map((booking) => (
                  <div key={booking._id} className="booking-card p-3 sm:p-4">
                    <div className="flex justify-between items-start mb-2 sm:mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{booking.hostId.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-600">{booking.hostId.email}</p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        <span className="ml-1 capitalize">{booking.status}</span>
                      </span>
                    </div>
                    <div className="flex items-center text-xs sm:text-sm text-gray-600 mb-2">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {format(new Date(booking.date), 'MMM dd, yyyy')}
                    </div>
                    <div className="flex items-center text-xs sm:text-sm text-gray-600">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {booking.startTime} - {booking.endTime} ({booking.duration} min)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 
