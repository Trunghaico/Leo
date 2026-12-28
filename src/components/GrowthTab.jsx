import React, { useState } from 'react';
import { Plus, Trash2, Ruler, Weight, CircleDot } from 'lucide-react';
import { calculateAge } from '../data/models';

// Chuẩn trung bình WHO (0 - 12+ tháng)
const WHO_STANDARDS = {
  boy: [
    { m: 0, w: 3.3, h: 49.9 }, { m: 1, w: 4.5, h: 54.7 }, { m: 2, w: 5.6, h: 58.4 },
    { m: 3, w: 6.4, h: 61.4 }, { m: 4, w: 7.0, h: 63.9 }, { m: 5, w: 7.5, h: 65.9 },
    { m: 6, w: 7.9, h: 67.6 }, { m: 7, w: 8.3, h: 69.2 }, { m: 8, w: 8.6, h: 70.6 },
    { m: 9, w: 8.9, h: 72.0 }, { m: 10, w: 9.2, h: 73.3 }, { m: 11, w: 9.4, h: 74.5 },
    { m: 12, w: 9.6, h: 75.7 }, { m: 15, w: 10.3, h: 79.1 }, { m: 18, w: 10.9, h: 82.3 },
    { m: 24, w: 12.2, h: 87.8 },
  ],
  girl: [
    { m: 0, w: 3.2, h: 49.1 }, { m: 1, w: 4.2, h: 53.7 }, { m: 2, w: 5.1, h: 57.1 },
    { m: 3, w: 5.8, h: 59.8 }, { m: 4, w: 6.4, h: 62.1 }, { m: 5, w: 6.9, h: 64.0 },
    { m: 6, w: 7.3, h: 65.7 }, { m: 7, w: 7.6, h: 67.3 }, { m: 8, w: 7.9, h: 68.7 },
    { m: 9, w: 8.2, h: 70.1 }, { m: 10, w: 8.5, h: 71.5 }, { m: 11, w: 8.7, h: 72.8 },
    { m: 12, w: 8.9, h: 74.0 }, { m: 15, w: 9.6, h: 77.5 }, { m: 18, w: 10.2, h: 80.7 },
    { m: 24, w: 11.5, h: 86.4 },
  ],
};

function getWhoStandard(gender, birthDate) {
  if (!birthDate) return null;
  const diffDays = Math.max(0, (Date.now() - new Date(birthDate).getTime()) / (1000 * 60 * 60 * 24));
  const months = Math.round(diffDays / 30.4375);
  const list = WHO_STANDARDS[gender === 'boy' ? 'boy' : 'girl'];
  return list.reduce((prev, curr) =>
    Math.abs(curr.m - months) < Math.abs(prev.m - months) ? curr : prev
  );
}

export default function GrowthTab({ baby, records, onAddRecord, onDeleteRecord }) {
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [head, setHead] = useState('');
  const [metric, setMetric] = useState('weight');

  const sorted = [...records].sort((a, b) => new Date(a.date) - new Date(b.date));
  const latest = sorted[sorted.length - 1];
  const whoStd = getWhoStandard(baby?.gender, baby?.birthDate);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!weight && !height && !head) return;
    onAddRecord({
      date,
      weight: weight ? Number(weight) : undefined,
      height: height ? Number(height) : undefined,
      head: head ? Number(head) : undefined,
    });
    setWeight('');
    setHeight('');
    setHead('');
    setShowForm(false);
  };

  // Simple SVG line chart
  const chartData = sorted.filter((r) => r[metric] !== undefined);
  const values = chartData.map((r) => r[metric]);
  const minVal = values.length ? Math.min(...values) * 0.95 : 0;
  const maxVal = values.length ? Math.max(...values) * 1.05 : 10;
  const range = maxVal - minVal || 1;

  const points = chartData
    .map((r, i) => {
      const x = chartData.length === 1 ? 150 : (i / (chartData.length - 1)) * 280 + 10;
      const y = 110 - ((r[metric] - minVal) / range) * 90;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="p-4 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">Chỉ số tăng trưởng</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-3.5 py-2 rounded-xl bg-[#8eb068] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
        >
          <Plus size={16} /> Thêm chỉ số
        </button>
      </div>

      {/* Latest stats */}
      {latest && (
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs text-center">
            <Weight size={18} className="mx-auto text-emerald-600 mb-1" />
            <div className="text-[11px] text-gray-500">Cân nặng</div>
            <div className="text-base font-bold text-gray-800">{latest.weight ?? '--'} kg</div>
          </div>
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs text-center">
            <Ruler size={18} className="mx-auto text-sky-600 mb-1" />
            <div className="text-[11px] text-gray-500">Chiều cao</div>
            <div className="text-base font-bold text-gray-800">{latest.height ?? '--'} cm</div>
          </div>
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs text-center">
            <CircleDot size={18} className="mx-auto text-violet-600 mb-1" />
            <div className="text-[11px] text-gray-500">Chu vi đầu</div>
            <div className="text-base font-bold text-gray-800">{latest.head ?? '--'} cm</div>
          </div>
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-sm space-y-3">
          <div className="text-sm font-bold text-gray-800">Ghi nhận chỉ số mới</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Ngày đo</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Cân nặng (kg)</label>
              <input
                type="number"
                step="0.05"
                placeholder="VD: 6.8"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Chiều cao (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="VD: 64.5"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Chu vi đầu (cm)</label>
              <input
                type="number"
                step="0.1"
                placeholder="VD: 41.2"
                value={head}
                onChange={(e) => setHead(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 bg-gray-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#8eb068]"
            >
              Lưu chỉ số
            </button>
          </div>
        </form>
      )}

      {/* So sánh tăng trưởng thực tế với chuẩn WHO theo tháng tuổi */}
      {latest && whoStd && (
        <div className="bg-white rounded-3xl p-4 border border-purple-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-800">So sánh với chuẩn WHO</h3>
              <p className="text-[11px] text-purple-600 font-medium">
                Tuổi thực tế: {calculateAge(baby?.birthDate)}
              </p>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700">
              Mốc {whoStd.m} tháng
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {latest.weight && (() => {
              const diff = (latest.weight - whoStd.w).toFixed(1);
              const pct = Math.round((latest.weight / whoStd.w) * 100);
              const isOk = pct >= 85 && pct <= 115;
              return (
                <div className="bg-emerald-50/70 rounded-2xl p-3 border border-emerald-100">
                  <div className="text-[11px] text-gray-500 font-medium">Cân nặng vs Chuẩn</div>
                  <div className="text-base font-extrabold text-gray-800 mt-0.5">
                    {latest.weight} kg <span className="text-xs font-normal text-gray-400">/ {whoStd.w} kg</span>
                  </div>
                  <div className={`text-[11px] font-bold mt-1 ${isOk ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {diff >= 0 ? `+${diff}` : diff} kg ({pct}% chuẩn)
                  </div>
                </div>
              );
            })()}

            {latest.height && (() => {
              const diff = (latest.height - whoStd.h).toFixed(1);
              const pct = Math.round((latest.height / whoStd.h) * 100);
              const isOk = pct >= 92 && pct <= 108;
              return (
                <div className="bg-sky-50/70 rounded-2xl p-3 border border-sky-100">
                  <div className="text-[11px] text-gray-500 font-medium">Chiều cao vs Chuẩn</div>
                  <div className="text-base font-extrabold text-gray-800 mt-0.5">
                    {latest.height} cm <span className="text-xs font-normal text-gray-400">/ {whoStd.h} cm</span>
                  </div>
                  <div className={`text-[11px] font-bold mt-1 ${isOk ? 'text-sky-600' : 'text-amber-600'}`}>
                    {diff >= 0 ? `+${diff}` : diff} cm ({pct}% chuẩn)
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Bảng chuẩn WHO Trẻ 1 tuổi theo hình mẫu */}
      <div className="bg-gradient-to-b from-amber-50/80 to-orange-50/50 rounded-3xl p-4 border border-amber-200/70 shadow-xs space-y-3">
        <div className="text-center">
          <div className="text-xs font-extrabold text-amber-800 tracking-wide uppercase">
            Chiều cao cân nặng chuẩn
          </div>
          <div className="inline-block mt-1 px-4 py-0.5 rounded-full bg-amber-400 text-white text-[11px] font-bold shadow-xs">
            CỦA TRẺ 1 TUỔI
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Bé trai */}
          <div className="bg-white/90 rounded-2xl p-2.5 border border-sky-200 flex flex-col items-center">
            <span className="px-3 py-0.5 rounded-full bg-sky-500 text-white text-[11px] font-bold mb-2">
              BÉ TRAI
            </span>
            <div className="flex items-stretch gap-2 w-full">
              {/* Thước đo */}
              <div className="flex flex-col justify-between text-[8px] font-bold text-sky-500 border-l-2 border-sky-300 pl-1 py-0.5 select-none">
                <span>90</span>
                <span>80</span>
                <span>70</span>
                <span>60</span>
                <span>50</span>
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="bg-sky-50 rounded-xl p-2 text-center border border-sky-100">
                  <div className="text-[10px] font-bold text-sky-700">👦 CHIỀU CAO</div>
                  <div className="text-base font-extrabold text-sky-900">75,7 <span className="text-[10px] font-semibold">cm</span></div>
                </div>
                <div className="bg-sky-50 rounded-xl p-2 text-center border border-sky-100">
                  <div className="text-[10px] font-bold text-sky-700">⚖️ CÂN NẶNG</div>
                  <div className="text-base font-extrabold text-sky-900">9,6 <span className="text-[10px] font-semibold">kg</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Bé gái */}
          <div className="bg-white/90 rounded-2xl p-2.5 border border-pink-200 flex flex-col items-center">
            <span className="px-3 py-0.5 rounded-full bg-pink-500 text-white text-[11px] font-bold mb-2">
              BÉ GÁI
            </span>
            <div className="flex items-stretch gap-2 w-full">
              {/* Thước đo */}
              <div className="flex flex-col justify-between text-[8px] font-bold text-pink-500 border-l-2 border-pink-300 pl-1 py-0.5 select-none">
                <span>90</span>
                <span>80</span>
                <span>70</span>
                <span>60</span>
                <span>50</span>
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="bg-pink-50 rounded-xl p-2 text-center border border-pink-100">
                  <div className="text-[10px] font-bold text-pink-700">👧 CHIỀU CAO</div>
                  <div className="text-base font-extrabold text-pink-900">74,1 <span className="text-[10px] font-semibold">cm</span></div>
                </div>
                <div className="bg-pink-50 rounded-xl p-2 text-center border border-pink-100">
                  <div className="text-[10px] font-bold text-pink-700">⚖️ CÂN NẶNG</div>
                  <div className="text-base font-extrabold text-pink-900">9,2 <span className="text-[10px] font-semibold">kg</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[10px] text-center text-gray-500 italic">
          * Số liệu mang tính chất tham khảo theo khuyến nghị của Tổ chức Y tế Thế giới (WHO)
        </p>
      </div>

      {/* Growth Chart */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-800">Biểu đồ phát triển</h3>
          <div className="flex bg-gray-100 rounded-lg p-0.5 text-[11px] font-semibold">
            {[
              { id: 'weight', label: 'Cân nặng' },
              { id: 'height', label: 'Chiều cao' },
              { id: 'head', label: 'Vòng đầu' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMetric(m.id)}
                className={`px-2.5 py-1 rounded-md ${
                  metric === m.id ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="text-center py-8 text-xs text-gray-400">Chưa có dữ liệu cho chỉ số này</div>
        ) : (
          <svg viewBox="0 0 300 130" className="w-full h-36 overflow-visible">
            <polyline
              fill="none"
              stroke="#8eb068"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
            {chartData.map((r, i) => {
              const x = chartData.length === 1 ? 150 : (i / (chartData.length - 1)) * 280 + 10;
              const y = 110 - ((r[metric] - minVal) / range) * 90;
              return (
                <g key={r.id}>
                  <circle cx={x} cy={y} r="4.5" fill="#fff" stroke="#8eb068" strokeWidth="2.5" />
                  <text x={x} y={y - 10} textAnchor="middle" fontSize="9" fill="#374151" fontWeight="bold">
                    {r[metric]}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* History list */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-gray-700">Lịch sử đo</h3>
        {[...sorted].reverse().map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-xl p-3 border border-gray-100 flex items-center justify-between text-xs"
          >
            <div>
              <div className="font-bold text-gray-800">
                {new Date(r.date).toLocaleDateString('vi-VN')}
              </div>
              <div className="text-gray-500 mt-0.5">
                {r.weight ? `${r.weight} kg` : ''} {r.height ? `• ${r.height} cm` : ''}{' '}
                {r.head ? `• Đầu ${r.head} cm` : ''}
              </div>
            </div>
            <button
              onClick={() => onDeleteRecord(r.id)}
              className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg"
              aria-label="Xóa"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

