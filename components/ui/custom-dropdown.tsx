"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

interface DropdownOption {
  label: string;
  value: string | number;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value?: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  className?: string;
  label: string;
}

export default function CustomDropdown({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  className = "",
  label,
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Normalize values before comparing
  const selectedOption = options.find(
    (option) => String(option.value) === String(value ?? ""),
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col items-start gap-2 w-full">
      <label className="text-sm font-medium text-blue-300">{label}</label>
      <div ref={dropdownRef} className={`relative w-full ${className}`}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex w-full items-center justify-between rounded-lg border border-gray-800 bg-[#131620] px-4 py-3 text-sm text-gray-100 outline-none transition hover:border-gray-400 focus:ring-2 focus:ring-blue-900"
        >
          <span>{selectedOption ? selectedOption.label : placeholder}</span>

          <ChevronDown
            size={18}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            className="absolute left-0 top-full z-50 mt-2 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-800 bg-[#131620] p-1 text-gray-100 shadow-lg"
          >
            {options.map((option) => {
              const isSelected = String(option.value) === String(value ?? "");

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm transition duration-200 hover:bg-blue-500/20 hover:text-blue-400 ${
                    isSelected
                      ? "bg-blue-600 font-medium text-white"
                      : "text-gray-100"
                  }`}
                >
                  {option.label}

                  {isSelected && <Check size={16} />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
