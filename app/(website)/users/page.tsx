// app/(website)/users/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Download, Plus, Loader2 } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import { User, Pharmacy, Role, Suggestion } from './types';
import { UserSearchBar, UserTable, UserPagination, ApproveModal } from './components';

export default function UsersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [users, setUsers] = useState<User[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Suggestion states
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [pharmacySearch, setPharmacySearch] = useState('');

  // Pharmacy and Role data from APIs
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [loadingPharmacies, setLoadingPharmacies] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [approving, setApproving] = useState(false);

  const currentPage = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const itemsPerPage = 10;

  // Fetch pharmacies from Prisma (EmCust)
  const fetchPharmacies = async (search?: string) => {
    setLoadingPharmacies(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      params.set('limit', '50');

      const res = await fetch(`/api/pharmacies?${params.toString()}`);
      if (res.ok) {
        const result = await res.json();
        setPharmacies(result.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch pharmacies:', err);
    } finally {
      setLoadingPharmacies(false);
    }
  };

  // Fetch roles from Firebase (only Customer.* roles)
  const fetchRoles = async () => {
    setLoadingRoles(true);
    try {
      const res = await fetch('/api/roles');
      if (res.ok) {
        const data = await res.json();
        const customerRoles = data.filter((role: Role) => role.name.startsWith('Customer.'));
        setAvailableRoles(customerRoles);
      }
    } catch (err) {
      console.error('Failed to fetch roles:', err);
    } finally {
      setLoadingRoles(false);
    }
  };

  // Fetch pharmacies and roles when modal opens
  useEffect(() => {
    if (showModal) {
      fetchPharmacies();
      fetchRoles();
    }
  }, [showModal]);

  // Debounced pharmacy search
  useEffect(() => {
    if (!showModal) return;

    const timeoutId = setTimeout(() => {
      fetchPharmacies(pharmacySearch);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [pharmacySearch, showModal]);

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          q: searchQuery.trim(),
          status: statusFilter === 'All' ? '' : statusFilter,
          page: currentPage.toString(),
          limit: itemsPerPage.toString(),
        });

        const res = await fetch(`/api/users/search?${params.toString()}`);
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.details || 'ไม่สามารถดึงข้อมูลได้');
        }

        const result = await res.json();
        setUsers(result.data || []);
        setTotalItems(result.pagination.total || 0);
        setTotalPages(result.pagination.totalPages || 1);
      } catch (err: any) {
        setError(err.message || 'ไม่สามารถดึงข้อมูลผู้ใช้ได้');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentPage, statusFilter, searchParams]);

  // Fetch suggestions as user types
  useEffect(() => {
    const fetchSuggestions = async () => {
      const trimmedQuery = searchQuery.trim();

      if (trimmedQuery.length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      setLoadingSuggestions(true);

      try {
        const params = new URLSearchParams({
          q: trimmedQuery,
          status: '',
          page: '1',
          limit: '5',
        });

        const res = await fetch(`/api/users/search?${params.toString()}`);

        if (res.ok) {
          const result = await res.json();
          const suggestionData = (result.data || []).map((user: User) => ({
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            registerCode: user.registerCode,
          }));

          setSuggestions(suggestionData);
          setShowSuggestions(suggestionData.length > 0);
        }
      } catch (err) {
        console.error('Failed to fetch suggestions:', err);
      } finally {
        setLoadingSuggestions(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (statusFilter !== 'All') params.set('status', statusFilter);
    params.set('page', '1');
    router.push(`?${params.toString()}`);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (suggestion: Suggestion) => {
    setSearchQuery(suggestion.fullName);
    setShowSuggestions(false);
    setTimeout(() => {
      const params = new URLSearchParams();
      params.set('q', suggestion.fullName);
      if (statusFilter !== 'All') params.set('status', statusFilter);
      params.set('page', '1');
      router.push(`?${params.toString()}`);
    }, 100);
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`?${params.toString()}`);
  };

  const handleApproveClick = (user: User) => {
    setSelectedUser(user);
    setSelectedPharmacyId(user.pharmacyId || '');
    setSelectedRoles(user.roles || []);
    setPharmacySearch('');
    setShowModal(true);
  };

  const handleRoleChange = (roleName: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName]
    );
  };

  const handleConfirmApprove = async () => {
    if (!selectedUser || !selectedPharmacyId || selectedRoles.length === 0) {
      alert('กรุณาเลือกร้านยาและ role อย่างน้อย 1 รายการ');
      return;
    }

    setApproving(true);
    try {
      const res = await fetch(`/api/users/${selectedUser.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pharmacyId: selectedPharmacyId,
          roles: selectedRoles,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        const errorMessage = err.error || 'Failed to approve user';
        alert(`ไม่สามารถอนุมัติผู้ใช้ได้\n\n${errorMessage}`);
        setApproving(false);
        return;
      }

      // Refresh users list
      const params = new URLSearchParams({
        q: searchQuery.trim(),
        status: statusFilter === 'All' ? '' : statusFilter,
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      });
      const usersRes = await fetch(`/api/users/search?${params.toString()}`);
      if (usersRes.ok) {
        const result = await usersRes.json();
        setUsers(result.data || []);
        setTotalItems(result.pagination.total || 0);
        setTotalPages(result.pagination.totalPages || 1);
      }

      setShowModal(false);
      alert('อนุมัติผู้ใช้สำเร็จ');
    } catch (err: any) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setApproving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <Loader2 className="animate-spin w-12 h-12 mx-auto text-orange-500" />
        <p className="mt-4 text-gray-600">กำลังโหลดข้อมูลผู้ใช้...</p>
      </div>
    );
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="p-8 max-w-full mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="text-xs text-gray-500 mb-1">Home › User Management</div>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end mb-6">
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
            <Download className="w-4 h-4" /> Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium">
            <Plus className="w-4 h-4" /> Add User
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <UserSearchBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            suggestions={suggestions}
            showSuggestions={showSuggestions}
            setShowSuggestions={setShowSuggestions}
            loadingSuggestions={loadingSuggestions}
            onSearch={handleSearch}
            onSuggestionClick={handleSuggestionClick}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-4 border border-gray-300 rounded-lg text-sm bg-white text-black"
          >
            <option value="All">Status: All</option>
            <option value="PENDING">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <button
            onClick={handleSearch}
            className="h-10 px-6 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium"
          >
            Apply
          </button>

          <div className="text-sm text-gray-600 ml-auto">
            Total: <span className="font-bold">{totalItems}</span> users
          </div>
        </div>
      </div>

      {/* Table */}
      <UserTable users={users} onApproveClick={handleApproveClick} />

      {/* Pagination */}
      <div className="bg-white rounded-b-xl border border-t-0 border-gray-200">
        <UserPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={goToPage}
        />
      </div>

      {/* Approve Modal */}
      <ApproveModal
        show={showModal}
        onClose={() => setShowModal(false)}
        selectedUser={selectedUser}
        pharmacies={pharmacies}
        availableRoles={availableRoles}
        selectedPharmacyId={selectedPharmacyId}
        setSelectedPharmacyId={setSelectedPharmacyId}
        selectedRoles={selectedRoles}
        onRoleChange={handleRoleChange}
        pharmacySearch={pharmacySearch}
        setPharmacySearch={setPharmacySearch}
        loadingPharmacies={loadingPharmacies}
        loadingRoles={loadingRoles}
        approving={approving}
        onConfirm={handleConfirmApprove}
      />
    </div>
  );
}
