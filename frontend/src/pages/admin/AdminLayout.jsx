import { Link } from 'react-router-dom';
import { BookOpen, Mic, Tag, Users, TrendingUp, Plus, ChevronRight } from 'lucide-react';

export default function AdminLayout({ children, title, description }) {
  const menuItems = [
    { path: '/admin', label: '仪表盘', icon: TrendingUp, exact: true },
    { path: '/admin/stories', label: '故事管理', icon: BookOpen },
    { path: '/admin/narrators', label: '讲述者', icon: Mic },
    { path: '/admin/tags', label: '标签管理', icon: Tag },
    { path: '/admin/users', label: '用户管理', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-stone-100">
      <div className="flex">
        <aside className="w-64 bg-white border-r border-stone-200 min-h-screen sticky top-16">
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center space-x-3 px-4 py-2.5 rounded-lg text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-colors"
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-stone-800">{title}</h1>
            {description && <p className="text-stone-500 mt-1">{description}</p>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
