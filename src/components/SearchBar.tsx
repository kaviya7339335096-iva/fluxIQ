import React, { useState } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSearch(query);
    }
  };

  const handleClear = () => {
    setQuery("");
    onSearch("");
  };

  return (
    <div className="w-full max-w-7xl relative group">
      <div className="flex items-center bg-zinc-900/70 backdrop-blur-md border border-zinc-800 rounded-[2rem] px-8 py-7 focus-within:border-amber-500/50 transition-all duration-300 shadow-2xl">
        
        <Search className="w-7 h-7 text-zinc-400 mr-5 group-focus-within:text-amber-500 transition-colors" />

        <input
          type="text"
          placeholder="Search skills, courses, analytics..."
          className="w-full bg-transparent outline-none text-white placeholder-zinc-500 text-xl font-medium"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            // Optionally live search
            // onSearch(e.target.value);
          }}
          onKeyDown={handleKeyDown}
        />

        {query && (
          <button
            onClick={handleClear}
            className="text-zinc-400 hover:text-white ml-2 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
