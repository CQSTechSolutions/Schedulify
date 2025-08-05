import axios from 'axios';
import { addMonths, eachDayOfInterval, endOfMonth, format, isSameDay, startOfMonth, subMonths } from 'date-fns';
import { Calendar as CalendarIcon, CheckCircle, ChevronLeft, ChevronRight, Clock, Clock as ClockIcon, Trash2, X, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const Calendar = ({ user }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [hostBookings, setHostBookings] = useState([]);
  const [guestBookings, setGuestBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedBookings, setSelectedBookings] = useState([]);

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

  const deleteBooking = async (bookingId) => {
    try {
      await axios.delete(`/bookings/${bookingId}`);
      toast.success('Booking deleted');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to delete booking');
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

  // Combine all bookings with type information
  const allBookings = [
    ...filteredHostBookings.map(booking => ({ ...booking, type: 'host' })),
    ...filteredGuestBookings.map(booking => ({ ...booking, type: 'guest' }))
  ];

  const getBookingsForDate = (date) => {
    return allBookings.filter(booking => isSameDay(new Date(booking.date), date));
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setSelectedBookings(getBookingsForDate(date));
  };

  const renderCalendarDays = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Add padding days for the start of the month
    const startPadding = [];
    for (let i = 0; i < monthStart.getDay(); i++) {
      startPadding.push(null);
    }

    const allDays = [...startPadding, ...days];

    return allDays.map((day, index) => {
      if (!day) {
        return <div key={`empty-${index}`} className="h-16 sm:h-20 lg:h-24 border border-white/10 bg-white/5 rounded-xl"></div>;
      }

      const dayBookings = getBookingsForDate(day);
      const isToday = isSameDay(day, new Date());
      const isSelected = selectedDate && isSameDay(day, selectedDate);

      return (
        <div
          key={day.toISOString()}
          className={`calendar-day h-16 sm:h-20 lg:h-24 border border-white/10 p-2 sm:p-3 cursor-pointer transition-all duration-300 rounded-xl ${
            isToday ? 'bg-gradient-to-br from-blue-500/20 to-purple-600/20 border-blue-400/30 shadow-lg' : ''
          } ${isSelected ? 'bg-gradient-to-br from-blue-500/30 to-purple-600/30 border-blue-400/50 shadow-xl scale-105' : 'hover:bg-white/10'}`}
          onClick={() => handleDateClick(day)}
        >
          <div className="flex justify-between items-start mb-1">
            <span className={`text-sm sm:text-base font-semibold ${isToday ? 'text-blue-300' : 'soft-text'}`}>
              {format(day, 'd')}
            </span>
            {dayBookings.length > 0 && (
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs rounded-full px-1.5 py-0.5 font-medium shadow-lg">
                {dayBookings.length}
              </span>
            )}
          </div>
          <div className="space-y-0.5">
            {dayBookings.slice(0, 1).map((booking) => (
              <div
                key={booking._id}
                className={`text-xs p-1 rounded-lg truncate shadow-sm border ${
                  booking.type === 'host' 
                    ? 'bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-200 border-purple-400/30 shadow-purple-500/20' 
                    : 'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 border-green-400/30 shadow-green-500/20'
                }`}
                title={`${booking.type === 'host' ? 'Hosting' : 'Guest'}: ${booking.guestName || booking.hostId.name} - ${booking.startTime}`}
              >
                {booking.type === 'host' ? '👤' : '📅'} {booking.guestName || booking.hostId.name}
              </div>
            ))}
            {dayBookings.length > 1 && (
              <div className="text-xs soft-text-muted text-center">
                +{dayBookings.length - 1} more
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="soft-text-secondary">Loading your calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="glass rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold soft-text mb-2">Calendar</h1>
            <p className="soft-text-secondary text-sm sm:text-lg">View and manage your bookings</p>
          </div>
          <div className="flex items-center space-x-4 sm:space-x-6">
            <button
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-2 sm:p-3 hover:bg-white/10 rounded-xl transition-all duration-300 group"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 soft-text group-hover:scale-110 transition-transform" />
            </button>
            <h2 className="text-lg sm:text-2xl font-bold soft-text">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <button
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-2 sm:p-3 hover:bg-white/10 rounded-xl transition-all duration-300 group"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 soft-text group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {/* Calendar */}
        <div className={`glass rounded-3xl shadow-2xl transition-all duration-500 ease-in-out ${
          selectedDate ? 'lg:col-span-2' : 'lg:col-span-3'
        }`}>
          <div className="p-3 sm:p-4 lg:p-6 border-b border-white/20">
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs sm:text-sm font-medium soft-text-muted">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>
          </div>
          <div className="p-3 sm:p-4 lg:p-6">
            <div className="grid grid-cols-7 gap-2 sm:gap-3">
              {renderCalendarDays()}
            </div>
          </div>
        </div>

        {/* Selected Date Details */}
        <div className={`glass rounded-3xl shadow-2xl transition-all duration-500 ease-in-out overflow-hidden ${
          selectedDate ? 'lg:col-span-1 opacity-100' : 'lg:col-span-0 opacity-0 max-h-0 lg:max-w-0'
        }`}>
          <div className="p-3 sm:p-4 lg:p-6 border-b border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg sm:text-xl font-semibold soft-text">
                  {selectedDate ? format(selectedDate, 'MMMM dd, yyyy') : 'Select a date'}
                </h3>
                <p className="soft-text-secondary text-sm">
                  {selectedDate && `${selectedBookings.length} booking${selectedBookings.length !== 1 ? 's' : ''}`}
                </p>
              </div>
              <button
                onClick={() => setSelectedDate(null)}
                className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300 text-white/70 hover:text-white"
                title="Close details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="p-3 sm:p-4 lg:p-6 max-h-[700px] overflow-y-auto">
            {!selectedDate ? (
              <div className="text-center py-8 sm:py-12">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg">
                  <CalendarIcon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <p className="soft-text-secondary text-sm">Click on a date to view bookings</p>
              </div>
            ) : selectedBookings.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-gray-500 to-gray-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg">
                  <CalendarIcon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <p className="soft-text-secondary text-sm">No bookings for this date</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {selectedBookings.map((booking) => (
                  <div key={booking._id} className="group">
                    {/* Enhanced Booking Card */}
                    <div className="relative bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] group-hover:border-white/30 overflow-hidden">
                      {/* Card Header */}
                      <div className="p-3 sm:p-4 pb-2">
                        <div className="flex items-start justify-between">
                          {/* User Info */}
                          <div className="flex items-center space-x-3 flex-1 min-w-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md flex-shrink-0 ${
                              booking.type === 'host' 
                                ? 'bg-gradient-to-br from-purple-500 to-purple-600' 
                                : 'bg-gradient-to-br from-green-500 to-green-600'
                            }`}>
                              <span className="text-white text-sm font-bold">
                                {booking.type === 'host' ? 'H' : 'G'}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-semibold text-gray-900 text-sm truncate">
                                {booking.type === 'host' ? booking.guestName : booking.hostId.name}
                              </h4>
                              <p className="text-xs text-gray-600 truncate">
                                {booking.type === 'host' ? booking.guestEmail : booking.hostId.email}
                              </p>
                            </div>
                          </div>

                          {/* Status and Actions */}
                          <div className="flex items-center space-x-2 flex-shrink-0">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                              {getStatusIcon(booking.status)}
                              <span className="ml-1 capitalize">{booking.status}</span>
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteBooking(booking._id);
                              }}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-500/10 rounded-lg transition-all duration-300 opacity-0 group-hover:opacity-100"
                              title="Delete booking"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* Type Badge */}
                        <div className="mt-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            booking.type === 'host' 
                              ? 'bg-purple-500/20 text-purple-700 border border-purple-500/30' 
                              : 'bg-green-500/20 text-green-700 border border-green-500/30'
                          }`}>
                            {booking.type === 'host' ? 'Host' : 'Guest'}
                          </span>
                        </div>
                      </div>

                      {/* Time Information */}
                      <div className="px-3 sm:px-4 pb-2">
                        <div className="flex items-center text-xs text-gray-600 bg-white/5 rounded-lg p-2">
                          <Clock className="h-3 w-3 mr-2 text-blue-500 flex-shrink-0" />
                          <span className="font-medium">{booking.startTime} - {booking.endTime}</span>
                          <span className="mx-2 text-gray-400">•</span>
                          <span className="text-gray-500">{booking.duration} min</span>
                        </div>
                      </div>

                      {/* Notes */}
                      {booking.notes && (
                        <div className="px-3 sm:px-4 pb-2">
                          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-2">
                            <p className="text-xs text-gray-700 leading-relaxed">{booking.notes}</p>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      {booking.type === 'host' && booking.status === 'pending' && (
                        <div className="px-3 sm:px-4 pb-3 sm:pb-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => updateBookingStatus(booking._id, 'confirmed')}
                              className="flex-1 px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-medium rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                              ✓ Confirm
                            </button>
                            <button
                              onClick={() => updateBookingStatus(booking._id, 'cancelled')}
                              className="flex-1 px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-medium rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                              ✕ Decline
                            </button>
                          </div>
                        </div>
                      )}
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

export default Calendar; 
