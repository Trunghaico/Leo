import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Square, Plus } from 'lucide-react';
import {
  ACTIVITY_TYPES,
  ACTIVITY_ORDER,
  formatTime,
  formatDuration,
  formatTimeAgo,
  calculateAge,
} from '../data/models';
import ActivityIcon from './ActivityIcon';

export default function TimelineTab({
  baby,
  activities,
  onQuickAdd,
  onEditActivity,
  onStopTimer,
}) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [nowTick, setNowTick] = useState(Date.now());
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const hasRunning = activities.some((a) => a.isRunning);
    if (!hasRunning) return;
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [activities]);

  const changeDate = (days) => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + days);
    setSelectedDate(next);
  };

  const isToday = (() => {
    const t = new Date();
    return (
      selectedDate.getDate() === t.getDate() &&
      selectedDate.getMonth() === t.getMonth() &&
      selectedDate.getFullYear() === t.getFullYear()
    );
  })();

  const dayStart = selectedDate.getTime();
  const dayEnd = dayStart + 24 * 60 * 60 * 1000;

  const dayActivities = activities
    .filter((a) => a.startTime >= dayStart && a.startTime < dayEnd)
    .filter((a) => filterType === 'all' || a.type === filterType)
    .sort((a, b) => b.startTime - a.startTime);

  // Last activity time per type (across all days)
  const lastByType = {};
  for (const act of activities) {
    if (!lastByType[act.type] || act.startTime > lastByType[act.type].startTime) {
      lastByType[act.type] = act;
    }
  }

  // Daily summary stats
  const summary = dayActivities.reduce(
    (acc, a) => {
      if (a.type === 'bottle' || a.type === 'breastfeed') {
        acc.milkCount += 1;
        acc.milkMl += a.amount || 0;
      }
      if (a.type === 'pump') {
        acc.pumpMl += a.amount || 0;
      }
      if (a.type === 'sleep') {
        const end = a.isRunning ? nowTick : a.endTime || a.startTime;
        acc.sleepMs += Math.max(0, end - a.startTime);
      }
      if (a.type === 'diaper') acc.diaper += 1;
      return acc;
    },
    { milkCount: 0, milkMl: 0, pumpMl: 0, sleepMs: 0, diaper: 0 }
  );

  const dateLabel = isToday
    ? `Hôm nay, ${selectedDate.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric' })}`
    : selectedDate.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });

  return (
    <div className="pb-24">
      {/* Quick Action Bar (Baby Daybook signature) */}
      <div className="bg-white border-b border-gray-100 px-3 py-3 shadow-xs">
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {ACTIVITY_ORDER.map((typeId) => {
            const meta = ACTIVITY_TYPES[typeId];
            const last = lastByType[typeId];
            const isRunning = last?.isRunning;
            return (
              <button
                key={typeId}
                onClick={() => onQuickAdd(typeId)}
                className="flex flex-col items-center min-w-[66px] group active:scale-95 transition-transform"
              >
                <div
                  className={`w-13 h-13 rounded-full flex items-center justify-center text-white relative transition-transform duration-200 group-hover:-translate-y-0.5 ${
                    isRunning ? 'ring-4 ring-pink-200 animate-pulse' : ''
                  }`}
                  style={{
                    background: `radial-gradient(circle at 32% 24%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 55%), ${meta.color}`,
                    boxShadow: `0 7px 14px -3px ${meta.color}80, inset 0 2px 4px rgba(255,255,255,0.6), inset 0 -4px 6px rgba(0,0,0,0.22)`,
                  }}
                >
                  <ActivityIcon type={typeId} size={24} className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white text-gray-700 shadow-md border border-gray-100 flex items-center justify-center">
                    <Plus size={11} strokeWidth={3} />
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-gray-700 mt-1.5 leading-tight">
                  {meta.shortLabel}
                </span>
                <span className="text-[10px] text-gray-400 leading-tight mt-0.5">
                  {isRunning ? 'Đang chạy' : last ? formatTimeAgo(last.startTime) : 'Chưa có'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-purple-50/70 border-b border-purple-100">
        <button
          onClick={() => changeDate(-1)}
          className="p-1.5 rounded-full hover:bg-gray-200/70 text-gray-600"
          aria-label="Ngày trước"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <div className="text-sm font-bold text-gray-800 capitalize">{dateLabel}</div>
          {baby?.birthDate && (
            <div className="text-[11px] text-gray-500">Tuổi: {calculateAge(baby.birthDate)}</div>
          )}
        </div>
        <button
          onClick={() => changeDate(1)}
          disabled={isToday}
          className={`p-1.5 rounded-full ${
            isToday ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-gray-200/70 text-gray-600'
          }`}
          aria-label="Ngày sau"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Daily Summary Strip */}
      <div className="px-4 py-2.5 bg-white border-b border-gray-100 flex items-center justify-between text-xs text-gray-600 overflow-x-auto no-scrollbar gap-3">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ACTIVITY_TYPES.bottle.color }} />
          <span>Bú sữa: <b>{summary.milkMl}ml</b> ({summary.milkCount} cữ)</span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ACTIVITY_TYPES.pump.color }} />
          <span>Hút: <b>{summary.pumpMl}ml</b></span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ACTIVITY_TYPES.sleep.color }} />
          <span>Ngủ: <b>{formatDuration(summary.sleepMs)}</b></span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ACTIVITY_TYPES.diaper.color }} />
          <span>Tã: <b>{summary.diaper}</b></span>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="px-4 pt-3 pb-1 flex gap-1.5 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
            filterType === 'all' ? 'bg-[#9333ea] text-white shadow-xs' : 'bg-white text-gray-600 border border-purple-100'
          }`}
        >
          Tất cả
        </button>
        {ACTIVITY_ORDER.slice(0, 6).map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              filterType === t ? 'text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
            style={filterType === t ? { backgroundColor: ACTIVITY_TYPES[t].color } : {}}
          >
            {ACTIVITY_TYPES[t].shortLabel}
          </button>
        ))}
      </div>

      {/* Timeline List */}
      <div className="px-4 py-3 space-y-2.5">
        {dayActivities.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-xs">
            <div className="text-3xl mb-2">🍼</div>
            <div className="text-sm font-semibold text-gray-700">Chưa có hoạt động nào trong ngày</div>
            <div className="text-xs text-gray-400 mt-1">
              Nhấn vào các biểu tượng phía trên để ghi lại hoạt động cho bé
            </div>
          </div>
        ) : (
          dayActivities.map((act) => {
            const baseMeta = ACTIVITY_TYPES[act.type] || ACTIVITY_TYPES.note;
            const actColor =
              act.type === 'bottle'
                ? act.bottleType === 'breastmilk'
                  ? '#d83a7c'
                  : '#16a34a'
                : baseMeta.color;
            const meta = { ...baseMeta, color: actColor };
            const durationMs = act.isRunning
              ? nowTick - act.startTime
              : act.endTime
              ? act.endTime - act.startTime
              : 0;

            return (
              <div
                key={act.id}
                onClick={() => onEditActivity(act)}
                className={`bg-white rounded-3xl p-3.5 shadow-xs border transition-all cursor-pointer active:scale-[0.99] ${
                  act.isRunning ? 'border-pink-300 ring-2 ring-pink-200' : 'border-purple-100 hover:border-purple-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Left Icon 3D */}
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5"
                    style={{
                      background: `radial-gradient(circle at 32% 24%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 55%), ${meta.color}`,
                      boxShadow: `0 6px 12px -2px ${meta.color}70, inset 0 2px 4px rgba(255,255,255,0.55), inset 0 -3px 5px rgba(0,0,0,0.22)`,
                    }}
                  >
                    <ActivityIcon type={act.type} size={20} className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-gray-500">
                        {formatTime(act.startTime)}
                        {act.isRunning && (
                          <span className="ml-1.5 text-pink-600 font-bold">• Đang diễn ra</span>
                        )}
                      </div>
                      {durationMs > 0 && meta.hasTimer && (
                        <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-full">
                          {formatDuration(durationMs)}
                        </span>
                      )}
                    </div>

                    <div className="font-bold text-gray-800 text-sm mt-0.5 flex items-center gap-2 flex-wrap">
                      <span>{meta.label}</span>
                      {act.side && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          {act.side === 'left' ? 'Bên trái' : act.side === 'right' ? 'Bên phải' : 'Cả hai bên'}
                        </span>
                      )}
                      {act.amount > 0 && (
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: meta.color }}
                        >
                          {act.amount} {act.type === 'solid' ? 'g' : 'ml'}
                        </span>
                      )}
                      {act.bottleType && (
                        <span className="text-xs font-medium text-gray-500">
                          ({act.bottleType === 'breastmilk' ? 'Sữa mẹ' : 'Sữa công thức'})
                        </span>
                      )}
                      {act.diaperType && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                          {act.diaperType === 'wet' ? '💧 Ướt' : act.diaperType === 'dirty' ? '💩 Ị' : '💧💩 Cả hai'}
                        </span>
                      )}
                      {act.foodName && <span className="text-xs text-gray-600">• {act.foodName}</span>}
                      {act.medicineName && (
                        <span className="text-xs text-red-600 font-semibold">
                          • {act.medicineName} {act.dosage ? `(${act.dosage})` : ''}
                        </span>
                      )}
                      {act.temperature && (
                        <span className="text-xs font-bold text-orange-600">• {act.temperature}°C</span>
                      )}
                    </div>

                    {act.notes && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{act.notes}</p>}

                    {/* Running Timer Stop Button */}
                    {act.isRunning && (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onStopTimer(act.id);
                          }}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform"
                          style={{ backgroundColor: meta.color }}
                        >
                          <Square size={12} fill="currentColor" />
                          Dừng ({formatDuration(durationMs)})
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

