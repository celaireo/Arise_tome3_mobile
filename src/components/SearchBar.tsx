import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar = ({ value, onChange, placeholder = "Rechercher..." }: SearchBarProps) => {
  return (
    <div className="relative w-full max-w-2xl mx-auto animate-slide-up">
      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-6 text-lg bg-card border-2 border-border focus:border-primary transition-all duration-300 rounded-xl shadow-sm hover:shadow-md"
      />
    </div>
  );
};
