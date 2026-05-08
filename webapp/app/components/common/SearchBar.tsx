"use client";

import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search customers...",
}: SearchBarProps) {
  return (
    <div className="px-3 py-2">
      <div className="flex items-center gap-3 rounded-lg bg-wa-panel-header px-3 py-2 ring-1 ring-transparent focus-within:ring-wa-accent/40">
        <Search className="h-4 w-4 text-wa-text-secondary" />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-wa-text placeholder:text-wa-text-secondary focus:outline-none"
        />
      </div>
    </div>
  );
}
