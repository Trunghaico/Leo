import React, { useState } from 'react';
import { UserPlus, Download, Upload, Share2, Check, Trash2, FileSpreadsheet } from 'lucide-react';
import { calculateAge } from '../data/models';

export default function ProfileTab({
  babies,
  activeBabyId,
  onSelectBaby,
  onAddBaby,
  onDeleteBaby,
  onExportData,
  onImportData,
  onLinkExcel,
  linkedExcelName,
  onCopySummary,
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('girl');
  const [copied, setCopied] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddBaby({
      name: name.trim(),
      birthDate,
      gender,
      avatar: gender === 'girl' ? '👧' : '👦',
    });
    setName('');
    setBirthDate('');
    setShowAdd(false);
  };

  const handleCopy = () => {
    onCopySummary();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 pb-24 space-y-5">
      {/* Babies list */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800">Hồ sơ của bé</h2>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="px-3 py-1.5 rounded-xl bg-[#8eb068] text-white text-xs font-bold flex items-center gap-1"
          >
            <UserPlus size={14} /> Thêm bé
          </button>
        </div>

        {showAdd && (
          <form onSubmit={handleAdd} className="bg-white rounded-2xl p-4 border border-emerald-200 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Tên bé</label>
              <input
                type="text"
                placeholder="VD: Bé Sóc"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Ngày sinh</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Giới tính</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                >
                  <option value="girl">Bé gái</option>
                  <option value="boy">Bé trai</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 rounded-xl text-xs bg-gray-100 text-gray-600 font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl text-xs bg-[#8eb068] text-white font-semibold"
              >
                Lưu hồ sơ
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {babies.map((b) => {
            const isActive = b.id === activeBabyId;
            return (
              <div
                key={b.id}
                onClick={() => onSelectBaby(b.id)}
                className={`bg-white rounded-2xl p-3.5 border flex items-center justify-between cursor-pointer transition-all ${
                  isActive ? 'border-[#8eb068] ring-2 ring-[#8eb068]/20' : 'border-gray-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-amber-50 flex items-center justify-center text-2xl">
                    {b.avatar || '👶'}
                  </div>
                  <div>
                    <div className="font-bold text-gray-800 text-sm">{b.name}</div>
                    <div className="text-xs text-gray-500">
                      {b.birthDate ? calculateAge(b.birthDate) : 'Chưa cập nhật ngày sinh'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isActive && (
                    <span className="text-xs font-bold text-[#db2777] bg-pink-50 px-2.5 py-1 rounded-full">
                      Đang chọn
                    </span>
                  )}
                  {babies.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Bạn có chắc muốn xóa hồ sơ "${b.name}"?`)) {
                          onDeleteBaby(b.id);
                        }
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                      title="Xóa hồ sơ bé"
                      aria-label="Xóa hồ sơ bé"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Share & Backup */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-gray-700">Chia sẻ & Sao lưu dữ liệu</h3>
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
          <button
            onClick={handleCopy}
            className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <span className="flex items-center gap-3">
              {copied ? <Check size={18} className="text-emerald-600" /> : <Share2 size={18} className="text-sky-600" />}
              {copied ? 'Đã sao chép tóm tắt hôm nay!' : 'Chia sẻ tóm tắt chăm sóc hôm nay'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

