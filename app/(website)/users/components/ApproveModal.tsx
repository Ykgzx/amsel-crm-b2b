// app/(website)/users/components/ApproveModal.tsx
'use client';

import { useRef, useEffect, useMemo } from 'react';
import { Loader2, Search, Store, UserCheck, Check } from 'lucide-react';
import { User, Pharmacy, Role } from '../types';

interface ApproveModalProps {
  show: boolean;
  onClose: () => void;
  selectedUser: User | null;
  pharmacies: Pharmacy[];
  availableRoles: Role[];
  selectedPharmacyId: string;
  setSelectedPharmacyId: (id: string) => void;
  selectedRoles: string[];
  onRoleChange: (roleName: string) => void;
  pharmacySearch: string;
  setPharmacySearch: (search: string) => void;
  loadingPharmacies: boolean;
  loadingRoles: boolean;
  approving: boolean;
  onConfirm: () => void;
}

const roleDetails: Record<string, { label: string; permissions: string[] }> = {
  'Customer.Viewer': {
    label: 'Viewer (ดูได้อย่างเดียว)',
    permissions: ['ดูรายการสั่งซื้อ (PO)'],
  },
  'Customer.Maker': {
    label: 'Maker (สร้างและแก้ไข)',
    permissions: ['ดูรายการสั่งซื้อ', 'สร้าง PO ใหม่', 'แก้ไข PO ที่ยังไม่ส่ง'],
  },
  'Customer.Approver': {
    label: 'Approver (ผู้อนุมัติ)',
    permissions: ['ดูรายการสั่งซื้อ', 'อนุมัติ PO ที่รออนุมัติ'],
  },
};

export default function ApproveModal({
  show,
  onClose,
  selectedUser,
  pharmacies,
  availableRoles,
  selectedPharmacyId,
  setSelectedPharmacyId,
  selectedRoles,
  onRoleChange,
  pharmacySearch,
  setPharmacySearch,
  loadingPharmacies,
  loadingRoles,
  approving,
  onConfirm,
}: ApproveModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (show) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [show, onClose]);

  useEffect(() => {
    if (show) setPharmacySearch('');
  }, [show, setPharmacySearch]);

  const filteredPharmacies = useMemo(() => {
    if (!pharmacySearch.trim()) return pharmacies;
    const query = pharmacySearch.toLowerCase();
    return pharmacies.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.custCode.toLowerCase().includes(query) ||
        p.province.toLowerCase().includes(query) ||
        (p.amphur?.toLowerCase().includes(query) ?? false)
    );
  }, [pharmacies, pharmacySearch]);

  if (!show || !selectedUser) return null;

  const selectedPharmacy = pharmacies.find((p) => p.id.toString() === selectedPharmacyId);
  const isConfirmDisabled = approving || !selectedPharmacyId || selectedRoles.length === 0;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-orange-500" />
            อนุมัติผู้ใช้งาน
          </h2>
          <p className="text-sm text-gray-600 mt-1">กำหนดร้านยาและสิทธิ์การใช้งาน</p>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* ข้อมูลผู้ใช้ */}
          <div className="bg-gray-50 rounded-lg p-4 text-sm">
            <h3 className="font-semibold mb-3">ข้อมูลผู้ใช้</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-gray-600">ชื่อ-นามสกุล:</span>
                <p className="font-medium">{selectedUser.fullName}</p>
              </div>
              <div>
                <span className="text-gray-600">รหัสลงทะเบียน:</span>
                <p className="font-medium">{selectedUser.registerCode}</p>
              </div>
              {selectedUser.pharmacy && (
                <div className="col-span-2">
                  <span className="text-gray-600">ร้านยาที่กรอก:</span>
                  <p>{selectedUser.pharmacy}</p>
                </div>
              )}
            </div>
          </div>

          {/* เลือกร้านยา */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <Store className="w-4 h-4 inline mr-1 text-orange-500" />
              ร้านยา <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={pharmacySearch}
                onChange={(e) => setPharmacySearch(e.target.value)}
                placeholder="ค้นหาร้านยา รหัส จังหวัด..."
                className="w-full pl-9 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                autoFocus
              />
            </div>

            <div className="mt-3 max-h-48 overflow-y-auto border rounded-lg bg-gray-50">
              {loadingPharmacies ? (
                <div className="p-4 text-center text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                  กำลังโหลด...
                </div>
              ) : filteredPharmacies.length === 0 ? (
                <p className="p-8 text-center text-gray-500">ไม่พบร้านยา</p>
              ) : (
                filteredPharmacies.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPharmacyId(p.id.toString())}
                    className={`w-full text-left px-4 py-3 hover:bg-orange-50 transition ${
                      selectedPharmacyId === p.id.toString()
                        ? 'bg-orange-100 border-l-4 border-orange-500'
                        : ''
                    }`}
                  >
                    <div className="font-medium">[{p.custCode}] {p.name}</div>
                    <div className="text-xs text-gray-600">
                      {p.province} / {p.amphur || '-'} • {p.tel || '-'}
                    </div>
                  </button>
                ))
              )}
            </div>

            {selectedPharmacy && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-sm">
                <strong className="flex items-center gap-1 text-green-800">
                  <Store className="w-4 h-4" /> ร้านยาที่เลือก
                </strong>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>รหัส: {selectedPharmacy.custCode}</div>
                  <div>ชื่อ: {selectedPharmacy.name}</div>
                  <div>จังหวัด: {selectedPharmacy.province}</div>
                  <div>อำเภอ: {selectedPharmacy.amphur}</div>
                </div>
              </div>
            )}
          </div>

          {/* สิทธิ์การใช้งาน */}
          <div>
            <label className="block text-sm font-medium mb-3">
              สิทธิ์การใช้งาน <span className="text-red-500">*</span>
            </label>
            {loadingRoles ? (
              <div className="text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                กำลังโหลด...
              </div>
            ) : (
              <div className="space-y-3">
                {availableRoles.map((role) => {
                  const detail = roleDetails[role.name];
                  const isChecked = selectedRoles.includes(role.name);
                  if (!detail) return null;

                  return (
                    <label
                      key={role.name}
                      className={`flex gap-3 p-4 rounded-lg border-2 cursor-pointer transition ${
                        isChecked
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onRoleChange(role.name)}
                        className="w-5 h-5 mt-0.5 text-orange-500 rounded focus:ring-orange-500"
                      />
                      <div className="flex-1">
                        <div className="font-semibold flex items-center gap-2">
                          {detail.label}
                          {isChecked && <Check className="w-4 h-4 text-orange-600" />}
                        </div>
                        <ul className="mt-2 text-sm text-gray-600 list-disc list-inside space-y-0.5">
                          {detail.permissions.map((perm) => (
                            <li key={perm}>{perm}</li>
                          ))}
                        </ul>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex gap-3">
          <button
            onClick={onConfirm}
            disabled={isConfirmDisabled}
            className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
          >
            {approving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                กำลังอนุมัติ...
              </>
            ) : (
              'ยืนยันการอนุมัติ'
            )}
          </button>
          <button
            onClick={onClose}
            disabled={approving}
            className="flex-1 bg-white hover:bg-gray-100 text-gray-800 py-3 rounded-lg font-semibold border border-gray-300 transition"
          >
            ยกเลิก
          </button>
        </div>
      </div>
    </div>
  );
}