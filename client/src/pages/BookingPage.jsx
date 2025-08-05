import axios from 'axios';
import { addDays, eachDayOfInterval, endOfWeek, format, isSameDay, startOfWeek } from 'date-fns';
import { Calendar, CheckCircle, Clock, Mail, MessageSquare, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

const BookingPage = () => {
  const { hostId } = useParams();
  const [host, setHost] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    notes: ''
  });

  useEffect(() => {
    fetchHostInfo();
  }, [hostId]);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDate, hostId]);

  const fetchHostInfo = async () => {
    try {
      const response = await axios.get(`/user/${hostId}`);
      setHost(response.data.user);
    } catch (error) {
      toast.error('Host not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const response = await axios.get(`/availability/${hostId}/${format(selectedDate, 'yyyy-MM-dd')}`);
      setAvailableSlots(response.data.availableSlots);
    } catch (error) {
      toast.error('Failed to fetch available slots');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTimeSlot) {
      toast.error('Please select a date and time slot');
      return;
    }

    setBookingLoading(true);
    try {
      const bookingData = {
        hostId,
        guestName: formData.guestName,
        guestEmail: formData.guestEmail,
        date: format(selectedDate, 'yyyy-MM-dd'),
        startTime: selectedTimeSlot.startTime,
        endTime: selectedTimeSlot.endTime,
        duration: 30, // Default 30 minutes
        notes: formData.notes
      };

      await axios.post('/bookings', bookingData);
      toast.success('Booking created successfully!');
      
      // Reset form
      setFormData({ guestName: '', guestEmail: '', notes: '' });
      setSelectedDate(null);
      setSelectedTimeSlot(null);
      setAvailableSlots([]);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create booking';
      toast.error(message);
    } finally {
      setBookingLoading(false);
    }
  };

  const renderCalendarDays = () => {
    const today = new Date();
    const startDate = startOfWeek(today);
    const endDate = endOfWeek(addDays(today, 13)); // Show 2 weeks
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    return days.map((day) => {
      const isToday = isSameDay(day, today);
      const isSelected = selectedDate && isSameDay(day, selectedDate);
      const isPast = day < today;

      return (
        <button
          key={day.toISOString()}
          onClick={() => !isPast && setSelectedDate(day)}
          disabled={isPast}
          className={`p-4 rounded-2xl text-center transition-all duration-400 ${
            isPast
              ? 'bg-white/10 soft-text-muted cursor-not-allowed'
              : isSelected
              ? 'bg-gradient-to-br from-blue-500 to-purple-600 soft-text shadow-xl scale-105'
              : isToday
              ? 'bg-gradient-to-br from-blue-500/20 to-purple-600/20 text-blue-300 hover:bg-gradient-to-br hover:from-blue-500/30 hover:to-purple-600/30'
              : 'glass hover:bg-white/20 soft-text'
          }`}
        >
          <div className="text-xs font-medium mb-1">{format(day, 'EEE')}</div>
          <div className="text-xl font-bold">{format(day, 'd')}</div>
          <div className="text-xs">{format(day, 'MMM')}</div>
        </button>
      );
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold soft-text mb-2">Loading...</h2>
          <p className="soft-text-secondary">Preparing your booking experience</p>
        </div>
      </div>
    );
  }

  if (!host) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold soft-text mb-4">Host Not Found</h1>
          <p className="soft-text-secondary text-lg">The booking link you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="glass rounded-3xl p-8 shadow-2xl mb-8">
          <div className="flex items-center space-x-6">
            <div className="profile-avatar w-20 h-20 rounded-full flex items-center justify-center">
              <span className="text-white text-2xl font-bold">
                {host.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-3xl font-bold soft-text mb-2">Book with {host.name}</h1>
              <p className="soft-text-secondary text-lg">Select a date and time to schedule your appointment</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Calendar and Time Slots */}
          <div className="space-y-6">
            {/* Calendar */}
            <div className="glass rounded-3xl p-6 shadow-2xl">
              <h2 className="text-xl font-bold soft-text mb-6">Select Date</h2>
              <div className="grid grid-cols-7 gap-3">
                {renderCalendarDays()}
              </div>
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div className="glass rounded-3xl p-6 shadow-2xl">
                <h2 className="text-xl font-bold soft-text mb-6">
                  Available Times for {format(selectedDate, 'EEEE, MMMM d')}
                </h2>
                {availableSlots.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-br from-gray-500 to-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Clock className="h-8 w-8 text-white" />
                    </div>
                    <p className="soft-text-secondary">No available slots for this date</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`time-slot p-4 rounded-2xl border transition-all duration-400 ${
                          selectedTimeSlot === slot
                            ? 'bg-gradient-to-br from-blue-500 to-purple-600 soft-text border-blue-400 shadow-xl scale-105'
                            : 'glass border-white/20 hover:border-white/40 soft-text'
                        }`}
                      >
                        <div className="font-semibold text-lg">{slot.startTime}</div>
                        <div className="text-sm opacity-80">30 min</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Booking Form */}
          <div className="glass rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold soft-text mb-6">Booking Details</h2>
            
            {selectedDate && selectedTimeSlot ? (
              <div className="mb-8 p-6 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-2xl border border-blue-400/30">
                <div className="flex items-center space-x-3 text-blue-300 mb-4">
                  <CheckCircle className="h-6 w-6" />
                  <span className="font-semibold text-lg">Selected Appointment</span>
                </div>
                <div className="space-y-3 soft-text">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-blue-300" />
                    <span>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-blue-300" />
                    <span>{selectedTimeSlot.startTime} - {selectedTimeSlot.endTime} (30 minutes)</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-8 p-6 bg-white/10 rounded-2xl border border-white/20">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <p className="soft-text-secondary">
                    Please select a date and time slot to continue with your booking.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="form-group">
                <label className="block text-sm font-medium soft-text-secondary mb-3">
                  Your Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 soft-text-muted" />
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.guestName}
                    onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                    className="input-focus w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-xl soft-text placeholder-white/50 focus:outline-none focus:border-white/40 backdrop-blur-sm"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="block text-sm font-medium soft-text-secondary mb-3">
                  Email Address *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 soft-text-muted" />
                  </div>
                  <input
                    type="email"
                    required
                    value={formData.guestEmail}
                    onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                    className="input-focus w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-xl soft-text placeholder-white/50 focus:outline-none focus:border-white/40 backdrop-blur-sm"
                    placeholder="Enter your email address"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="block text-sm font-medium soft-text-secondary mb-3">
                  Notes (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 pt-4 flex items-start pointer-events-none">
                    <MessageSquare className="h-5 w-5 soft-text-muted" />
                  </div>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={4}
                    className="input-focus w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-xl soft-text placeholder-white/50 focus:outline-none focus:border-white/40 backdrop-blur-sm resize-none"
                    placeholder="Any additional information for your appointment..."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedDate || !selectedTimeSlot || bookingLoading}
                className="btn-primary w-full py-4 px-6 rounded-xl text-white font-semibold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                {bookingLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                    Creating Booking...
                  </div>
                ) : (
                  'Confirm Booking'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage; 
