import React, { useState } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { ACTIVITY_TYPES, ACTIVITY_ORDER } from '../data/models';
import ActivityIcon from './ActivityIcon';

export default function RemindersTab({ reminders, onAddReminder, onToggleReminder, onDeleteReminder }) {
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('bottle');
  const [title, setTitle] = useState('');
  const [intervalHours, setIntervalHours] = useState(3);
  const [time, setTime] = useState('08:00');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddReminder({
      type,
      title: title.trim() || `Nhắc ${ACTIVITY_TYPES[type].label.toLowerCase()}`,
      intervalHours: Number(intervalHours) || 3,
      time,
      enabled: true,
    });
    setTitle('');
    setShowForm(false);
  };

  return (
    <div className="p-4 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">Nhắc nhở chăm sóc</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-3.5 py-2 rounded-xl bg-[#8eb068] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
        >
          <Plus size={16} /> Thêm nhắc nhở
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-sm space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Loại hoạt động</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
            >
              {ACTIVITY_ORDER.map((id) => (
                <option key={id} value={id}>
                  {ACTIVITY_TYPES[id].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Tiêu đề nhắc nhở</label>
            <input
              type="text"
              placeholder="VD: Cữ sữa tiếp theo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Lặp lại mỗi (giờ)</label>
              <input
                type="number"
                min="1"
                max="24"
                value={intervalHours}
                onChange={(e) => setIntervalHours(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Giờ bắt đầu</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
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
              Lưu nhắc nhở
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {reminders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <Bell size={28} className="mx-auto text-gray-300 mb-2" />
            <div className="text-sm font-semibold text-gray-600">Chưa có nhắc nhở nào</div>
          </div>
        ) : (
          reminders.map((rem) => {
            const meta = ACTIVITY_TYPES[rem.type] || ACTIVITY_TYPES.note;
            return (
              <div
                key={rem.id}
                className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: meta.color }}
                  >
                    <ActivityIcon type={rem.type} size={18} />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-gray-800">{rem.title}</div>
                    <div className="text-xs text-gray-500">
                      Mỗi {rem.intervalHours} giờ • Bắt đầu {rem.time}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleReminder(rem.id)}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                      rem.enabled ? 'bg-[#8eb068]' : 'bg-gray-300'
                    }`}
                    aria-label="Bật/tắt nhắc nhở"
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        rem.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => onDeleteReminder(rem.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500"
                    aria-label="Xóa"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

