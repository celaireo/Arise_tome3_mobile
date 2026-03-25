import { useParams, useNavigate } from "react-router-dom";
import { useContent } from "@/contexts/ContentContext";
import { SubElementCard } from "@/components/SubElementCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const CategoryView = () => {
  const { categoryId } = useParams();
  const { data } = useContent();
  const navigate = useNavigate();

  const category = data.categories.find((cat) => cat.id === categoryId);

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Catégorie non trouvée</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Button
          onClick={() => navigate("/")}
          variant="ghost"
          className="mb-8 gap-2 hover:gap-3 transition-all duration-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l'accueil
        </Button>

        <div className="mb-12 animate-fade-in text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-3">
            {category.title}
          </h1>
          {category.subtitle && (
            <p className="text-lg md:text-xl text-muted-foreground">{category.subtitle}</p>
          )}
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
            <span className="text-sm font-medium text-primary">
              {category.subElements.length} éléments disponibles
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {category.subElements.map((subElement, index) => (
            <div
              key={subElement.id}
              className="animate-scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <SubElementCard
                subElement={subElement}
                categoryId={category.id}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryView;
