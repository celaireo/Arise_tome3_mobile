import { Card } from "@/components/ui/card";
import { Category } from "@/types/content";
import { useNavigate } from "react-router-dom";
import { BookOpen, ClipboardCheck, Heart, Gift, Brain } from "lucide-react";

interface CategoryCardProps {
  category: Category;
}

const iconMap = {
  cours: BookOpen,
  evaluations: ClipboardCheck,
  "vie-personnelle": Heart,
  bonus: Brain,
  "test-connaissances": Gift,
};

const colorMap = {
  orange: "bg-gradient-orange",
  violet: "bg-gradient-violet",
  green: "bg-gradient-green",
  blue: "bg-gradient-blue",
  red: "bg-gradient-red",
  primary: "bg-gradient-primary",
  secondary: "bg-gradient-secondary",
  accent: "bg-gradient-accent",
  success: "bg-gradient-success",
  bonus: "bg-gradient-bonus",
};

export const CategoryCard = ({ category }: CategoryCardProps) => {
  const navigate = useNavigate();
  const Icon = iconMap[category.id as keyof typeof iconMap];

  return (
    <Card
      onClick={() => navigate(`/category/${category.id}`)}
      className={`${colorMap[category.color]} cursor-pointer transition-all duration-500 hover:scale-[1.03] hover:shadow-glow-lg p-6 text-white border-0 overflow-hidden relative group min-h-[200px] flex items-center justify-center`}
    >
      {/* Animated background overlay */}
      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-500" />
      
      <div className="relative flex flex-col items-center text-center space-y-3">
        {Icon && (
          <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
            <Icon className="h-10 w-10" />
          </div>
        )}
        <div>
          <h2 className="text-xl font-bold mb-1">{category.title}</h2>
          {category.subtitle && (
           <p className="text-white/90 text-xs">{category.subtitle}</p>
          )}  
        </div>
        <div className="flex items-center gap-2 text-xs text-white/80 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
          <span className="font-semibold">{category.subElements.length}</span>
          <span>éléments</span>
        </div>
      </div>
    </Card>
  );
};
