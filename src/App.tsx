import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Check, ChevronRight, Home, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import appSpec from '../app.spec.json';
import TossBannerAd from './components/TossBannerAd';
import AdNoticeHost from './components/AdNoticeHost';
import NotificationOptIn from './components/NotificationOptIn';
import ShareResultCard from './components/ShareResultCard';
import { requestAdNotice } from './components/adNotice';
import { useCliffAd } from './hooks/useCliffAd';
import { migrateOriginLocalStorageOnce } from './lib/migrateOriginStorage';
import { TossHaptic } from './utils/haptic';
import { getKSTDateString } from './lib/dateUtils';

const STORAGE_KEY = `${appSpec.project}:completed`;

async function ensureOriginData() {
  await migrateOriginLocalStorageOnce({ keys: [STORAGE_KEY], markerKey: `${appSpec.project}:origin-migrated-v1` });
}

function readCompleted() {
  const value = Number(localStorage.getItem(STORAGE_KEY) ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function HomeScreen() {
  const navigate = useNavigate();
  const completed = readCompleted();
  return (
    <main className="page home-page">
      <header className="eyebrow"><span /> 오늘의 작은 변화</header>
      <section className="hero">
        <p className="hero-index">MINI APP / {appSpec.project}</p>
        <h1>{appSpec.displayName}</h1>
        <p>{appSpec.subtitle || appSpec.oneLineDescription}</p>
      </section>
      <button className="primary-card" onClick={() => navigate('/result')}>
        <span className="primary-icon"><Sparkles size={22} strokeWidth={1.8} /></span>
        <span><small>PRIMARY ACTION</small><strong>핵심 기능 시작하기</strong></span>
        <ChevronRight size={20} />
      </button>
      <section className="insight-grid" aria-label="사용 현황">
        <article><small>이번 주 완료</small><strong>{completed}<em>회</em></strong></article>
        <article className="accent"><small>다음 목표</small><strong>{Math.max(3 - completed, 0)}<em>회</em></strong></article>
      </section>
      <section className="note-card">
        <div><span>WHY RETURN</span><h2>결과 다음에 돌아올 이유를 남겨요</h2></div>
        <p>실제 앱에서는 이 영역을 저장 기록, 비교 인사이트, 다음 행동으로 교체하세요.</p>
      </section>
      <TossBannerAd />
    </main>
  );
}

function ResultScreen() {
  const navigate = useNavigate();
  const { showIfLoaded } = useCliffAd();
  const [saved, setSaved] = useState(false);
  const complete = () => {
    if (saved) return;
    localStorage.setItem(STORAGE_KEY, String(readCompleted() + 1));
    setSaved(true);
    TossHaptic.success();
    // 저장이라는 사용자 행동이 끝난 뒤에만, 그것도 안내를 거쳐 광고를 띄운다.
    // 결과를 보기 전에 가로막거나 안내 없이 바로 띄우면 심사에서 반려된다.
    requestAdNotice(showIfLoaded);
  };
  return (
    <main className="page result-page">
      <div className="result-orbit"><span /><Sparkles size={34} /></div>
      <p className="eyebrow centered">RESULT / INSIGHT</p>
      <h1>{saved ? '기록을 저장했어요' : '핵심 결과 화면'}</h1>
      <p className="result-copy">사용자가 한 행동의 결과와 해석, 바로 이어갈 다음 행동을 이 화면에 설계하세요.</p>
      <div className="result-panel"><small>오늘의 인사이트</small><strong>한 번의 결과보다<br />쌓이는 변화가 더 선명해요.</strong></div>
      <button className="primary-button" onClick={complete}>{saved ? <><Check size={20} /> 저장 완료</> : '결과 저장하기'}</button>
      {saved && (
        <ShareResultCard
          fileName={`${appSpec.project}-${getKSTDateString()}`}
          card={{
            badgeText: appSpec.displayName,
            title: '오늘의 결과',
            mainText: `${readCompleted()}회 기록`,
            subDetail: '카드에 찍을 값은 이 앱의 결과값으로 교체하세요. 숫자 하나와 한 줄 해석이면 충분합니다.',
          }}
        />
      )}
      {saved && <NotificationOptIn />}
      <button className="text-button" onClick={() => navigate('/history')}>쌓인 기록 보기 <ChevronRight size={16} /></button>
    </main>
  );
}

function HistoryScreen() {
  const total = readCompleted();
  const bars = useMemo(() => [32, 48, 28, 66, 44, 82, Math.min(96, 20 + total * 12)], [total]);
  return (
    <main className="page history-page">
      <p className="eyebrow"><span /> SAVED HISTORY</p>
      <h1>변화를 한눈에</h1>
      <p>다시 방문할 때 더 유용해지는 기록과 비교 영역입니다.</p>
      <section className="chart-card">
        <div className="chart-copy"><small>누적 완료</small><strong>{total}<em>회</em></strong></div>
        <div className="bars" aria-label={`최근 활동 ${total}회`}>{bars.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
      </section>
      <section className="history-list">
        {[0, 1, 2].map((item) => <article key={item}><span>{item + 1}</span><div><strong>저장된 결과 예시</strong><small>실제 기록 데이터로 교체하세요</small></div><ChevronRight size={18} /></article>)}
      </section>
    </main>
  );
}

function Navigation() {
  const location = useLocation();
  const items = [{ to: '/', label: '홈', icon: Home }, { to: '/history', label: '기록', icon: BarChart3 }];
  return <nav className="tabbar" aria-label="주요 메뉴">{items.map(({ to, label, icon: Icon }) => <Link key={to} to={to} className={location.pathname === to ? 'active' : ''}><Icon size={20} /><span>{label}</span></Link>)}</nav>;
}

export default function App() {
  const location = useLocation();
  const [storageReady, setStorageReady] = useState(false);
  useEffect(() => { void ensureOriginData().finally(() => setStorageReady(true)); }, []);
  if (!storageReady) return <div className="app-shell"><main className="page"><p className="eyebrow"><span /> 데이터를 안전하게 불러오는 중</p></main></div>;
  return (
    <div className="app-shell">
      <AnimatePresence mode="popLayout">
        <motion.div key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }}>
          <Routes location={location}>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/result" element={<ResultScreen />} />
            <Route path="/history" element={<HistoryScreen />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      {location.pathname !== '/result' && <Navigation />}
      <AdNoticeHost />
    </div>
  );
}
