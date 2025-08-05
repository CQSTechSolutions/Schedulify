import { Calendar, ChevronDown, LogOut, Menu, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="glass sticky top-0 z-[60] backdrop-blur-lg border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center group">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-40 transition-opacity duration-300"></div>
              </div>
              <span className="ml-3 text-xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                Schedulify
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link
                  to="/"
                  className="nav-link text-white/90 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:bg-white/10"
                >
                  Dashboard
                </Link>
                <Link
                  to="/calendar"
                  className="nav-link text-white/90 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:bg-white/10"
                >
                  Calendar
                </Link>
                
                {/* User Dropdown */}
                <div className="relative group">
                  <button className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 hover:bg-white/20 transition-all duration-300">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white text-sm font-bold">
                        {user.name && user.name.length > 0 ? user.name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    </div>
                    <span className="text-white text-sm font-medium">{user.name || 'User'}</span>
                    <ChevronDown className="h-4 w-4 text-white/70 transition-transform duration-300 group-hover:rotate-180" />
                  </button>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-56 glass rounded-2xl shadow-2xl border border-white/20 backdrop-blur-lg z-[70] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform scale-95 group-hover:scale-100">
                    <div className="py-2">
                      {/* User Info */}
                      <div className="px-4 py-3 border-b border-white/10">
                        <div className="flex items-center space-x-3">
                          {/* <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                            <span className="text-white text-base font-bold">
                              {user.name && user.name.length > 0 ? user.name.charAt(0).toUpperCase() : 'U'}
                            </span>
                          </div> */}
                          <div>
                            <p className="text-sm font-medium soft-text">{user.name || 'User'}</p>
                            <p className="text-xs soft-text-secondary">{user.email || 'No email'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-1">
                        <Link
                          to="/profile"
                          className="flex items-center px-4 py-3 text-sm soft-text hover:bg-white/10 transition-all duration-300"
                        >
                          <User className="h-4 w-4 mr-3" />
                          Profile Settings
                        </Link>
                        <div className="border-t border-white/10 my-1"></div>
                        <button
                          onClick={() => {
                            onLogout();
                          }}
                          className="flex items-center w-full px-4 py-3 text-sm text-red-300 hover:bg-red-500/20 transition-all duration-300"
                        >
                          <LogOut className="h-4 w-4 mr-3" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="nav-link text-white/90 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:bg-white/10"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-white px-6 py-2 rounded-lg text-sm font-medium shadow-lg hover:shadow-xl"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-all duration-300"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden glass border-t border-white/20">
          <div className="px-4 pt-2 pb-4 space-y-2">
            {user ? (
              <>
                <Link
                  to="/"
                  className="nav-link text-white/90 hover:text-white block px-4 py-3 rounded-lg text-base font-medium transition-all duration-300 hover:bg-white/10"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to="/calendar"
                  className="nav-link text-white/90 hover:text-white block px-4 py-3 rounded-lg text-base font-medium transition-all duration-300 hover:bg-white/10"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Calendar
                </Link>
                <Link
                  to="/profile"
                  className="nav-link text-white/90 hover:text-white block px-4 py-3 rounded-lg text-base font-medium transition-all duration-300 hover:bg-white/10"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile Settings
                </Link>
                <div className="border-t border-white/20 pt-4 mt-4">
                  <div className="flex items-center space-x-3 px-4 py-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white text-sm font-bold">
                        {user.name && user.name.length > 0 ? user.name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{user.name || 'User'}</p>
                      <p className="text-white/60 text-xs">{user.email || 'No email'}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onLogout();
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center w-full text-white/90 hover:text-white px-4 py-3 rounded-lg text-base font-medium transition-all duration-300 hover:bg-red-500/20"
                  >
                    <LogOut className="h-4 w-4 mr-3" />
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="nav-link text-white/90 hover:text-white block px-4 py-3 rounded-lg text-base font-medium transition-all duration-300 hover:bg-white/10"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-white block px-4 py-3 rounded-lg text-base font-medium text-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Backdrop for dropdown */}
      {/* isDropdownOpen is no longer used, so this block is removed */}
    </nav>
  );
};

export default Navbar; 
