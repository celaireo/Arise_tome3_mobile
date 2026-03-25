import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SubElement } from "@/types/content";
import { useNavigate } from "react-router-dom";
import { YouTubeEmbed } from "./YouTubeEmbed";

interface SubElementCardProps {
  subElement: SubElement;
  categoryId: string;
}

const bgColorVariants = [
  "bg-primary/5 hover:bg-primary/10 border-primary/20",
  "bg-secondary/5 hover:bg-secondary/10 border-secondary/20",
  "bg-accent/5 hover:bg-accent/10 border-accent/20",
  "bg-success/5 hover:bg-success/10 border-success/20",
];

export const SubElementCard = ({ subElement, categoryId }: SubElementCardProps) => {
  const navigate = useNavigate();
  
  // Use a hash of the element ID to consistently assign colors
  const colorIndex = Math.abs(subElement.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % bgColorVariants.length;
  const bgColor = bgColorVariants[colorIndex];

  return (
    <Card
      onClick={() => navigate(`/category/${categoryId}/element/${subElement.id}`)}
      className={`cursor-pointer transition-all duration-500 hover:shadow-xl hover:-translate-y-2 hover:scale-[1.02] p-6 border-2 group backdrop-blur-sm ${bgColor}`}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
          {subElement.title}
        </h3>
        <Badge 
          variant={subElement.phase === "Avant" ? "secondary" : "default"}
          className={`transition-transform duration-300 group-hover:scale-110 ${
            subElement.phase === "Après" ? "bg-success text-success-foreground" : ""
          }`}
        >
          {subElement.phase}
        </Badge>
      </div>
      <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
        {subElement.description}
      </p>
      {subElement.youtubeLink && (
        <div onClick={(e) => e.stopPropagation()} className="rounded-lg overflow-hidden border-2 border-border group-hover:border-primary transition-colors duration-300">
          <YouTubeEmbed url={subElement.youtubeLink} />
        </div>
      )}
    </Card>
  );
};
