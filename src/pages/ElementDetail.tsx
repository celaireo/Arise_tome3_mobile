import { useParams, useNavigate } from "react-router-dom";
import { useContent } from "@/contexts/ContentContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { EditModeToggle } from "@/components/EditModeToggle";
import { ArrowLeft, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { NotesPanel } from "@/components/NotesPanel";
import { supabase } from "@/integrations/supabase/client";
import { Quiz } from "@/components/Quiz";
import { Phase } from "@/types/content";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ElementDetail = () => {
  const { categoryId, elementId } = useParams();
  const { data, updateSubElement, isEditMode } = useContent();
  const navigate = useNavigate();

  const category = data.categories.find((cat) => cat.id === categoryId);
  const element = category?.subElements.find((el) => el.id === elementId);

  const [editedTitle, setEditedTitle] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedYoutubeLink, setEditedYoutubeLink] = useState("");
  const [editedPhase, setEditedPhase] = useState<Phase>("Avant");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (element) {
      setEditedTitle(element.title);
      setEditedDescription(element.description);
      setEditedYoutubeLink(element.youtubeLink || "");
      setEditedPhase(element.phase);
    }
  }, [element]);

  if (!category || !element) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Élément non trouvé</p>
      </div>
    );
  }

  const handleSave = async () => {
    if (categoryId && elementId) {
      try {
        await updateSubElement(categoryId, elementId, {
          title: editedTitle,
          description: editedDescription,
          youtubeLink: editedYoutubeLink,
          phase: editedPhase,
        });
        toast.success("Modifications enregistrées avec succès!");
      } catch (error) {
        // Error is already handled in context
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <Button
            onClick={() => navigate(`/category/${categoryId}`)}
            variant="ghost"
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
          <EditModeToggle />
        </div>

        <div className="bg-card rounded-xl shadow-lg p-8 space-y-8 animate-fade-in">
          {isEditMode ? (
            <div className="space-y-6">
              <div>
                <Label htmlFor="title">Titre</Label>
                <Input
                  id="title"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  rows={6}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="phase">Phase</Label>
                <Select value={editedPhase} onValueChange={(value: Phase) => setEditedPhase(value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Avant">Avant</SelectItem>
                    <SelectItem value="Pendant">Pendant</SelectItem>
                    <SelectItem value="Après">Après</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="youtube">Lien YouTube</Label>
                <Input
                  id="youtube"
                  value={editedYoutubeLink}
                  onChange={(e) => setEditedYoutubeLink(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="mt-2"
                />
                {editedYoutubeLink && (
                  <div className="mt-4">
                    <YouTubeEmbed url={editedYoutubeLink} />
                  </div>
                )}
              </div>

              <Button onClick={handleSave} className="w-full gap-2">
                <Save className="h-4 w-4" />
                Enregistrer les modifications
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-4">
                  {element.title}
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {element.description}
                </p>
              </div>

              {/* Quiz interactif pour la catégorie Test de Connaissances */}
              {categoryId === "test-connaissances" && (
                <div className="mt-6">
                  <Quiz 
                    type={
                      elementId === "quiz-qcm" ? "qcm" : 
                      elementId === "quiz-intrus" ? "intrus" : 
                      "complet"
                    } 
                  />
                </div>
              )}

              {element.youtubeLink && (
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">
                    Vidéo explicative
                  </h2>
                  <YouTubeEmbed url={element.youtubeLink} />
                </div>
              )}
            </div>
          )}
        </div>

        {!isEditMode && (
          <div className="mt-8 animate-fade-in">
            {isAuthenticated ? (
              <NotesPanel 
                elementId={elementId!} 
                categoryId={categoryId!}
              />
            ) : (
              <div className="bg-card/50 backdrop-blur-sm border-2 rounded-xl p-8 text-center">
                <p className="text-muted-foreground mb-4">
                  Connectez-vous pour ajouter des notes et annotations
                </p>
                <Button onClick={() => navigate('/auth')}>
                  Se connecter
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ElementDetail;
