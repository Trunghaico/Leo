import React, { useState } from 'react';
import { ACTIVITY_TYPES } from '../data/models';

export default function StatisticsTab({ activities }) {
  const [rangeDays, setRangeDays] = useState(7);

  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = rangeDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const start = d.getTime();
    const end = start + 24 * 60 * 60 * 1000;
    const dayActs = activities.filter((a) => a.startTime >= start && a.startTime < end);

    const bottleMl = dayActs
      .filter((a) => a.type === 'bottle' && a.bottleType !== 'breastmilk')
      .reduce((s, a) => s + (a.amount || 0), 0);
    const pumpMl = dayActs
      .filter((a) => a.type === 'pump')
      .reduce((s, a) => s + (a.amount || 0), 0);
    const sleepHours =
      dayActs
        .filter((a) => a.type === 'sleep')
        .reduce((s, a) => s + Math.max(0, (a.endTime || Date.now()) - a.startTime), 0) /
      (1000 * 60 * 60);
    const diaperCount = dayActs.filter((a) => a.type === 'diaper').length;
    const breastActs = dayActs.filter(
      (a) => a.type === 'breastfeed' || (a.type === 'bottle' && a.bottleType === 'breastmilk')
    );
    const breastCount = breastActs.length;
    const breastMl = breastActs.reduce((s, a) => s + (a.amount || 0), 0);

    days.push({
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      bottleMl,
      breastMl,
      pumpMl,
      totalMilk: bottleMl + breastMl,
      sleepHours: Number(sleepHours.toFixed(1)),
      diaperCount,
      breastCount,
    });
  }

  const totalBottle = days.reduce((s, d) => s + d.bottleMl, 0);
  const totalBreastMl = days.reduce((s, d) => s + d.breastMl, 0);
  const totalMilk = totalBottle + totalBreastMl;
  const avgSleep = (days.reduce((s, d) => s + d.sleepHours, 0) / rangeDays).toFixed(1);
  const totalDiapers = days.reduce((s, d) => s + d.diaperCount, 0);
  const totalBreast = days.reduce((s, d) => s + d.breastCount, 0);

  const maxMilk = 1500;
  const maxSleep = Math.max(12, ...days.map((d) => d.sleepHours));

  return (
    <div className="p-4 pb-24 space-y-4">
      {/* Range selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">Thống kê & Biểu đồ</h2>
        <div className="flex bg-white rounded-xl p-1 border border-gray-200 text-xs font-semibold">
          {[7, 14, 30].map((r) => (
            <button
              key={r}
              onClick={() => setRangeDays(r)}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                rangeDays === r ? 'bg-[#8eb068] text-white' : 'text-gray-600'
              }`}
            >
              {r} ngày
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Tổng hàm lượng sữa</div>
          <div className="text-xl font-bold mt-1 text-[#16a34a]">
            {totalMilk} ml
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">
            Sữa CT: {totalBottle}ml • Sữa mẹ: {totalBreastMl}ml
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Sữa mẹ ({rangeDays} ngày)</div>
          <div className="text-xl font-bold mt-1 text-[#d83a7c]">
            {totalBreastMl} ml
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">
            {totalBreast} cữ • TB {Math.round(totalBreastMl / rangeDays)} ml/ngày
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Ngủ trung bình</div>
          <div className="text-xl font-bold mt-1" style={{ color: ACTIVITY_TYPES.sleep.color }}>
            {avgSleep} giờ/ngày
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">Sữa mẹ: {totalBreast} cữ</div>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Sữa công thức ({rangeDays} ngày)</div>
          <div className="text-xl font-bold mt-1 text-[#16a34a]">
            {totalBottle} ml
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">
            TB: {Math.round(totalBottle / rangeDays)} ml/ngày
          </div>
        </div>
      </div>

      {/* Milk Chart */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-bold text-gray-800">Đồ thị Sữa công thức & Sữa mẹ</h3>
          <div className="flex items-center gap-3 text-[11px] text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#16a34a]" />
              Sữa CT (ml)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#d83a7c]" />
              Sữa mẹ (ml)
            </span>
          </div>
        </div>
        <div className="text-xs text-gray-500 mb-3">
          Tổng hàm lượng sữa ({rangeDays} ngày): <b className="text-gray-800">{totalMilk} ml</b> (TB {Math.round(totalMilk / rangeDays)} ml/ngày)
        </div>
        <div className="flex items-end gap-1 h-48 pt-6 overflow-x-auto no-scrollbar">
          {days.map((d, idx) => {
            const bottlePct = d.bottleMl > 0 ? Math.min(100, Math.max(8, (d.bottleMl / maxMilk) * 100)) : 0;
            const breastPct = d.breastMl > 0 ? Math.min(100, Math.max(8, (d.breastMl / maxMilk) * 100)) : 0;
            return (
              <div
                key={idx}
                className={`flex-1 flex flex-col items-center h-full justify-end ${
                  rangeDays > 7 ? 'min-w-[40px]' : 'min-w-0'
                }`}
              >
                <div className="flex items-end justify-center gap-1 h-36">
                  {/* Cột hình trụ Sữa CT */}
                  <div className="flex flex-col items-center justify-end h-full">
                    {d.bottleMl > 0 && (
                      <div className="flex flex-col items-center mb-0.5">
                        <span className="text-[9px] font-bold text-[#16a34a] leading-none mb-0.5">
                          {d.bottleMl}
                        </span>
                        <span className="text-xs leading-none baby-bounce" title="Bé đang uống sữa công thức">
                          👶
                        </span>
                      </div>
                    )}
                    <div
                      className="w-3.5 rounded-b-lg rounded-t-sm relative transition-all duration-500"
                      style={{
                        height: `${bottlePct}%`,
                        minHeight: d.bottleMl > 0 ? '12px' : '4px',
                        background: d.bottleMl > 0
                          ? 'linear-gradient(90deg, #14532d 0%, #22c55e 40%, #4ade80 55%, #16a34a 100%)'
                          : '#e5e7eb',
                        boxShadow: d.bottleMl > 0
                          ? '2px 4px 8px rgba(22, 163, 74, 0.35), inset -2px 0 3px rgba(0,0,0,0.2)'
                          : 'none',
                      }}
                      title={`Sữa công thức: ${d.bottleMl}ml / 1500ml`}
                    >
                      {d.bottleMl > 0 && (
                        <div className="w-full h-1.5 rounded-full bg-green-300/80 absolute -top-0.5 left-0" />
                      )}
                    </div>
                  </div>

                  {/* Cột hình trụ Sữa mẹ */}
                  <div className="flex flex-col items-center justify-end h-full">
                    {d.breastMl > 0 && (
                      <div className="flex flex-col items-center mb-0.5">
                        <span className="text-[9px] font-bold text-[#d83a7c] leading-none mb-0.5">
                          {d.breastMl}
                        </span>
                        <span className="text-xs leading-none baby-bounce" title="Bé đang uống sữa mẹ">
                          👶
                        </span>
                      </div>
                    )}
                    <div
                      className="w-3.5 rounded-b-lg rounded-t-sm relative transition-all duration-500"
                      style={{
                        height: `${breastPct}%`,
                        minHeight: d.breastMl > 0 ? '12px' : '4px',
                        background: d.breastMl > 0
                          ? 'linear-gradient(90deg, #9d174d 0%, #ec4899 40%, #f9a8d4 55%, #d83a7c 100%)'
                          : '#e5e7eb',
                        boxShadow: d.breastMl > 0
                          ? '2px 4px 8px rgba(216, 58, 124, 0.35), inset -2px 0 3px rgba(0,0,0,0.2)'
                          : 'none',
                      }}
                      title={`Sữa mẹ: ${d.breastMl}ml / 1500ml (${d.breastCount} cữ)`}
                    >
                      {d.breastMl > 0 && (
                        <div className="w-full h-1.5 rounded-full bg-pink-200/80 absolute -top-0.5 left-0" />
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-gray-400 mt-1.5">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sleep Chart */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-800">Đồ thị giấc ngủ (giờ)</h3>
        </div>
        <div className="flex items-end gap-1 h-44 pt-6 overflow-x-auto no-scrollbar">
          {days.map((d, idx) => {
            const sleepPct = d.sleepHours > 0 ? Math.min(100, Math.max(8, (d.sleepHours / maxSleep) * 100)) : 0;
            return (
              <div
                key={idx}
                className={`flex-1 flex flex-col items-center h-full justify-end ${
                  rangeDays > 7 ? 'min-w-[36px]' : 'min-w-0'
                }`}
              >
                <div className="flex items-end justify-center h-32 w-full">
                  <div className="flex flex-col items-center justify-end h-full">
                    {d.sleepHours > 0 && (
                      <div className="flex flex-col items-center mb-0.5">
                        <span className="text-[9px] font-bold text-[#9333ea] leading-none mb-0.5">
                          {d.sleepHours}h
                        </span>
                        <span className="text-xs leading-none baby-bounce" title={`Ngủ ${d.sleepHours} giờ`}>
                          😴
                        </span>
                      </div>
                    )}
                    <div
                      className="w-4.5 rounded-b-lg rounded-t-sm relative transition-all duration-500"
                      style={{
                        height: `${sleepPct}%`,
                        minHeight: d.sleepHours > 0 ? '12px' : '4px',
                        background: d.sleepHours > 0
                          ? 'linear-gradient(90deg, #7e22ce 0%, #a855f7 40%, #e9d5ff 55%, #c084fc 100%)'
                          : '#e5e7eb',
                        boxShadow: d.sleepHours > 0
                          ? '2px 4px 8px rgba(168, 85, 247, 0.35), inset -2px 0 3px rgba(0,0,0,0.2)'
                          : 'none',
                      }}
                      title={`Ngủ: ${d.sleepHours} giờ`}
                    >
                      {d.sleepHours > 0 && (
                        <div className="w-full h-1.5 rounded-full bg-purple-200/90 absolute -top-0.5 left-0" />
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-gray-400 mt-1.5">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

