import React, { useState, useEffect } from 'react';
import api from '../config/api';
import { 
  Award, Trophy, Star, Sparkles, Users, Crown, Gift, Loader2,
  TrendingUp, CircleDollarSign, ArrowUpRight, ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

interface LoyaltyStats {
  totalMembers: number;
  bronzeMembers: number;
  silverMembers: number;
  goldMembers: number;
  platinumMembers: number;
  totalPointsIssued: number;
  totalPointsRedeemed: number;
}

interface LeaderboardMember {
  _id: string;
  userId: {
    _id: string;
    name: string;
    avatar?: {
      url: string;
    };
  };
  totalSpent: number;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  orderCount: number;
  points: number;
}

export const LoyaltyView: React.FC = () => {
  const [stats, setStats] = useState<LoyaltyStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardMember[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLoyaltyData = async () => {
    try {
      setLoading(true);
      const [statsRes, leaderboardRes] = await Promise.all([
        api.get('/loyalty/stats'),
        api.get('/loyalty/leaderboard?limit=10')
      ]);
      setStats(statsRes.data.data);
      setLeaderboard(leaderboardRes.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to fetch loyalty details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoyaltyData();
  }, []);

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Loading loyalty engine status...</p>
      </div>
    );
  }

  const tierColors = {
    BRONZE: 'bg-amber-700/25 border-amber-700/50 text-amber-500',
    SILVER: 'bg-slate-400/25 border-slate-400/50 text-slate-300',
    GOLD: 'bg-yellow-500/25 border-yellow-500/50 text-yellow-400 shadow-[0_0_12px_rgba(234,179,8,0.15)]',
    PLATINUM: 'bg-indigo-500/25 border-indigo-500/50 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.25)]'
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'PLATINUM': return <Crown className="w-4 h-4 text-indigo-300 animate-pulse" />;
      case 'GOLD': return <Trophy className="w-4 h-4 text-yellow-400" />;
      case 'SILVER': return <Award className="w-4 h-4 text-slate-300" />;
      default: return <Star className="w-4 h-4 text-amber-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Award className="w-8 h-8 text-indigo-400" />
            Loyalty & Points Program
          </h1>
          <p className="text-gray-400">Track user spending rewards, point redemptions, and premium membership tiers.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Members</p>
            <p className="text-3xl font-bold text-white mt-1">{stats?.totalMembers || 0}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Points Issued</p>
            <p className="text-3xl font-bold text-green-400 mt-1 font-mono">{stats?.totalPointsIssued || 0}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Points Redeemed</p>
            <p className="text-3xl font-bold text-purple-400 mt-1 font-mono">{stats?.totalPointsRedeemed || 0}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
            <Gift className="w-5 h-5" />
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Points</p>
            <p className="text-3xl font-bold text-yellow-400 mt-1 font-mono">
              {(stats?.totalPointsIssued || 0) - (stats?.totalPointsRedeemed || 0)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-yellow-500/10 flex items-center justify-center text-yellow-400">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tier Distribution & Conversion Rate Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tier Distribution */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            Membership Tier Distribution
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-amber-700/5 border border-amber-700/10 text-center">
              <span className="text-xs text-amber-500 font-semibold uppercase tracking-wider">Bronze</span>
              <p className="text-2xl font-bold text-white mt-1 font-mono">{stats?.bronzeMembers || 0}</p>
              <span className="text-[10px] text-gray-500 block mt-0.5">1.0x points</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-400/5 border border-slate-400/10 text-center">
              <span className="text-xs text-slate-300 font-semibold uppercase tracking-wider">Silver</span>
              <p className="text-2xl font-bold text-white mt-1 font-mono">{stats?.silverMembers || 0}</p>
              <span className="text-[10px] text-gray-500 block mt-0.5">1.5x points</span>
            </div>
            <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/10 text-center">
              <span className="text-xs text-yellow-400 font-semibold uppercase tracking-wider">Gold</span>
              <p className="text-2xl font-bold text-white mt-1 font-mono">{stats?.goldMembers || 0}</p>
              <span className="text-[10px] text-gray-500 block mt-0.5">2.0x points</span>
            </div>
            <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-center">
              <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Platinum</span>
              <p className="text-2xl font-bold text-white mt-1 font-mono">{stats?.platinumMembers || 0}</p>
              <span className="text-[10px] text-gray-500 block mt-0.5">2.0x + VIP perks</span>
            </div>
          </div>
        </div>

        {/* Loyalty Rules Card */}
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <CircleDollarSign className="w-5 h-5 text-indigo-400" />
            Conversion Rules
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-gray-400">Earning Rate</span>
              <span className="text-white font-medium">Rs 100 spent = 1 pt</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-gray-400">Redemption Rate</span>
              <span className="text-white font-medium">100 points = Rs 500 discount</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-400">Min Redemption Limit</span>
              <span className="text-white font-medium">100 points</span>
            </div>
          </div>
        </div>
      </div>

      {/* Spenders Leaderboard */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Top Spenders Leaderboard
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-left bg-white/2">
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Rank</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Member Name</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Membership Tier</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Orders</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Points Balance</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Lifetime Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No active loyalty users recorded yet.
                  </td>
                </tr>
              ) : (
                leaderboard.map((member, index) => (
                  <tr key={member._id} className="hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {index === 0 && <Crown className="w-5 h-5 text-yellow-500" />}
                        {index === 1 && <Trophy className="w-4 h-4 text-slate-300" />}
                        {index === 2 && <Trophy className="w-4 h-4 text-amber-600" />}
                        {index > 2 && <span className="text-gray-400 font-bold font-mono ml-1">{index + 1}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {member.userId?.avatar?.url ? (
                          <img 
                            src={member.userId.avatar.url} 
                            alt="avatar" 
                            className="w-8 h-8 rounded-full object-cover border border-white/10"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-indigo-600/25 flex items-center justify-center text-indigo-400 font-bold">
                            {member.userId?.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                        )}
                        <span className="font-semibold text-white">{member.userId?.name || 'Unknown User'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg border ${tierColors[member.tier]}`}>
                        {getTierIcon(member.tier)}
                        {member.tier}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono">
                      {member.orderCount}
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-semibold font-mono text-yellow-400">
                      {member.points} pts
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-white font-mono">
                      Rs {member.totalSpent.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
