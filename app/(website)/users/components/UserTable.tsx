// app/(website)/users/components/UserTable.tsx
'use client';

import { User as UserIcon, Check, X, Eye, Edit } from 'lucide-react';
import { User } from '../types';

interface UserTableProps {
  users: User[];
  onApproveClick: (user: User) => void;
}

export default function UserTable({ users, onApproveClick }: UserTableProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase font-medium text-xs">
            <tr>
              <th className="px-4 py-3 text-left">
                <input type="checkbox" className="rounded border-gray-400" />
              </th>
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Full Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Phone Number</th>
              <th className="px-4 py-3 text-left">Pharmacy</th>
              <th className="px-4 py-3 text-left">Roles</th>
              <th className="px-4 py-3 text-center">Registration Code</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-gray-500 font-medium">
                  ไม่พบผลการค้นหา
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-orange-50/30 transition h-16">
                  <td className="px-4 py-3">
                    <input type="checkbox" className="rounded border-gray-400" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-200 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-gray-500" />
                      </div>
                      <span className="font-medium text-gray-900">{user.fullName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{user.fullName}</td>
                  <td className="px-4 py-3 text-gray-600">{user.email}</td>
                  <td className="px-4 py-3 text-gray-700">{user.phoneNumber}</td>
                  <td className="px-4 py-3 text-gray-600">{user.pharmacy || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {user.roles && user.roles.length > 0 ? (
                        user.roles.map((role, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs"
                          >
                            {role.replace('Customer.', '')}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center font-medium text-gray-700">
                    {user.registerCode}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        user.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : user.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : user.status === 'INACTIVE'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {user.status === 'PENDING'
                        ? 'Pending'
                        : user.status === 'ACTIVE'
                        ? 'Active'
                        : user.status === 'INACTIVE'
                        ? 'Inactive'
                        : user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-sm space-x-2 flex justify-center">
                    <button
                      onClick={() => onApproveClick(user)}
                      disabled={user.status === 'ACTIVE'}
                      className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs ${
                        user.status === 'ACTIVE'
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      <Check className="w-3 h-3" /> {user.status === 'ACTIVE' ? 'Active' : 'Approve'}
                    </button>
                    <button className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs">
                      <Eye className="w-3 h-3" /> View
                    </button>
                    <button
                      disabled={user.status === 'ACTIVE'}
                      className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs ${
                        user.status === 'ACTIVE'
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-red-600 hover:bg-red-700 text-white'
                      }`}
                    >
                      <X className="w-3 h-3" /> Reject
                    </button>
                    <button className="flex items-center gap-1 px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded-md text-xs">
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
