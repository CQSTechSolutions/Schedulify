import axios from 'axios';
import { Check, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const Profile = ({ user, onUpdate }) => {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const daysOfWeek = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];

  useEffect(() => {
    if (user.availability && user.availability.length > 0) {
      setAvailability(user.availability);
    } else {
      // Initialize with default availability
      const defaultAvailability = daysOfWeek.map(day => ({
        day: day.key,
        startTime: '09:00',
        endTime: '17:00',
        isAvailable: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day.key)
      }));
      setAvailability(defaultAvailability);
    }
  }, [user]);

  const handleAvailabilityChange = (dayKey, field, value) => {
    setAvailability(prev => 
      prev.map(day => 
        day.day === dayKey 
          ? { ...day, [field]: value }
          : day
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await axios.put('/user/availability', { availability });
      onUpdate(response.data.user);
      toast.success('Availability updated successfully!');
    } catch (error) {
      toast.error('Failed to update availability');
    } finally {
      setSaving(false);
    }
  };

  const toggleDayAvailability = (dayKey) => {
    handleAvailabilityChange(dayKey, 'isAvailable', !availability.find(d => d.day === dayKey)?.isAvailable);
  };

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Profile Header */}
      <div className="glass rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className="profile-avatar w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center">
            <span className="text-white text-2xl sm:text-3xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold soft-text mb-2">{user.name}</h1>
            <p className="soft-text-secondary text-base sm:text-lg">{user.email}</p>
            <p className="soft-text-muted text-sm">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Availability Settings */}
      <div className="glass rounded-3xl shadow-2xl">
        <div className="p-4 sm:p-6 lg:p-8 border-b border-white/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold soft-text mb-2">Availability Settings</h2>
              <p className="soft-text-secondary text-sm sm:text-base">Set your available hours for bookings</p>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary px-6 sm:px-8 py-2 sm:py-3 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            >
              {saving ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2 sm:mr-3"></div>
                  <span className="text-sm sm:text-base">Saving...</span>
                </div>
              ) : (
                <div className="flex items-center">
                  <Save className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  <span className="text-sm sm:text-base">Save Changes</span>
                </div>
              )}
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 min-h-96">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {daysOfWeek.map((day) => {
              const dayAvailability = availability.find(d => d.day === day.key);
              const isAvailable = dayAvailability?.isAvailable || false;

              return (
                <div key={day.key} className="glass rounded-xl p-3 sm:p-4 card-hover">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-3 sm:space-y-0 mb-3 sm:mb-4">
                    <div className="flex items-center space-x-3 sm:space-x-4">
                      <button
                        onClick={() => toggleDayAvailability(day.key)}
                        className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${
                          isAvailable 
                            ? 'bg-gradient-to-br from-blue-500 to-purple-600 border-blue-500 shadow-lg' 
                            : 'bg-white/10 border-white/30 hover:border-white/50'
                        }`}
                      >
                        {isAvailable && <Check className="h-4 w-4 sm:h-5 sm:w-5 text-white" />}
                      </button>
                      <span className="font-semibold soft-text text-base sm:text-lg">{day.label}</span>
                    </div>
                    <span className={`px-3 py-1 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium ${
                      isAvailable 
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' 
                        : 'bg-white/10 soft-text-muted'
                    }`}>
                      {isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  {isAvailable && (
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium soft-text-secondary mb-2">
                          Start Time
                        </label>
                        <input
                          type="time"
                          value={dayAvailability?.startTime || '09:00'}
                          onChange={(e) => handleAvailabilityChange(day.key, 'startTime', e.target.value)}
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-white/10 border border-white/20 rounded-xl soft-text focus:outline-none focus:border-white/40 backdrop-blur-sm transition-all duration-300 text-sm sm:text-base"
                        />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-medium soft-text-secondary mb-2">
                          End Time
                        </label>
                        <input
                          type="time"
                          value={dayAvailability?.endTime || '17:00'}
                          onChange={(e) => handleAvailabilityChange(day.key, 'endTime', e.target.value)}
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-white/10 border border-white/20 rounded-xl soft-text focus:outline-none focus:border-white/40 backdrop-blur-sm transition-all duration-300 text-sm sm:text-base"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-white/20">
            <h3 className="text-lg sm:text-xl font-bold soft-text mb-4 sm:mb-6">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <button
                onClick={() => {
                  const businessHours = daysOfWeek.map(day => ({
                    day: day.key,
                    startTime: '09:00',
                    endTime: '17:00',
                    isAvailable: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day.key)
                  }));
                  setAvailability(businessHours);
                }}
                className="glass px-4 sm:px-6 py-3 sm:py-4 rounded-xl hover:bg-white/20 transition-all duration-300 text-left"
              >
                <h4 className="font-semibold soft-text mb-1 text-sm sm:text-base">Business Hours</h4>
                <p className="soft-text-secondary text-xs sm:text-sm">Mon-Fri, 9 AM - 5 PM</p>
              </button>
              <button
                onClick={() => {
                  const allDay = daysOfWeek.map(day => ({
                    day: day.key,
                    startTime: '00:00',
                    endTime: '23:59',
                    isAvailable: true
                  }));
                  setAvailability(allDay);
                }}
                className="glass px-4 sm:px-6 py-3 sm:py-4 rounded-xl hover:bg-white/20 transition-all duration-300 text-left"
              >
                <h4 className="font-semibold soft-text mb-1 text-sm sm:text-base">Available All Day</h4>
                <p className="soft-text-secondary text-xs sm:text-sm">24/7 availability</p>
              </button>
              <button
                onClick={() => {
                  const unavailable = daysOfWeek.map(day => ({
                    day: day.key,
                    startTime: '09:00',
                    endTime: '17:00',
                    isAvailable: false
                  }));
                  setAvailability(unavailable);
                }}
                className="glass px-4 sm:px-6 py-3 sm:py-4 rounded-xl hover:bg-white/20 transition-all duration-300 text-left"
              >
                <h4 className="font-semibold soft-text mb-1 text-sm sm:text-base">Set Unavailable</h4>
                <p className="soft-text-secondary text-xs sm:text-sm">Disable all days</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Link */}
      <div className="glass rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl">
        <h3 className="text-lg sm:text-xl font-bold soft-text mb-3 sm:mb-4">Your Booking Link</h3>
        <p className="soft-text-secondary text-sm sm:text-base mb-4 sm:mb-6">
          Share this link with others so they can book appointments with you:
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 p-3 sm:p-4 bg-white/10 rounded-xl backdrop-blur-sm">
          <input
            type="text"
            value={`${window.location.origin}/book/${user._id}`}
            readOnly
            className="flex-1 bg-transparent border-none outline-none soft-text font-mono text-xs sm:text-sm px-0"
          />
          <button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/book/${user._id}`);
              toast.success('Link copied to clipboard!');
            }}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs sm:text-sm rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 whitespace-nowrap"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile; 
