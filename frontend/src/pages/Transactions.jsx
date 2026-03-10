import React, { useState, useEffect } from 'react';
import { Search, Filter, ShieldAlert, ShieldCheck } from 'lucide-react';
import { transactionApi } from '../api';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const res = await transactionApi.getTransactions('dummy-token');
                setTransactions(res.data);
            } catch (err) {
                console.error('Error fetching transactions:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, []);

    const filteredTransactions = transactions.filter(tx => {
        const searchLower = searchTerm.toLowerCase().trim();
        const formattedId = `#TX_${tx.id.toString().padStart(8, '0')}`.toLowerCase();
        const location = tx.location.toLowerCase();
        const amount = tx.amount.toString();
        
        return formattedId.includes(searchLower) || 
               location.includes(searchLower) || 
               amount.includes(searchLower);
    });

    return (
        <div className="space-y-10 animate-slide-up font-outfit">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Audit <span className="text-indigo-500">Ledger</span></h1>
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em] mt-2">Real-time immutable transaction sequence</p>
                </div>
                <div className="flex gap-4">
                    <div className="relative group">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-indigo-400 transition-colors" size={16} />
                        <input 
                            type="text" 
                            placeholder="SEARCH PAYLOADS..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/[0.03] border border-white/5 rounded-2xl pl-16 pr-8 py-4 text-[10px] font-black uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500/30 backdrop-blur-xl transition-all w-80 text-white placeholder:text-slate-600"
                        />
                    </div>
                    <button className="bg-indigo-600 hover:bg-indigo-500 px-8 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3 transition-all shadow-xl shadow-indigo-600/20 active:scale-95 group">
                        <Filter size={14} className="group-hover:rotate-90 transition-transform" /> Export Data
                    </button>
                </div>
            </header>

            <div className="glass-card rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/5 bg-white/[0.01]">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/[0.02] border-b border-white/5">
                            <th className="px-10 py-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Identity Hash</th>
                            <th className="px-10 py-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Asset Volume</th>
                            <th className="px-10 py-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Vector Location</th>
                            <th className="px-10 py-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Confidence</th>
                            <th className="px-10 py-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Verification</th>
                            <th className="px-10 py-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Sequence Time</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                        {filteredTransactions.map((tx) => (
                            <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors group">
                                <td className="px-10 py-6">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-white italic">#TX_{tx.id.toString().padStart(8, '0')}</span>
                                        <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mt-1">SHA-256 SECURE</span>
                                    </div>
                                </td>
                                <td className="px-10 py-6">
                                    <span className="text-sm font-black text-white italic tracking-tighter">${parseFloat(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </td>
                                <td className="px-10 py-6">
                                    <span className="text-[10px] font-black text-slate-400 flex items-center gap-3 uppercase tracking-widest">
                                        <div className="w-2 h-2 rounded-full bg-indigo-500/50" />
                                        {tx.location}
                                    </span>
                                </td>
                                <td className="px-10 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-24 bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/5">
                                            <div 
                                                className={`h-full transition-all duration-1000 ${tx.fraud_score > 0.7 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]'}`} 
                                                style={{ width: `${tx.fraud_score * 100}%` }}
                                            />
                                        </div>
                                        <span className={`text-[10px] font-black italic ${tx.fraud_score > 0.7 ? 'text-rose-400' : 'text-indigo-400'}`}>
                                            {Math.round(tx.fraud_score * 100)}%
                                        </span>
                                    </div>
                                </td>
                                <td className="px-10 py-6">
                                    <span className={`inline-flex items-center gap-3 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border ${
                                        tx.is_fraud 
                                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.1)]' 
                                            : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                    }`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${tx.is_fraud ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'}`} />
                                        {tx.is_fraud ? 'THREAT DETECTED' : 'VERIFIED SAFE'}
                                    </span>
                                </td>
                                <td className="px-10 py-6 text-[10px] text-slate-500 font-bold tabular-nums italic">
                                    {new Date(tx.timestamp).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredTransactions.length === 0 && !loading && (
                    <div className="p-32 text-center">
                        <div className="text-slate-700 mb-4 font-black uppercase tracking-[0.5em] text-sm italic">
                            {searchTerm ? 'No Matching Sequences Found' : 'No Active Payload Stream'}
                        </div>
                        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                            {searchTerm ? `Search filter "${searchTerm}" yielded zero hashes.` : 'Awaiting synchronization with mainnet node sequence...'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Transactions;
