import React, { useState, useEffect } from 'react';
import { Home, BarChart3, TrendingUp, Bell, User } from 'lucide-react';
import {
  DEFAULT_BABIES,
  DEFAULT_ACTIVITIES,
  DEFAULT_GROWTH,
  DEFAULT_REMINDERS,
  ACTIVITY_TYPES,
  formatTime,
} from './data/models';
import TimelineTab from './components/TimelineTab';
import StatisticsTab from './components/StatisticsTab';
import GrowthTab from './components/GrowthTab';
import RemindersTab from './components/RemindersTab';
import ProfileTab from './components/ProfileTab';
import ActivityModal from './components/ActivityModal';
import {
  exportExcelFile,
  parseExcelBuffer,
  pickAndLinkExcelFile,
  writeStateToHandle,
} from './utils/excelDb';

const STORAGE_KEY = 'baby_daybook_data_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.activities) {
        parsed.activities = parsed.activities.map((a) =>
          a.type === 'breastfeed'
            ? { ...a, type: 'bottle', bottleType: 'breastmilk', isRunning: false, endTime: a.endTime || a.startTime }
            : a
        );
      }
      return parsed;
    }
  } catch {
    // ignore
  }
  return {
    babies: DEFAULT_BABIES,
    activeBabyId: DEFAULT_BABIES[0].id,
    activities: DEFAULT_ACTIVITIES,
    growth: DEFAULT_GROWTH,
    reminders: DEFAULT_REMINDERS,
  };
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [activeTab, setActiveTab] = useState('home');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [defaultModalType, setDefaultModalType] = useState('bottle');
  const [excelHandle, setExcelHandle] = useState(null);
  const isUserActionRef = React.useRef(false);

  // Load initial data from Vercel Database (/api/data) and sync when app regains focus
  useEffect(() => {
    const syncFromCloud = () => {
      fetch('/api/data', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res?.configured && res?.data?.babies) {
            isUserActionRef.current = false;
            setState(res.data);
          }
        })
        .catch(() => {});
    };

    syncFromCloud();
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncFromCloud();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    if (excelHandle) {
      writeStateToHandle(excelHandle, state).catch(() => {});
    }
    // Chỉ đồng bộ lên Cloud khi người dùng thực sự thao tác, tránh ghi đè dữ liệu mặc định lên server
    if (!isUserActionRef.current) return;
    isUserActionRef.current = false;
    const timer = setTimeout(() => {
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [state, excelHandle]);

  const updateState = (updater) => {
    isUserActionRef.current = true;
    setState(updater);
  };

  const activeBaby = state.babies.find((b) => b.id === state.activeBabyId) || state.babies[0];
  const babyActivities = state.activities.filter((a) => a.babyId === activeBaby.id);
  const babyGrowth = state.growth.filter((g) => g.babyId === activeBaby.id);
  const babyReminders = state.reminders.filter((r) => r.babyId === activeBaby.id);

  const handleQuickAdd = (typeId) => {
    setEditingActivity(null);
    setDefaultModalType(typeId);
    setModalOpen(true);
  };

  const handleEditActivity = (act) => {
    setEditingActivity(act);
    setDefaultModalType(act.type);
    setModalOpen(true);
  };

  const handleSaveActivity = (data) => {
    updateState((prev) => {
      if (data.id) {
        return {
          ...prev,
          activities: prev.activities.map((a) => (a.id === data.id ? data : a)),
        };
      }
      const newAct = {
        ...data,
        id: `act-${Date.now()}`,
        babyId: activeBaby.id,
      };
      return {
        ...prev,
        activities: [newAct, ...prev.activities],
      };
    });
  };

  const handleDeleteActivity = (id) => {
    updateState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
    }));
  };

  const handleStopTimer = (id) => {
    updateState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === id ? { ...a, isRunning: false, endTime: Date.now() } : a
      ),
    }));
  };

  const handleAddGrowth = (record) => {
    updateState((prev) => ({
      ...prev,
      growth: [...prev.growth, { ...record, id: `gr-${Date.now()}`, babyId: activeBaby.id }],
    }));
  };

  const handleDeleteGrowth = (id) => {
    updateState((prev) => ({
      ...prev,
      growth: prev.growth.filter((g) => g.id !== id),
    }));
  };

  const handleAddReminder = (rem) => {
    updateState((prev) => ({
      ...prev,
      reminders: [...prev.reminders, { ...rem, id: `rem-${Date.now()}`, babyId: activeBaby.id }],
    }));
  };

  const handleToggleReminder = (id) => {
    updateState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  };

  const handleDeleteReminder = (id) => {
    updateState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  const handleAddBaby = (baby) => {
    const newBaby = { ...baby, id: `baby-${Date.now()}` };
    updateState((prev) => ({
      ...prev,
      babies: [...prev.babies, newBaby],
      activeBabyId: newBaby.id,
    }));
  };

  const handleDeleteBaby = (id) => {
    updateState((prev) => {
      if (prev.babies.length <= 1) return prev;
      const remaining = prev.babies.filter((b) => b.id !== id);
      return {
        ...prev,
        babies: remaining,
        activeBabyId: prev.activeBabyId === id ? remaining[0].id : prev.activeBabyId,
        activities: prev.activities.filter((a) => a.babyId !== id),
        growth: prev.growth.filter((g) => g.babyId !== id),
        reminders: prev.reminders.filter((r) => r.babyId !== id),
      };
    });
  };

  const handleExportData = () => {
    exportExcelFile(state);
  };

  const handleLinkExcel = async () => {
    try {
      const handle = await pickAndLinkExcelFile(state);
      setExcelHandle(handle);
      alert(`Đã liên kết file "${handle.name}". Mọi thay đổi sẽ tự động lưu vào file Excel này!`);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        alert(err.message || 'Không thể liên kết file Excel.');
      }
    }
  };

  const handleImportData = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = parseExcelBuffer(ev.target.result);
        setState(parsed);
        alert('Khôi phục dữ liệu từ file Excel thành công!');
      } catch (err) {
        alert(err.message || 'File Excel không hợp lệ.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleCopySummary = () => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayActs = babyActivities
      .filter((a) => a.startTime >= todayStart.getTime())
      .sort((a, b) => a.startTime - b.startTime);

    const lines = [
      `📒 Nhật ký chăm sóc ${activeBaby.name} (${new Date().toLocaleDateString('vi-VN')}):`,
      ...todayActs.map((a) => {
        const label = ACTIVITY_TYPES[a.type]?.label || a.type;
        const extra = a.amount ? ` - ${a.amount}ml` : '';
        return `• ${formatTime(a.startTime)}: ${label}${extra}${a.notes ? ` (${a.notes})` : ''}`;
      }),
    ];
    navigator.clipboard?.writeText(lines.join('\n'));
  };

  const navItems = [
    { id: 'home', label: 'Nhật ký', icon: Home },
    { id: 'stats', label: 'Thống kê', icon: BarChart3 },
    { id: 'growth', label: 'Tăng trưởng', icon: TrendingUp },
    { id: 'reminders', label: 'Nhắc nhở', icon: Bell },
    { id: 'profile', label: 'Hồ sơ', icon: User },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f3e8ff] to-[#fce7f3] flex justify-center overflow-x-hidden">
      <div className="w-full max-w-md bg-gradient-to-b from-[#faf5ff] to-[#fdf2f8] min-h-screen flex flex-col relative shadow-2xl border-x border-purple-100 overflow-x-hidden">
        {/* Top App Bar - Kuromi Style with iOS Safe Area */}
        <header
          className="bg-gradient-to-r from-[#2e1065] via-[#7e22ce] to-[#ec4899] text-white px-4 pb-3.5 flex items-center justify-between sticky top-0 z-30 shadow-md rounded-b-3xl"
          style={{ paddingTop: 'max(0.9rem, env(safe-area-inset-top))' }}
        >
          <button
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-3 text-left"
          >
            <div className="w-12 h-12 rounded-full bg-sky-400/25 border-2 border-sky-300 boy-sparkle-ring flex items-center justify-center text-2xl shadow-inner relative">
              {activeBaby.avatar || '👶'}
              <span className="absolute -top-1.5 -right-1 text-xs animate-pulse">✨</span>
            </div>
            <div>
              <div className="font-bold text-base leading-tight flex items-center gap-1">
                {activeBaby.name} <span className="text-pink-200 text-xs">🖤</span>
              </div>
              <div className="text-[11px] text-pink-100 font-medium">Leo Ún Sữa</div>
            </div>
          </button>
          {babyActivities.filter((a) => a.isRunning).length > 0 && (
            <div className="text-xs font-semibold bg-black/25 border border-pink-300/40 px-3 py-1 rounded-full backdrop-blur-xs">
              ⏱️ Đang bấm giờ
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className="flex-1">
          {activeTab === 'home' && (
            <TimelineTab
              baby={activeBaby}
              activities={babyActivities}
              onQuickAdd={handleQuickAdd}
              onEditActivity={handleEditActivity}
              onStopTimer={handleStopTimer}
            />
          )}
          {activeTab === 'stats' && <StatisticsTab activities={babyActivities} />}
          {activeTab === 'growth' && (
            <GrowthTab
              baby={activeBaby}
              records={babyGrowth}
              onAddRecord={handleAddGrowth}
              onDeleteRecord={handleDeleteGrowth}
            />
          )}
          {activeTab === 'reminders' && (
            <RemindersTab
              reminders={babyReminders}
              onAddReminder={handleAddReminder}
              onToggleReminder={handleToggleReminder}
              onDeleteReminder={handleDeleteReminder}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileTab
              babies={state.babies}
              activeBabyId={activeBaby.id}
              onSelectBaby={(id) => updateState((prev) => ({ ...prev, activeBabyId: id }))}
              onAddBaby={handleAddBaby}
              onDeleteBaby={handleDeleteBaby}
              onExportData={handleExportData}
              onImportData={handleImportData}
              onLinkExcel={handleLinkExcel}
              linkedExcelName={excelHandle?.name}
              onCopySummary={handleCopySummary}
            />
          )}
        </main>

        {/* Bottom Navigation with iOS Safe Area */}
        <nav
          className="fixed bottom-0 w-full max-w-md bg-white/95 backdrop-blur-md border-t border-purple-100 flex items-center justify-around pt-1.5 px-2 z-30 rounded-t-2xl shadow-[0_-4px_20px_rgba(147,51,234,0.08)]"
          style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center py-1.5 px-3 rounded-2xl transition-all ${
                  active
                    ? 'text-[#9333ea] bg-purple-50 font-bold scale-105'
                    : 'text-gray-400 hover:text-purple-500'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                <span className="text-[10px] font-semibold mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Activity Modal */}
        <ActivityModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveActivity}
          onDelete={handleDeleteActivity}
          initialActivity={editingActivity}
          defaultType={defaultModalType}
        />
      </div>
    </div>
  );
}
