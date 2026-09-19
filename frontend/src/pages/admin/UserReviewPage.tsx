import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Profile } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { Users, Shield, Ban, CheckCircle2, UserCheck } from 'lucide-react';

export const UserReviewPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadUsers = async () => {
    const list = await api.admin.users();
    setUsers(list);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleStatus = async (targetUser: Profile) => {
    if (!currentAdmin) return;
    const nextStatus = targetUser.account_status === 'active' ? 'suspended' : 'active';
    try {
      await api.admin.toggleUserStatus(targetUser.id, nextStatus, currentAdmin.id);
      setFeedback(`User ${targetUser.email} status changed to ${nextStatus.toUpperCase()}.`);
      await loadUsers();
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">User Account Review</h1>
        <p className="text-xs text-slate-400 mt-1">
          Supervise user accounts, KYC verification tiers, and manage operational permissions.
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl">
          {feedback}
        </div>
      )}

      {/* Users Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">KYC Status</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Registered Date</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-850/60 transition">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-cyan-400 text-xs">
                        {u.full_name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-100">{u.full_name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <Badge variant={u.role === 'admin' ? 'purple' : 'neutral'} size="sm">
                      {u.role}
                    </Badge>
                  </td>

                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        u.verification_status === 'approved'
                          ? 'success'
                          : u.verification_status === 'pending'
                          ? 'warning'
                          : 'danger'
                      }
                      size="sm"
                    >
                      {u.verification_status}
                    </Badge>
                  </td>

                  <td className="py-3 px-4">
                    <Badge
                      variant={u.account_status === 'active' ? 'success' : 'danger'}
                      size="sm"
                    >
                      {u.account_status}
                    </Badge>
                  </td>

                  <td className="py-3 px-4 text-slate-400 font-sans text-[11px]">
                    {formatDate(u.created_at)}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {u.id !== currentAdmin?.id && (
                      <Button
                        variant={u.account_status === 'active' ? 'danger' : 'success'}
                        size="sm"
                        onClick={() => handleToggleStatus(u)}
                      >
                        {u.account_status === 'active' ? 'Suspend' : 'Activate'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
