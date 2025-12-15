// app/(website)/users/components/UserSearchBar.tsx
'use client';

import { useRef, useEffect, forwardRef } from 'react';
import { Search, User, Loader2 } from 'lucide-react';
import { Suggestion } from '../types';

interface UserSearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  suggestions: Suggestion[];
  showSuggestions: boolean;
  setShowSuggestions: (show: boolean) => void;
  loadingSuggestions: boolean;
  onSearch: () => void;
  onSuggestionClick: (suggestion: Suggestion) => void;
}

const UserSearchBar = forwardRef<HTMLInputElement, UserSearchBarProps>(
  (
    {
      searchQuery,
      setSearchQuery,
      suggestions,
      showSuggestions,
      setShowSuggestions,
      loadingSuggestions,
      onSearch,
      onSuggestionClick,
    },
    ref
  ) => {
    const suggestionRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Close suggestions when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          suggestionRef.current &&
          !suggestionRef.current.contains(event.target as Node) &&
          inputRef.current &&
          !inputRef.current.contains(event.target as Node)
        ) {
          setShowSuggestions(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [setShowSuggestions]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        onSearch();
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    };

    return (
      <div className="relative flex-1 min-w-[300px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none z-10" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0 && searchQuery.trim().length >= 2) {
              setShowSuggestions(true);
            }
          }}
          placeholder="Search users by name, email, phone, or code..."
          className="w-full h-10 pl-10 pr-4 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 text-black relative z-0"
          autoComplete="off"
        />

        {/* Suggestions Dropdown */}
        {showSuggestions && (
          <div
            ref={suggestionRef}
            className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto"
          >
            {loadingSuggestions ? (
              <div className="px-4 py-3 text-sm text-gray-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                กำลังค้นหา...
              </div>
            ) : suggestions.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">ไม่พบผลลัพธ์</div>
            ) : (
              suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  onClick={() => onSuggestionClick(suggestion)}
                  className="px-4 py-3 hover:bg-orange-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 text-sm truncate">
                        {suggestion.fullName}
                      </div>
                      <div className="text-xs text-gray-500 truncate">{suggestion.email}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {suggestion.phoneNumber} • {suggestion.registerCode}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  }
);

UserSearchBar.displayName = 'UserSearchBar';

export default UserSearchBar;
