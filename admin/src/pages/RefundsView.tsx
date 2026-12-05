import React, { useState, useEffect } from 'react';
import api from '../config/api';
import { isAxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Undo2, CheckCircle2, XCircle, AlertCircle, Clock, Banknote, 
  User, Receipt, ShieldAlert, Loader2, RefreshCw, FileText
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Refund {
  _id: string;
  orderId: {
    _id: string;
    orderCode: string;
    totalAmount: number;
    customerName?: string;
  };
  amount: number;
  currency: string;
  reason: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected' | 'processed' | 'failed';
  paymentMethod: 'COD' | 'STRIPE' | 'BANK';
  bankDetails?: {
    accountNumber?: string;
    accountHolder?: string;
    bankName?: string;
  };
  requestedAt: string;
  approvedBy?: string;
  hasManualEvidence?: boolean;
  failureReason?: string;
}

function errorMessage(error: unknown, fallback: string) {
  return isAxiosError<{message?: string}>(error) ? error.response?.data?.message || fallback : fallback;
}

function ManualSettlement({refund, onRecorded}: {refund: Refund; onRecorded: (updated: Refund) => void}) {
  const {user} = useAuth();
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState('');
  const [receipt, setReceipt] = useState<File | null>(null);
  const [recordedReference, setRecordedReference] = useState('');
  if (user?.role !== 'admin' || refund.paymentMethod === 'STRIPE') return null;

  const cash = refund.paymentMethod === 'COD';
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (cash && (!receipt || receipt.size > 1024 * 1024)) {
      toast.error('Choose a JPEG or PNG receipt up to 1 MB.');
      return;
    }
    setBusy(true);
    try {
      let proof: {kind:'cash_receipt'; receipt:string} | {kind:'bank_reference'; reference:string};
      if (cash && receipt) {
        const encoded = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('Unreadable receipt'));
          reader.onload = () => resolve(String(reader.result).split(',')[1]);
          reader.readAsDataURL(receipt);
        });
        proof = {kind:'cash_receipt', receipt:encoded};
      } else {
        proof = {kind:'bank_reference', reference:reference.trim()};
      }
      const {data} = await api.patch<{data: Refund}>('/refunds/' + refund._id + '/settle', proof);
      onRecorded(data.data);
      toast.success('Payout evidence recorded.');
    } catch (error) {
      toast.error(errorMessage(error,'Unable to record payout evidence.'));
    } finally {
      setBusy(false);
    }
  };

  const viewEvidence = async () => {
    setBusy(true);
    try {
      const {data:{data}} = await api.get<{data:{bankReference?:string; receipt?:string; receiptType?:string}}>('/refunds/' + refund._id + '/evidence');
      if (data.bankReference) setRecordedReference(data.bankReference);
      else if (data.receipt) {
        const image = Uint8Array.from(atob(data.receipt), c => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([image], {type:'application/octet-stream'}));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'cash-receipt-' + refund._id + (data.receiptType === 'image/png' ? '.png' : '.jpg');
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      toast.error(errorMessage(error,'Unable to retrieve payout evidence.'));
    } finally { setBusy(false); }
  };
  if (refund.status === 'processed' && refund.hasManualEvidence) return (
    <div>
      <button type="button" disabled={busy} onClick={viewEvidence} className="text-indigo-300 underline">
        {cash ? 'Download cash receipt' : 'View bank reference'}
      </button>
      {recordedReference && <p className="text-white" aria-live="polite">{recordedReference}</p>}
    </div>
  );
  if (refund.status !== 'approved') return null;
  if (refund.approvedBy === user._id) return <p className="text-sm text-amber-300">A different authorized tenant administrator must attest this payout.</p>;
  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm text-gray-300">
        {cash ? 'Cash receipt (JPEG or PNG, up to 1 MB)' : 'Bank transaction reference'}
        {cash
          ? <input type="file" required accept="image/jpeg,image/png" onChange={e=>setReceipt(e.target.files?.[0] ?? null)} className="block mt-1" />
          : <input required maxLength={120} value={reference} onChange={e=>setReference(e.target.value)} className="block mt-1 w-full bg-white/5 p-2" />}
      </label>
      <button disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-white">Confirm completed payout</button>
    </form>
  );
}

export const RefundsView: React.FC = () => {
  const {user} = useAuth();
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedRefund, setSelectedRefund] = useState<Refund | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const url = filter === 'pending' ? '/refunds/pending' : `/refunds?status=${filter !== 'all' ? filter : ''}`;
      const res = await api.get(url);
      setRefunds(res.data.data || []);
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to load refunds.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, [filter]);

  const handleApprove = async (id: string) => {
    const message = selectedRefund?.paymentMethod === 'STRIPE' ? 'Approve this Stripe refund?' :
      'Approve this manual refund? The tenant administrator must separately confirm the completed payout.';
    if (!window.confirm(message)) return;
    try {
      await api.patch(`/refunds/${id}/approve`);
      toast.success('Refund request approved successfully');
      fetchRefunds();
      if (selectedRefund?._id === id) setSelectedRefund(null);
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to approve refund.'));
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRefund || !rejectReason.trim()) return;
    try {
      await api.patch(`/refunds/${selectedRefund._id}/reject`, { reason: rejectReason });
      toast.success('Refund request rejected successfully');
      setShowRejectModal(false);
      setRejectReason('');
      setSelectedRefund(null);
      fetchRefunds();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to reject refund.'));
    }
  };

  const openRejectModal = (refund: Refund) => {
    setSelectedRefund(refund);
    setShowRejectModal(true);
  };

  const getStatusBadge = (status: Refund['status']) => {
    const badges = {
      pending: 'bg-yellow-500/10 border-yellow-500/25 text-yellow-400',
      approved: 'bg-green-500/10 border-green-500/25 text-green-400',
      rejected: 'bg-red-500/10 border-red-500/25 text-red-400',
      processed: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
      failed: 'bg-rose-500/10 border-rose-500/25 text-rose-400'
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badges[status]}`}>
        {status === 'pending' && <Clock className="w-3 h-3" />}
        {(status === 'approved' || status === 'processed') && <CheckCircle2 className="w-3 h-3" />}
        {(status === 'rejected' || status === 'failed') && <XCircle className="w-3 h-3" />}
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Undo2 className="w-8 h-8 text-indigo-400" />
            Refund Management
          </h1>
          <p className="text-gray-400">Review and authorize financial transactions, customer refunds, and payment cancellations.</p>
        </div>
        <button
          onClick={fetchRefunds}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-medium rounded-xl border border-white/10 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-5 py-3 text-sm font-medium border-b-2 capitalize transition-all ${
              filter === tab 
                ? 'border-indigo-500 text-white' 
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left List */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 bg-white/2 border border-white/10 rounded-2xl">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
              <p className="text-gray-400 text-sm">Querying logs...</p>
            </div>
          ) : refunds.length === 0 ? (
            <div className="p-12 text-center bg-white/2 border border-white/10 rounded-2xl text-gray-500 text-sm">
              No refund requests found matching filter.
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/2 overflow-hidden divide-y divide-white/5">
              {refunds.map((refund) => (
                <div 
                  key={refund._id}
                  onClick={() => setSelectedRefund(refund)}
                  className={`p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer hover:bg-white/5 transition-all ${
                    selectedRefund?._id === refund._id ? 'bg-white/5 border-l-4 border-l-indigo-500' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white font-mono">
                        #{refund.orderId?.orderCode || 'UNKNOWN'}
                      </span>
                      {getStatusBadge(refund.status)}
                    </div>
                    <p className="text-sm text-gray-400">
                      Reason: <span className="text-slate-200 font-medium capitalize">{refund.reason.replace('_', ' ')}</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      Requested on: {new Date(refund.requestedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-white font-mono">{refund.currency || 'Currency unrecorded'} {refund.amount.toLocaleString()}</p>
                      <span className="text-[10px] text-gray-500 font-semibold tracking-wider uppercase bg-white/5 px-2 py-0.5 rounded">
                        {refund.paymentMethod}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Details Panel */}
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 h-fit space-y-6">
          {selectedRefund ? (
            <div className="space-y-6">
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Refund Ticket Details</h3>
                  <span className="text-xs text-gray-500 font-mono">ID: {selectedRefund._id}</span>
                </div>
                {getStatusBadge(selectedRefund.status)}
              </div>

              {/* Amount & Method */}
              <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between border border-white/5">
                <div>
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Refund Amount</span>
                  <p className="text-2xl font-black text-white font-mono mt-0.5">{selectedRefund.currency || 'Currency unrecorded'} {selectedRefund.amount.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Gateway</span>
                  <span className="inline-block mt-1 text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20">
                    {selectedRefund.paymentMethod}
                  </span>
                </div>
              </div>

              {/* Detail Items */}
              <div className="space-y-3.5 text-sm">
                <div className="flex gap-2.5 items-start">
                  <User className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <span className="text-xs text-gray-400 block font-medium">Customer Name</span>
                    <span className="text-white font-medium">{selectedRefund.orderId?.customerName || 'Walk-in Customer'}</span>
                  </div>
                </div>
                <div className="flex gap-2.5 items-start">
                  <FileText className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <span className="text-xs text-gray-400 block font-medium">Internal Note / Description</span>
                    <p className="text-slate-300 mt-0.5 text-xs bg-white/2 p-2 rounded-lg border border-white/5">
                      {selectedRefund.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bank Details Block */}
              {selectedRefund.paymentMethod === 'BANK' && selectedRefund.bankDetails && (
                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 space-y-2.5">
                  <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                    <Banknote className="w-4 h-4" />
                    Bank Account Details
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">Bank Name</span>
                      <p className="text-white font-medium">{selectedRefund.bankDetails.bankName || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Holder Name</span>
                      <p className="text-white font-medium">{selectedRefund.bankDetails.accountHolder || 'N/A'}</p>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-white/5">
                      <span className="text-gray-500">Account / IBAN</span>
                      <p className="text-white font-mono font-medium">{selectedRefund.bankDetails.accountNumber || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Failures */}
              {selectedRefund.failureReason && (
                <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 flex gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-red-400">Gateway Error Message</span>
                    <p className="text-xs text-slate-300 mt-0.5">{selectedRefund.failureReason}</p>
                  </div>
                </div>
              )}

              {/* Approve / Reject Actions */}
              <ManualSettlement key={selectedRefund._id} refund={selectedRefund} onRecorded={updated => {
                setSelectedRefund(current => current?._id === updated._id ? updated : current);
                void fetchRefunds();
              }} />
              {selectedRefund.status === 'pending' && (
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
                  <button
                    onClick={() => openRejectModal(selectedRefund)}
                    className="flex items-center justify-center gap-1.5 py-3 px-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-bold rounded-xl transition-all"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                  {user?.role === 'admin' && selectedRefund.paymentMethod !== 'STRIPE'
                    ? <p className="text-sm text-amber-300">A manager approves this claim first. You can then confirm the completed payout.</p>
                    : <button
                    onClick={() => handleApprove(selectedRefund._id)}
                    className="flex items-center justify-center gap-1.5 py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg hover:shadow-green-500/20 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve
                  </button>}
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-gray-500 space-y-2">
              <Receipt className="w-12 h-12 mx-auto text-gray-600" />
              <p className="text-sm font-medium">Select a ticket to view full refund details and process payments.</p>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && selectedRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-[#0F1424] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/2">
              <h2 className="text-lg font-bold text-white">Reject Refund Request</h2>
              <button onClick={() => setShowRejectModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleRejectSubmit} className="p-5 space-y-4">
              <div className="bg-red-500/5 border border-red-500/10 p-3.5 rounded-xl flex gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300">
                  Rejecting this ticket will flag it as permanent rejection and notify the customer of the cancellation.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Rejection Reason</label>
                <textarea
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Explain why this request is being rejected..."
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 focus:border-red-500/50 focus:bg-white/10 rounded-xl outline-none text-white placeholder-gray-500 h-24 resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-all"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
