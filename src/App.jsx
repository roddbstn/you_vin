import React, { useState, useEffect, useMemo } from 'react';
import { 
  Rocket, 
  Trash2, 
  Plus, 
  Calendar, 
  Layout, 
  Award, 
  Briefcase, 
  HeartHandshake, 
  GraduationCap,
  ChartPie
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
  { id: 'project', label: '프로젝트', icon: Briefcase },
  { id: 'experience', label: '경험사항', icon: Award },
  { id: 'certificate', label: '자격증', icon: GraduationCap },
  { id: 'volunteer', label: '봉사활동', icon: HeartHandshake },
];

export default function App() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('project');
  const [error, setError] = useState('');

  // Local storage persistence
  useEffect(() => {
    const saved = localStorage.getItem('career_items');
    if (saved) setItems(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('career_items', JSON.stringify(items));
  }, [items]);

  const addItem = (e) => {
    e.preventDefault();
    if (!title || !date) {
      setError('제목과 날짜를 모두 입력해주세요.');
      return;
    }

    const newItem = {
      id: crypto.randomUUID(),
      title,
      date,
      category,
      timestamp: Date.now()
    };

    setItems(prev => [...prev, newItem].sort((a, b) => new Date(b.date) - new Date(a.date)));
    setTitle('');
    setDate('');
    setError('');
  };

  const removeItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const stats = useMemo(() => {
    const total = items.length;
    const categoryCounts = items.reduce((acc, current) => {
      acc[current.category] = (acc[current.category] || 0) + 1;
      return acc;
    }, {});

    const rank = Math.max(1, 100 - (total * 5)); 
    const percentile = Math.min(99.9, (total * 2.5));

    return { total, categoryCounts, rank, percentile };
  }, [items]);

  return (
    <div className="app-container">
      {/* Header Section */}
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-logo-wrap">
            <div className="logo-icon">
              <Rocket size={32} />
            </div>
            <h1 className="brand-title">Career Orbit</h1>
          </div>
          <p className="brand-desc">
            당신의 전문적인 여정을 기록하고 한 눈에 관리하세요. <br/>
            포트폴리오의 시작은 정리부터입니다.
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">전체 경험</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">상위 퍼센트</span>
            <span className="stat-value" style={{ color: '#34d399' }}>{stats.percentile.toFixed(1)}%</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">현재 순위</span>
            <span className="stat-value" style={{ color: '#60a5fa' }}>{stats.rank}위</span>
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* Input Panel */}
        <aside className="form-panel">
          <h2 className="panel-title">
            <Plus size={20} color="#10b981" />
            새로운 커리어 추가
          </h2>

          <form onSubmit={addItem}>
            <div className="form-group">
              <label className="form-label">경험 제목</label>
              <input 
                type="text" 
                placeholder="어떤 일을 하셨나요?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">수행 시기</label>
              <input 
                type="month" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">카테고리 선택</label>
              <div className="category-selector">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`cat-option ${isActive ? 'active' : ''}`}
                    >
                      <Icon size={16} />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="error-message"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" className="submit-btn">
              <Plus size={20} />
              추가하기
            </button>
          </form>
        </aside>

        {/* List Section */}
        <section className="feed-section">
          <div className="feed-header">
            <h2 className="feed-title">
              <Layout size={20} color="#10b981" />
              나의 커리어 피드
            </h2>
            <span className="sort-label">최신순 정렬</span>
          </div>

          <div className="feed-list">
            <AnimatePresence mode="popLayout">
              {items.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="empty-state"
                >
                  <div className="empty-icon">
                    <Rocket size={32} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>내역이 아직 없습니다</h3>
                    <p style={{ color: '#94a3b8' }}>왼쪽 폼을 활용해 첫 번째 경험을 추가해 보세요!</p>
                  </div>
                </motion.div>
              ) : (
                items.map((item) => {
                  const catInfo = CATEGORIES.find(c => c.id === item.category);
                  const Icon = catInfo?.icon || Briefcase;
                  
                  return (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="career-card"
                    >
                      <div className="card-icon">
                        <Icon size={24} />
                      </div>
                      
                      <div className="card-content">
                        <div className="card-meta">
                          <span className="card-type">{catInfo?.label}</span>
                          <span className="card-date">{item.date}</span>
                        </div>
                        <h3 className="card-title">{item.title}</h3>
                      </div>

                      <button 
                        onClick={() => removeItem(item.id)}
                        className="delete-btn"
                        title="삭제"
                      >
                        <Trash2 size={16} />
                      </button>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>

          {items.length > 0 && (
            <div className="analytics-panel">
              <h3 className="analytics-title">
                <ChartPie size={20} color="#3b82f6" />
                카테고리별 분석
              </h3>
              <div className="analytics-grid">
                {CATEGORIES.map(cat => {
                  const count = stats.categoryCounts[cat.id] || 0;
                  const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0;
                  return (
                    <div key={cat.id} className="analytics-card">
                      <div className="analytics-label">{cat.label}</div>
                      <div className="analytics-data">
                        <span className="analytics-count">{count}</span>
                        <span className="analytics-perc">{percentage.toFixed(0)}%</span>
                      </div>
                      <div className="progress-bar">
                        <motion.div 
                          className="progress-fill"
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p className="footer-text">&copy; 2026 Career Orbit. All professional records secured.</p>
        <div className="footer-links">
          <button className="footer-btn">서비스 정책</button>
          <div className="dot" />
          <button className="footer-btn">도움말</button>
        </div>
      </footer>
    </div>
  );
}
