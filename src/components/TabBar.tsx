import { go, lastExamLevel } from '../lib/store';

export type Tab = 'home' | 'topics' | 'exam' | 'profile';

const TABS: { id: Tab; icon: string; label: string; path: () => string }[] = [
  { id: 'home', icon: '🏠', label: 'Trang chủ', path: () => '/' },
  { id: 'topics', icon: '📚', label: 'Chủ đề', path: () => '/topics' },
  { id: 'exam', icon: '🎯', label: 'Luyện thi', path: () => `/exam/${lastExamLevel()}` },
  { id: 'profile', icon: '🏆', label: 'Hồ sơ', path: () => '/profile' },
];

// Bottom navigation, shown only on the four top-level screens.
export default function TabBar({ active }: { active: Tab }) {
  return (
    <nav className="tabbar" aria-label="Điều hướng chính">
      {TABS.map((t) => (
        <button key={t.id} className={`tab ${t.id === active ? 'on' : ''}`} aria-current={t.id === active ? 'page' : undefined}
          onClick={() => { if (t.id !== active) go(t.path()); }}>
          <span className="tab-icon">{t.icon}</span>
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
