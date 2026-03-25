import { useState } from "react";
import { useContent } from "@/contexts/ContentContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, FileText, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SubElement } from "@/types/content";

export const ElementManagement = () => {
  const { data, createElement, deleteElement, updateSubElement } = useContent();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedElement, setSelectedElement] = useState<{ categoryId: string; elementId: string } | null>(null);
  
  const [formData, setFormData] = useState({
    categoryId: "",
    title: "",
    description: "",
    phase: "Avant" as "Avant" | "Pendant" | "Après",
    youtubeLink: "",
  });

  const [editFormData, setEditFormData] = useState({
    categoryId: "",
    elementId: "",
    title: "",
    description: "",
    phase: "Avant" as "Avant" | "Pendant" | "Après",
    youtubeLink: "",
  });

  const handleCreate = async () => {
    if (!formData.categoryId || !formData.title || !formData.description) return;
    
    try {
      await createElement(
        formData.categoryId,
        formData.title,
        formData.description,
        formData.phase,
        formData.youtubeLink || undefined
      );
      setIsCreateOpen(false);
      setFormData({
        categoryId: "",
        title: "",
        description: "",
        phase: "Avant",
        youtubeLink: "",
      });
    } catch (error) {
      // Error handled in context
    }
  };

  const handleEdit = async () => {
    if (!editFormData.categoryId || !editFormData.elementId || !editFormData.title || !editFormData.description) return;
    
    try {
      await updateSubElement(editFormData.categoryId, editFormData.elementId, {
        title: editFormData.title,
        description: editFormData.description,
        phase: editFormData.phase,
        youtubeLink: editFormData.youtubeLink || undefined,
      });
      setIsEditOpen(false);
      setEditFormData({
        categoryId: "",
        elementId: "",
        title: "",
        description: "",
        phase: "Avant",
        youtubeLink: "",
      });
    } catch (error) {
      // Error handled in context
    }
  };

  const handleDelete = async () => {
    if (!selectedElement) return;
    
    try {
      await deleteElement(selectedElement.categoryId, selectedElement.elementId);
      setIsDeleteOpen(false);
      setSelectedElement(null);
    } catch (error) {
      // Error handled in context
    }
  };

  const openEditDialog = (categoryId: string, element: SubElement) => {
    setEditFormData({
      categoryId,
      elementId: element.id,
      title: element.title,
      description: element.description,
      phase: element.phase as "Avant" | "Pendant" | "Après",
      youtubeLink: element.youtubeLink || "",
    });
    setIsEditOpen(true);
  };

  const openDeleteDialog = (categoryId: string, elementId: string) => {
    setSelectedElement({ categoryId, elementId });
    setIsDeleteOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Gestion des éléments
            </CardTitle>
            <Button onClick={() => setIsCreateOpen(true)} size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Nouvel élément
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {data.categories.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Créez d'abord une catégorie
              </p>
            ) : (
              data.categories.map((category) => (
                <div key={category.id} className="space-y-3">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    {category.title}
                    <Badge variant="outline">{category.subElements.length}</Badge>
                  </h3>
                  {category.subElements.length === 0 ? (
                    <p className="text-sm text-muted-foreground pl-4">Aucun élément</p>
                  ) : (
                    category.subElements.map((element) => (
                      <div
                        key={element.id}
                        className="flex items-start justify-between p-4 border border-border rounded-lg bg-card/50 ml-4"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-foreground">{element.title}</p>
                            <Badge 
                              variant={element.phase === "Avant" ? "secondary" : "default"} 
                              className={`text-xs ${element.phase === "Après" ? "bg-success text-success-foreground" : ""}`}
                            >
                              {element.phase}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {element.description}
                          </p>
                          {element.youtubeLink && (
                            <p className="text-xs text-muted-foreground mt-2">
                              📹 Vidéo disponible
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(category.id, element)}
                          >
                            <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(category.id, element.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Créer un nouvel élément</DialogTitle>
            <DialogDescription>
              Ajoutez un nouvel élément à une catégorie
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="category">Catégorie</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {data.categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="title">Titre</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Se préparer"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description détaillée de l'élément..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="phase">Phase</Label>
              <Select
                value={formData.phase}
                onValueChange={(value: "Avant" | "Pendant" | "Après") =>
                  setFormData({ ...formData, phase: value })
                }
              >
                <SelectTrigger>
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
              <Label htmlFor="youtube">Lien YouTube (optionnel)</Label>
              <Input
                id="youtube"
                value={formData.youtubeLink}
                onChange={(e) => setFormData({ ...formData, youtubeLink: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreate}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Modifier l'élément</DialogTitle>
            <DialogDescription>
              Modifiez les informations de cet élément
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Titre</Label>
              <Input
                id="edit-title"
                value={editFormData.title}
                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                placeholder="Ex: Se préparer"
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editFormData.description}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                placeholder="Description détaillée de l'élément..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="edit-phase">Phase</Label>
              <Select
                value={editFormData.phase}
                onValueChange={(value: "Avant" | "Pendant" | "Après") =>
                  setEditFormData({ ...editFormData, phase: value })
                }
              >
                <SelectTrigger>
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
              <Label htmlFor="edit-youtube">Lien YouTube (optionnel)</Label>
              <Input
                id="edit-youtube"
                value={editFormData.youtubeLink}
                onChange={(e) => setEditFormData({ ...editFormData, youtubeLink: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleEdit}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L'élément sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};