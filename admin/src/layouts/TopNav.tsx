import React, { useContext, useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, LogOut, Settings, User, Building, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../store/AppContext';
import { useAuth } from '../hooks/useAuth';
import { useBranch } from '../context/BranchContext';

export const TopNav = () => {
  const { setSidebarOpen } = useContext(AppContext);
  const navigate = useNavigate();
  const { user, logout, isLoading } = useAuth();
  const { selectedBranchId, selectedBranchName, availableBranches, setSelectedBranch } = useBranch();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const branchMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('currentUser');
      navigate('/login');
    }
    setShowProfileMenu(false);
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (branchMenuRef.current && !branchMenuRef.current.contains(event.target as Node)) {
        setShowBranchMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = user?.name || 'Admin User';
  const displayRole = user?.role ;
  const displayAvatar = typeof user?.avatar === 'string' ? user.avatar : user?.avatar?.url || `https://avatar.vercel.sh/${user?.email || 'admin'}`;

  return (
    <header className="h-20 sticky top-0 z-30 bg-[#0B0F19]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center">
        <button onClick={() => setSidebarOpen(true)} className="p-2 mr-4 rounded-lg bg-white/5 text-gray-400 hover:text-white lg:hidden">
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden md:flex items-center bg-[#1A1F2C] border border-white/10 rounded-full px-4 py-2 w-80 focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all">
          <Search className="w-4 h-4 text-gray-500 mr-3" />
          <input
            type="text"
            placeholder="Search orders, items..."
            className="bg-transparent border-none outline-none text-sm text-gray-200 w-full placeholder-gray-500"
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Branch Switcher (Only visible to admin/manager or multi-branch users) */}
        {user && (user.role === 'admin' ) && (
          <div className="relative" ref={branchMenuRef}>
            <button
              onClick={() => setShowBranchMenu(!showBranchMenu)}
              className="flex items-center space-x-2 px-4 py-2 bg-[#1A1F2C] hover:bg-[#222736] border border-white/10 rounded-lg text-sm text-gray-200 transition-colors"
            >
              <Building className="w-4 h-4 text-indigo-400" />
              <span>{selectedBranchName}</span>
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </button>

            {showBranchMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-[#1A1F2C] border border-white/10 rounded-lg shadow-xl overflow-hidden z-50 animate-fadeIn">
                <div className="py-1">
                  {/* {user.role === 'admin' && (
                    <button
                      onClick={() => {
                        setSelectedBranch('all');
                        setShowBranchMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        selectedBranchId === 'all'
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      All Branches
                    </button>
                  )} */}
                  {availableBranches.map((branch) => (
                    <button
                      key={branch._id}
                      onClick={() => {
                        setSelectedBranch(branch._id);
                        setShowBranchMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        selectedBranchId === branch._id
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {branch.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {/* Restaurant Status */}
        <div className="hidden sm:flex items-center px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2" />
          <span className="text-xs font-medium text-green-400">Restaurant Open</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-full bg-[#1A1F2C] border border-white/5 text-gray-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
        </button>

        {/* Profile Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center pl-4 border-l border-white/10 hover:opacity-80 transition"
          >
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={displayName}
                className="w-9 h-9 rounded-full border-2 border-indigo-500/50 object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full border-2 border-indigo-500/50 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="ml-3 hidden md:block text-left">
              <p className="text-sm font-semibold text-gray-200">{displayName}</p>
              <p className="text-xs text-gray-500">{displayRole}</p>
            </div>
          </button>

          {/* Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-[#1A1F2C] border border-white/10 rounded-lg shadow-xl overflow-hidden z-50 animate-fadeIn">
              <div className="px-4 py-3 border-b border-white/10">
                <p className="text-sm font-semibold text-white">{displayName}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>

              <a
                href="/account"
                className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-white/5 transition"
                onClick={() => setShowProfileMenu(false)}
              >
                <User className="w-4 h-4 mr-3" />
                Account Settings
              </a>

              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition border-t border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogOut className="w-4 h-4 mr-3" />
                {isLoading ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </header>
  );
};
