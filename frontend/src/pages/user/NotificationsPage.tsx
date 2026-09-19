import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Notification } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { formatRelativeTime } from '../../lib/utils';
import {
  Bell,
  CheckCheck,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  ShieldCheck,
  Radio,
  Check
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const loadNotifs = async () => {
    if (!user) return;
    const list = await api.notifications.list(user.id);
    setNotifications(list);
  };

  useEffect(() => {
    loadNotifs();
  }, [user]);

  const handleMarkRead = async (id: string) => {
    await api.notifications.markRead(id);
    await loadNotifs();
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await api.notifications.markAllRead(user.id);
    await loadNotifs();
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'trade_status': return <TrendingUp className="w-4 h-4 text-cyan-400" />;
      case 'deposit_status': return <ArrowDownToLine className="w-4 h-4 text-emerald-400" />;
      case 'withdrawal_status': return <ArrowUpFromLine className="w-4 h-4 text-amber-400" />;
      case 'verification_status': return <ShieldCheck className="w-4 h-4 text-purple-400" />;
      case 'market_warning': return <Radio className="w-4 h-4 text-rose-400" />;
      default: return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Activity Notifications</h1>
            {unreadCount > 0 && (
              <Badge variant="purple" size="sm">{unreadCount} New</Badge>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            System alerts, trade confirmations, and compliance status updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleMarkAllRead}
            leftIcon={<CheckCheck className="w-3.5 h-3.5 text-cyan-400" />}
          >
            Mark all read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-2.5">
        {notifications.length === 0 ? (
          <Card className="p-8 text-center text-xs text-slate-400">
            No notifications in your inbox.
          </Card>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              className={`p-3.5 rounded-xl border transition flex items-start justify-between gap-3 ${
                notif.is_read
                  ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                  : 'bg-slate-900 border-cyan-500/30 text-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 shrink-0 mt-0.5">
                  {getIcon(notif.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-100 text-xs sm:text-sm">
                      {notif.title}
                    </span>
                    {!notif.is_read && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{notif.message}</p>
                  <span className="text-[10px] text-slate-400 block mt-1">
                    {formatRelativeTime(notif.created_at)}
                  </span>
                </div>
              </div>

              {!notif.is_read && (
                <button
                  onClick={() => handleMarkRead(notif.id)}
                  title="Mark as read"
                  className="text-slate-400 hover:text-cyan-400 p-1 rounded hover:bg-slate-800 shrink-0 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
