import { CategoryCard } from "@/components/CategoryCard";
import { useContent } from "@/contexts/ContentContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserMenu } from "@/components/UserMenu";
import { SearchBar } from "@/components/SearchBar";
import { GraduationCap, TrendingUp } from "lucide-react";
import { useState, useMemo } from "react";

const Home = () => {
  const { data } = useContent();
  const [searchQuery, setSearchQuery] = useState("");

  // Custom display order - main categories first, then secondary
  const mainCategories = ['cours', 'evaluations', 'vie-personnelle'];
  const secondaryCategories = ['test-connaissances', 'bonus'];

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return data.categories;
    
    const query = searchQuery.toLowerCase();
    return data.categories.filter((category) =>
      category.title.toLowerCase().includes(query) ||
      category.subtitle?.toLowerCase().includes(query) ||
      category.subElements.some((sub) =>
        sub.title.toLowerCase().includes(query) ||
        sub.description.toLowerCase().includes(query)
      )
    );
  }, [data.categories, searchQuery]);

  const mainCategoriesFiltered = filteredCategories.filter(c => mainCategories.includes(c.id))
    .sort((a, b) => mainCategories.indexOf(a.id) - mainCategories.indexOf(b.id));
  
  const secondaryCategoriesFiltered = filteredCategories.filter(c => secondaryCategories.includes(c.id))
    .sort((a, b) => secondaryCategories.indexOf(a.id) - secondaryCategories.indexOf(b.id));

  return (
    <div className="min-h-screen bg-gradient-background">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="absolute top-4 right-4 flex gap-2 z-50">
          <UserMenu />
          <ThemeToggle />
        </div>
        
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <GraduationCap className="h-12 w-12 text-primary animate-pulse" />
              <TrendingUp className="h-5 w-5 text-accent absolute -bottom-1 -right-1" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Plateforme d'aide à l'apprentissage
            </h1>
          </div>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Apprenez à gérer vos cours, vos évaluations et votre vie afin de garantir le succès dans vos études.
            
          </p>
          
          <SearchBar 
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un conseil, une stratégie, une astuce..."
          />
        </div>

        {filteredCategories.length > 0 ? (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Main categories - 3 columns */}
            {mainCategoriesFiltered.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mainCategoriesFiltered.map((category, index) => (
                  <div 
                    key={category.id}
                    className="animate-scale-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <CategoryCard category={category} />
                  </div>
                ))}
              </div>
            )}
            
            {/* Secondary categories - 2 columns centered */}
            {secondaryCategoriesFiltered.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                {secondaryCategoriesFiltered.map((category, index) => (
                  <div 
                    key={category.id}
                    className="animate-scale-in"
                    style={{ animationDelay: `${(mainCategoriesFiltered.length + index) * 0.1}s` }}
                  >
                    <CategoryCard category={category} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16 animate-fade-in">
            <p className="text-xl text-muted-foreground">
              Aucun résultat trouvé pour "{searchQuery}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
