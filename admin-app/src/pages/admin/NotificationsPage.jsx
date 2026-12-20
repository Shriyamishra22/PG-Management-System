import { useEffect, useState } from 'react';
import { Bell, UserPlus, Crown, CheckCircle2, ChevronRight, CheckCheck } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function NotificationsPage() {
  const { setUnreadCount } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchNotifications() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function markRead(id) {
    await api.patch(`/admin/notifications/${id}/read`);
    fetchNotifications();
  }

  async function markAllRead() {
    await api.patch('/admin/notifications/read-all');
    fetchNotifications();
  }

  function getIconConfig(type) {
    switch (type) {
      case 'NEW_FORM_SUBMISSION':
        return { icon: UserPlus, bg: 'bg-[#eff6ff]', color: 'text-[#2563eb]' };
      case 'SUBSCRIPTION_ALERT':
        return { icon: Crown, bg: 'bg-[#fefce8]', color: 'text-[#ca8a04]' };
      case 'RENT_DUE_TODAY':
      case 'RENT_OVERDUE':
        return { icon: Bell, bg: 'bg-[#fef2f2]', color: 'text-[#dc2626]' };
      default:
        return { icon: CheckCircle2, bg: 'bg-[#f0fdf4]', color: 'text-[#16a34a]' };
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[20px] font-bold text-[#1c1917]">Notifications</h1>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex h-8 items-center gap-1 rounded-lg border hairline bg-white px-2.5 text-[12px] font-medium text-[#52525b]"
        >
          <CheckCheck size={14} />
          <span>Mark all read</span>
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-[13px] text-[#71717a]">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center text-[13px] text-[#71717a]">
          No notifications received yet
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => {
            const cfg = getIconConfig(n.type);
            const Icon = cfg.icon;
            return (
              <div
                key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`app-card flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 ${
                  !n.isRead ? 'border-[#99f6e4] bg-[#f0fdfa]' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${cfg.bg} ${cfg.color}`}
                  >
                    <Icon size={18} strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold text-[#1c1917]">
                      {n.title}
                    </div>
                    <div className="line-clamp-2 text-[12px] text-[#71717a]">{n.message}</div>
                  </div>
                </div>
                <ChevronRight size={16} className="shrink-0 text-[#a1a1aa]" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
