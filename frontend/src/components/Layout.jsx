import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { BookOpen, Search, User, LogOut, Menu, X, Library, Mic, Tag } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../utils/helpers';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { path: '/', label: '首页', icon: BookOpen },
    { path: '/search', label: '搜索', icon: Search },
  ];

  const adminLinks = [
    { path: '/admin/stories', label: '故事管理', icon: Library },
    { path: '/admin/narrators', label: '讲述者', icon: Mic },
    { path: '/admin/tags', label: '标签管理', icon: Tag },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <header className="sticky top-0 z-50 glass border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-stone-800 font-serif">非遗口述</h1>
                  <p className="text-xs text-stone-500">民间故事归档平台</p>
                </div>
              </Link>
            </div>

            <nav className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive(link.path)
                      ? 'bg-amber-100 text-amber-800'
                      : 'text-stone-600 hover:bg-stone-100'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden md:flex items-center space-x-3">
              {user ? (
                <div className="flex items-center space-x-3">
                  {(user.role === 'admin' || user.role === 'expert') && (
                    <div className="flex items-center space-x-1 border-r border-stone-200 pr-3">
                      {adminLinks.slice(0, 2).map((link) => (
                        <Link
                          key={link.path}
                          to={link.path}
                          className={cn(
                            'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                            isActive(link.path)
                              ? 'bg-purple-100 text-purple-700'
                              : 'text-stone-500 hover:bg-stone-100'
                          )}
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm text-stone-700">{user.fullName || user.username}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="退出登录"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-stone-900"
                  >
                    登录
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all"
                  >
                    注册
                  </Link>
                </div>
              )}
            </div>

            <button
              className="md:hidden p-2 text-stone-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white">
            <nav className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium',
                    isActive(link.path)
                      ? 'bg-amber-100 text-amber-800'
                      : 'text-stone-600 hover:bg-stone-50'
                  )}
                >
                  <link.icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              ))}
              {user && (user.role === 'admin' || user.role === 'expert') && (
                <>
                  <div className="pt-2 pb-1 px-4 text-xs font-medium text-stone-400 uppercase">管理</div>
                  {adminLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium',
                        isActive(link.path)
                          ? 'bg-purple-100 text-purple-700'
                          : 'text-stone-600 hover:bg-stone-50'
                      )}
                    >
                      <link.icon className="w-5 h-5" />
                      <span>{link.label}</span>
                    </Link>
                  ))}
                </>
              )}
              {user ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-5 h-5" />
                  <span>退出登录</span>
                </button>
              ) : (
                <div className="pt-2 space-y-1">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full px-4 py-2.5 text-center text-sm font-medium text-stone-600 hover:bg-stone-50 rounded-lg"
                  >
                    登录
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full px-4 py-2.5 text-center text-sm font-medium text-white bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg"
                  >
                    注册
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-stone-800 text-stone-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-bold font-serif">非遗口述</span>
              </div>
              <p className="text-sm">
                保护和传承中国民间故事，让口述历史永久流传
              </p>
            </div>
            <div>
              <h3 className="text-white font-medium mb-3">快速链接</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="hover:text-amber-400 transition-colors">首页</Link></li>
                <li><Link to="/search" className="hover:text-amber-400 transition-colors">故事搜索</Link></li>
                <li><Link to="/search" className="hover:text-amber-400 transition-colors">讲述者</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-medium mb-3">关于我们</h3>
              <p className="text-sm">
                致力于民间故事的数字化保护与传播
              </p>
            </div>
          </div>
          <div className="border-t border-stone-700 mt-8 pt-6 text-center text-sm">
            <p>&copy; 2024 非遗口述历史归档平台. 保留所有权利.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
