import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, ShoppingBag, Package, Users, Settings, BarChart3, LogOut,
  Bell, Search, Tag, Undo2, Menu, X, FileText, Plug, ShieldAlert, HelpCircle, User, Check, Upload, Folder
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Backend } from '../services/MockBackend';
import { Notification } from '../types';

const MENU_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/orders', label: 'Sales', icon: ShoppingBag },
  { path: '/catalog', label: 'Catalog', icon: Tag },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/files', label: 'Files', icon: Folder },
  { path: '/marketing', label: 'Marketing', icon: BarChart3 },
  { path: '/content', label: 'Content', icon: FileText },
  { path: '/inventory', label: 'Stores', icon: Package },
  { path: '/rma', label: 'Returns', icon: Undo2 },
  { path: '/settings', label: 'Admin Settings', icon: Settings },
  { path: '/bulk-import', label: 'Import Data', icon: Upload },
  { path: '/audit-logs', label: 'Reports', icon: ShieldAlert },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on route change or click outside
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowNotifications(false);
    setShowProfile(false);
  }, [location.pathname]);

  // Fetch notifications
  useEffect(() => {
    const interval = setInterval(() => {
        setNotifications(Backend.getNotifications());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    Backend.addLog('Logout', 'User logged out');
    localStorage.removeItem('nexus_auth_token');
    navigate('/login');
  };

  const markAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    Backend.markNotificationRead(id);
    setNotifications([...Backend.getNotifications()]);
  };

  const markAllRead = () => {
    Backend.markAllNotificationsRead();
    setNotifications([...Backend.getNotifications()]);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex h-screen bg-[#f4f4f4] overflow-hidden relative font-sans">
      
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside 
        className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-[#434343] text-white flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
          md:translate-x-0 md:static md:shadow-none
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="h-14 flex items-center px-4 bg-[#383838] border-b border-[#555]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#eb5202] rounded-sm flex items-center justify-center font-bold text-white text-lg">L</div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-none">Lora Halle</h1>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden ml-auto text-gray-400">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 scrollbar-thin scrollbar-thumb-gray-600">
          <ul className="space-y-0">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (location.pathname !== '/' && item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-200 border-l-4 ${
                      isActive ? 'bg-[#323232] border-[#eb5202] text-white' : 'border-transparent text-gray-300 hover:bg-[#383838] hover:text-white'
                    }`}
                  >
                    <Icon size={18} className={`shrink-0 ${isActive ? 'text-[#eb5202]' : 'text-gray-400'}`} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 bg-[#383838] border-t border-[#555]">
          <div className="flex items-center gap-3 text-gray-300 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-xs">AD</div>
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">Admin User</p>
                <p className="text-xs text-gray-500 truncate">Lora Halle Store</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-2 py-2 text-gray-400 hover:text-white transition-colors text-sm font-medium hover:bg-[#434343] rounded">
            <LogOut size={18} className="shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden w-full relative">
        <header className="h-14 bg-white border-b border-gray-300 flex items-center justify-between px-4 sm:px-6 z-20 shrink-0 shadow-sm">
          <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded transition-colors">
              <Menu size={24} />
            </button>
            <div className="flex items-center bg-gray-100 rounded px-3 py-1.5 w-full max-w-[200px] sm:max-w-md lg:w-96 border border-gray-300 focus-within:border-[#eb5202] transition-all">
              <Search size={16} className="text-gray-500 mr-2 shrink-0" />
              <input type="text" placeholder="Global Search..." className="bg-transparent border-none focus:outline-none text-sm w-full text-gray-700 min-w-0" />
            </div>
          </div>
          
          <div className="flex items-center gap-4 ml-2 relative">
             <button className="text-gray-600 hover:text-[#eb5202]" title="Help"><HelpCircle size={20} /></button>
            
            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
                <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className={`relative text-gray-600 hover:text-[#eb5202] transition-colors p-1 ${showNotifications ? 'text-[#eb5202]' : ''}`}
                >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#eb5202] rounded-full text-[10px] text-white flex items-center justify-center border border-white">{unreadCount}</span>
                )}
                </button>

                {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-sm shadow-xl border border-gray-200 z-50 animate-in fade-in slide-in-from-top-2">
                        <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-semibold text-sm text-gray-700">Notifications</h3>
                            <button onClick={markAllRead} className="text-xs text-[#eb5202] hover:underline">Mark all read</button>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className={`p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors flex gap-3 ${n.isRead ? 'opacity-60' : 'bg-white'}`}>
                                        <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${n.type === 'error' ? 'bg-red-500' : n.type === 'warning' ? 'bg-yellow-500' : n.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`} />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-800">{n.title}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                                            <p className="text-[10px] text-gray-400 mt-1">{new Date(n.createdAt).toLocaleTimeString()}</p>
                                        </div>
                                        {!n.isRead && (
                                            <button onClick={(e) => markAsRead(n.id, e)} className="text-gray-400 hover:text-[#eb5202] self-start" title="Mark Read"><Check size={14}/></button>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Profile Dropdown */}
            <div className="flex items-center gap-2 pl-4 border-l border-gray-300 relative" ref={profileRef}>
               <button 
                 onClick={() => setShowProfile(!showProfile)}
                 className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 border border-gray-300 hover:ring-2 hover:ring-[#eb5202]/20 transition-all"
                >
                  <User size={18} />
               </button>
               {showProfile && (
                   <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-sm shadow-xl border border-gray-200 z-50">
                       <div className="p-3 border-b border-gray-100">
                           <p className="text-sm font-medium text-gray-800">Admin User</p>
                           <p className="text-xs text-gray-500">admin@lorahalle.com</p>
                       </div>
                       <div className="py-1">
                           <Link to="/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#eb5202]">Account Settings</Link>
                           <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Sign Out</button>
                       </div>
                   </div>
               )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#f4f4f4] scroll-smooth">
          <div className="max-w-[1600px] mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};