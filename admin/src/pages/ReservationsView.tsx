import React, { useState, useEffect } from 'react';
import { RefreshCw, Search, ShieldCheck, Hourglass, XCircle, CheckCircle, Clock, Database, User } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Alert } from '../components/Alert';
import stockService from '../services/stockService';

export const ReservationsView = () => {
    const [reservations, setReservations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'RESERVED' | 'CONFIRMED' | 'RELEASED'>('ALL');
    const [now, setNow] = useState(new Date());

    const loadReservations = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await stockService.getStockReservations();
            setReservations(data);
        } catch (err: any) {
            console.error(err);
            setError(err?.response?.data?.message || 'Failed to load stock reservations.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadReservations();
        // Update countdown every second
        const timer = setInterval(() => {
            setNow(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const getStatusColor = (status: string, expiresAt: Date) => {
        const isExpired = new Date(expiresAt).getTime() < now.getTime();
        if (status === 'RESERVED') {
            return isExpired 
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' 
                : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
        }
        if (status === 'CONFIRMED') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    };

    const getTTL = (expiresAt: Date, status: string) => {
        if (status !== 'RESERVED') return 'N/A';
        const diff = new Date(expiresAt).getTime() - now.getTime();
        if (diff <= 0) return 'Expired';
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        return `${minutes}m ${seconds}s`;
    };

    // Filter calculations
    const filteredReservations = reservations.filter(res => {
        const orderCode = res.orderId?.orderCode || '';
        const matchesSearch = orderCode.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || res.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const activeCount = reservations.filter(r => r.status === 'RESERVED' && new Date(r.expiresAt).getTime() > now.getTime()).length;
    const confirmedCount = reservations.filter(r => r.status === 'CONFIRMED').length;
    const releasedCount = reservations.filter(r => r.status === 'RELEASED').length;
    const expiredCount = reservations.filter(r => r.status === 'RESERVED' && new Date(r.expiresAt).getTime() <= now.getTime()).length;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Stock Reservations Monitor</h1>
                    <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                        <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                        Real-time tracking of temporary ingredient locks and transactional status transitions.
                    </p>
                </div>
                <button
                    onClick={loadReservations}
                    className="flex items-center px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-xl text-xs font-semibold transition-all duration-200"
                >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Holds</p>
                        <p className="text-3xl font-bold text-indigo-400 mt-1">{activeCount}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                        <Hourglass className="w-6 h-6" />
                    </div>
                </GlassCard>

                <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Confirmed (Sold)</p>
                        <p className="text-3xl font-bold text-emerald-400 mt-1">{confirmedCount}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                </GlassCard>

                <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Released / Rolled Back</p>
                        <p className="text-3xl font-bold text-rose-400 mt-1">{releasedCount}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
                        <XCircle className="w-6 h-6" />
                    </div>
                </GlassCard>

                <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Expired Holds</p>
                        <p className="text-3xl font-bold text-amber-500 mt-1">{expiredCount}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
                        <Clock className="w-6 h-6" />
                    </div>
                </GlassCard>
            </div>

            {error && <Alert type="error" message={error} />}

            {/* Filters */}
            <GlassCard className="p-4 border-white/5 bg-white/[0.02] flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by Order Code..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                </div>
                <div className="flex gap-2">
                    {(['ALL', 'RESERVED', 'CONFIRMED', 'RELEASED'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                statusFilter === status
                                    ? 'bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-500/20'
                                    : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10 hover:text-gray-200'
                            }`}
                        >
                            {status === 'ALL' ? 'All Reservations' : status}
                        </button>
                    ))}
                </div>
            </GlassCard>

            {/* List */}
            {isLoading ? (
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                        <GlassCard key={i} className="h-32 animate-pulse bg-white/5 border-none">
                            <div />
                        </GlassCard>
                    ))}
                </div>
            ) : filteredReservations.length > 0 ? (
                <div className="space-y-4">
                    {filteredReservations.map((res) => {
                        const isExpired = res.status === 'RESERVED' && new Date(res.expiresAt).getTime() < now.getTime();
                        const timeText = getTTL(res.expiresAt, res.status);
                        
                        return (
                            <GlassCard key={res._id} className="p-6 border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-all">
                                <div className="flex flex-col lg:flex-row gap-6 justify-between">
                                    {/* Left side: Reservation Info */}
                                    <div className="space-y-3 flex-1">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="text-lg font-bold text-white tracking-wide">
                                                Order #{res.orderId?.orderCode || 'Unknown'}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded border text-xxs font-bold tracking-wider ${getStatusColor(res.status, res.expiresAt)}`}>
                                                {res.status} {isExpired && '(EXPIRED)'}
                                            </span>
                                            {res.status === 'RESERVED' && (
                                                <span className={`flex items-center text-xs font-semibold ${isExpired ? 'text-rose-400' : 'text-indigo-400'}`}>
                                                    <Clock className="w-3.5 h-3.5 mr-1" />
                                                    {isExpired ? 'TTL Timeout' : `Expires in: ${timeText}`}
                                                </span>
                                            )}
                                        </div>

                                        {/* Ingredient List */}
                                        <div className="space-y-2">
                                            <p className="text-xxs font-bold text-gray-500 uppercase tracking-widest">Ingredients Locked</p>
                                            <div className="flex flex-wrap gap-2">
                                                {res.items.map((item: any, idx: number) => (
                                                    <div key={idx} className="bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-xs text-gray-300">
                                                        <Database className="w-3.5 h-3.5 text-indigo-400" />
                                                        <span className="font-semibold text-white">{item.inventoryItemId?.name || 'Deleted Ingredient'}</span>
                                                        <span className="text-gray-500">|</span>
                                                        <span className="font-mono text-indigo-300">-{item.quantity} {item.inventoryItemId?.unit}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right side: Visual Stock Timeline */}
                                    <div className="lg:w-80 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-white/5 pt-4 lg:pt-0 lg:pl-6">
                                        <p className="text-xxs font-bold text-gray-500 uppercase tracking-widest mb-3">Reservation Timeline</p>
                                        <div className="flex items-center w-full">
                                            {/* Step 1: Created */}
                                            <div className="flex items-center flex-1">
                                                <div className="flex flex-col items-center">
                                                    <div className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-bold border border-indigo-500/40">
                                                        1
                                                    </div>
                                                    <span className="text-xxs text-gray-400 mt-1 font-medium">Created</span>
                                                </div>
                                                <div className="h-0.5 bg-indigo-500/40 flex-1 mx-2" />
                                            </div>

                                            {/* Step 2: Reserved */}
                                            <div className="flex items-center flex-1">
                                                <div className="flex flex-col items-center">
                                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                                                        res.status === 'RESERVED' && !isExpired
                                                            ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-500/30'
                                                            : res.status === 'CONFIRMED' || res.status === 'RELEASED' || isExpired
                                                            ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40'
                                                            : 'bg-white/5 text-gray-600 border-white/5'
                                                    }`}>
                                                        2
                                                    </div>
                                                    <span className="text-xxs text-gray-400 mt-1 font-medium">Reserved</span>
                                                </div>
                                                <div className={`h-0.5 flex-1 mx-2 ${
                                                    res.status === 'CONFIRMED'
                                                        ? 'bg-emerald-500/40'
                                                        : res.status === 'RELEASED' || isExpired
                                                        ? 'bg-rose-500/40'
                                                        : 'bg-white/5'
                                                }`} />
                                            </div>

                                            {/* Step 3: Confirmed / Released */}
                                            <div className="flex flex-col items-center">
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                                                    res.status === 'CONFIRMED'
                                                        ? 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/30'
                                                        : res.status === 'RELEASED' || isExpired
                                                        ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/30'
                                                        : 'bg-white/5 text-gray-600 border-white/5'
                                                }`}>
                                                    3
                                                </div>
                                                <span className="text-xxs text-gray-400 mt-1 font-medium">
                                                    {res.status === 'CONFIRMED' ? 'Confirmed' : res.status === 'RELEASED' ? 'Released' : isExpired ? 'Expired' : 'Finalized'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                        );
                    })}
                </div>
            ) : (
                <GlassCard className="p-12 text-center border-white/5 bg-white/[0.01]">
                    <p className="text-gray-400">No stock reservations match the selected filters.</p>
                </GlassCard>
            )}
        </div>
    );
};
export default ReservationsView;
