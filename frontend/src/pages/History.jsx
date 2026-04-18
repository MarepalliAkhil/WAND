import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShieldAlert, History as HistoryIcon } from 'lucide-react';
import { authService } from '../services/authService';
import { historyService } from '../services/historyService';
import { EffectEngine } from '../utils/EffectEngine';
import '../styles/History.css';

const History = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const isGuest = React.useMemo(() => authService.isGuest(), []);
    const user = React.useMemo(() => authService.getCurrentUser(), []);

    useEffect(() => {
        if (!isGuest && !user) {
            navigate('/signup');
            return;
        }

        const fetchHistory = async () => {
            try {
                const data = await historyService.getHistory();
                setHistory(data);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [isGuest, user, navigate]);

    const handleClearHistory = async () => {
        if (window.confirm("Are you sure you wish to banish your entire magical history to the void? This cannot be undone.")) {
            await historyService.clearHistory();
            setHistory([]);
            EffectEngine.showToast("Archives Banished.");
        }
    };

    if (isGuest) {
        return (
            <div className="history-page">
                <div className="empty-state">
                    <ShieldAlert className="empty-icon" size={64} />
                    <h2>Arcane Restriction</h2>
                    <p>Magical history is only recorded for initiates. Please sign in to archive your spells.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="history-page">
            <header className="history-header">
                <h1 className="history-title">History Archives</h1>
                <p className="history-subtitle">Behold the record of your magical endeavors, {user?.first_name}.</p>
            </header>

            {!loading && history.length > 0 && (
                <div className="history-controls">
                    <button className="banish-btn" onClick={handleClearHistory}>
                        <Trash2 size={16} /> Banish All Archives
                    </button>
                </div>
            )}

            <div className="history-list-container">
                {loading ? (
                    <div className="empty-state">
                        <div className="loading-spinner"></div>
                        <p>Scanning the arcane threads...</p>
                    </div>
                ) : history.length === 0 ? (
                    <div className="empty-state">
                        <HistoryIcon className="empty-icon" size={64} />
                        <h2>Archives Empty</h2>
                        <p>No spells have been recorded in this chronical yet.</p>
                    </div>
                ) : (
                    <ul className="history-list">
                        {history.map((item) => (
                            <li key={item.id} className="history-card">
                                <div className="spell-info">
                                    <h3>{item.spell}</h3>
                                    <span className="spell-action">{item.action}</span>
                                </div>
                                <div className="spell-meta">
                                    <span className={`status-badge ${item.status || 'success'}`}>
                                        {item.status || 'success'}
                                    </span>
                                    <span className="timestamp-text">
                                        {new Date(item.timestamp).toLocaleString(undefined, {
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default History;
