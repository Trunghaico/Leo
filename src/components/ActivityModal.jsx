import React, { useState, useEffect } from 'react';
import { X, Play, Square, Trash2, Clock } from 'lucide-react';
import { ACTIVITY_TYPES } from '../data/models';
import ActivityIcon from './ActivityIcon';

function toLocalInput(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ActivityModal({ isOpen, onClose, onSave, onDelete, initialActivity, defaultType }) {
  const rawType = initialActivity?.type || defaultType || 'bottle';
  const type = rawType === 'breastfeed' ? 'bottle' : rawType;
  const meta = ACTIVITY_TYPES[type] || ACTIVITY_TYPES.bottle;

  const [startTime, setStartTime] = useState(toLocalInput(Date.now()));
  const [endTime, setEndTime] = useState(toLocalInput(Date.now()));
  const [isRunning, setIsRunning] = useState(false);
  const [side, setSide] = useState('left');
  const [amount, setAmount] = useState(120);
  const [bottleType, setBottleType] = useState('formula');
  const [diaperType, setDiaperType] = useState('wet');
  const [foodName, setFoodName] = useState('');
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [temperature, setTemperature] = useState('36.8');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialActivity) {
      setStartTime(toLocalInput(initialActivity.startTime));
      setEndTime(initialActivity.endTime ? toLocalInput(initialActivity.endTime) : toLocalInput(Date.now()));
      setIsRunning(!!initialActivity.isRunning);
      setSide(initialActivity.side || 'left');
      setAmount(initialActivity.amount ?? 120);
      setBottleType(initialActivity.bottleType || 'formula');
      setDiaperType(initialActivity.diaperType || 'wet');
      setFoodName(initialActivity.foodName || '');
      setMedicineName(initialActivity.medicineName || '');
      setDosage(initialActivity.dosage || '');
      setTemperature(initialActivity.temperature || '36.8');
      setNotes(initialActivity.notes || '');
    } else {
      const now = Date.now();
      setStartTime(toLocalInput(now));
      setEndTime(toLocalInput(now));
      setIsRunning(false);
      setSide('left');
      setAmount(120);
      setBottleType('formula');
      setDiaperType('wet');
      setFoodName('');
      setMedicineName('');
      setDosage('');
      setTemperature('36.8');
      setNotes('');
    }
  }, [isOpen, initialActivity, defaultType]);

  if (!isOpen) return null;

  const handleSubmit = (e, startTimerNow = false) => {
    e.preventDefault();
    const startTs = new Date(startTime).getTime();
    const endTs = startTimerNow ? null : isRunning ? null : new Date(endTime).getTime();

    onSave({
      ...(initialActivity || {}),
      type,
      startTime: startTs,
      endTime: endTs,
      isRunning: startTimerNow ? true : isRunning,
      side: meta.hasSide ? side : undefined,
      amount: meta.hasAmount || type === 'solid' ? Number(amount) || 0 : undefined,
      bottleType: type === 'bottle' ? bottleType : undefined,
      diaperType: type === 'diaper' ? diaperType : undefined,
      foodName: type === 'solid' ? foodName : undefined,
      medicineName: type === 'medicine' ? medicineName : undefined,
      dosage: type === 'medicine' ? dosage : undefined,
      temperature: type === 'temperature' ? temperature : undefined,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 text-white"
          style={{ backgroundColor: meta.color }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <ActivityIcon type={type} size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">{meta.label}</h3>
              <p className="text-xs text-white/85">
                {initialActivity ? 'Chỉnh sửa hoạt động' : 'Thêm hoạt động mới'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={(e) => handleSubmit(e, false)} className="p-5 space-y-4 overflow-y-auto text-base">
          {/* Timer quick start for new timer activities */}
          {meta.hasTimer && !initialActivity && (
            <button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-transform"
              style={{ backgroundColor: meta.color }}
            >
              <Play size={18} fill="currentColor" />
              Bắt đầu bấm giờ ngay
            </button>
          )}

          {/* Time inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 flex items-center gap-1">
                <Clock size={12} /> Bắt đầu
              </label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            {meta.hasTimer && !isRunning && (
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 flex items-center gap-1">
                  <Square size={12} /> Kết thúc
                </label>
                <input
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Side selector */}
          {meta.hasSide && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Bên</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'left', label: 'Trái' },
                  { id: 'right', label: 'Phải' },
                  { id: 'both', label: 'Cả hai' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSide(opt.id)}
                    className={`py-2 rounded-xl text-sm font-medium border transition-colors ${
                      side === opt.id
                        ? 'border-transparent text-white'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                    style={side === opt.id ? { backgroundColor: meta.color } : {}}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bottle type */}
          {type === 'bottle' && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Loại sữa</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'breastmilk', label: 'Sữa mẹ' },
                  { id: 'formula', label: 'Sữa công thức' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBottleType(opt.id)}
                    className={`py-2 rounded-xl text-sm font-medium border transition-colors ${
                      bottleType === opt.id
                        ? 'border-transparent text-white'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                    style={
                      bottleType === opt.id
                        ? { backgroundColor: opt.id === 'breastmilk' ? '#d83a7c' : '#16a34a' }
                        : {}
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Amount (ml / g) */}
          {(meta.hasAmount || type === 'solid') && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                Lượng ({type === 'solid' ? 'gram' : 'ml'})
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-28 px-3 py-2 border border-gray-200 rounded-xl text-base font-bold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex gap-1.5 flex-wrap">
                  {[60, 90, 120, 150, 180].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAmount(v)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Diaper type */}
          {type === 'diaper' && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Tình trạng tã</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'wet', label: '💧 Ướt' },
                  { id: 'dirty', label: '💩 Ị' },
                  { id: 'both', label: '💧💩 Cả hai' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDiaperType(opt.id)}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                      diaperType === opt.id
                        ? 'border-transparent text-white'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                    style={diaperType === opt.id ? { backgroundColor: meta.color } : {}}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Solid food name */}
          {type === 'solid' && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Tên món ăn dặm</label>
              <input
                type="text"
                placeholder="VD: Cháo bí đỏ, Bột ăn dặm..."
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          {/* Medicine */}
          {type === 'medicine' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Tên thuốc / Vitamin</label>
                <input
                  type="text"
                  placeholder="VD: Vitamin D3"
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Liều lượng</label>
                <input
                  type="text"
                  placeholder="VD: 1 giọt, 5ml"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}

          {/* Temperature */}
          {type === 'temperature' && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Nhiệt độ (°C)</label>
              <input
                type="number"
                step="0.1"
                min="34"
                max="43"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-base font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Ghi chú</label>
            <textarea
              rows={2}
              placeholder="Thêm ghi chú về bé..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2">
            {initialActivity && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialActivity.id);
                  onClose();
                }}
                className="p-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                title="Xóa hoạt động"
              >
                <Trash2 size={18} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-white font-semibold text-sm shadow-sm"
              style={{ backgroundColor: meta.color }}
            >
              Lưu lại
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

