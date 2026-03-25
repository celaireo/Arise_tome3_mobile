import { useState } from "react";
import { useContent } from "@/contexts/ContentContext";
import { CategoryColor } from "@/types/content";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Plus, FolderOpen } from "lucide-react";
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

export const CategoryManagement = () => {
  const { data, createCategory, updateCategory, deleteCategory } = useContent();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    color: "orange" as CategoryColor,
  });

  const handleCreate = async () => {
    if (!formData.title) return;
    
    try {
      await createCategory(formData.title, formData.subtitle, formData.color);
      setIsCreateOpen(false);
      setFormData({ title: "", subtitle: "", color: "primary" });
    } catch (error) {
      // Error handled in context
    }
  };

  const handleEdit = async () => {
    if (!selectedCategory || !formData.title) return;
    
    try {
      await updateCategory(selectedCategory, formData.title, formData.subtitle, formData.color);
      setIsEditOpen(false);
      setSelectedCategory(null);
      setFormData({ title: "", subtitle: "", color: "primary" });
    } catch (error) {
      // Error handled in context
    }
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;
    
    try {
      await deleteCategory(selectedCategory);
      setIsDeleteOpen(false);
      setSelectedCategory(null);
    } catch (error) {
      // Error handled in context
    }
  };

  const openEditDialog = (categoryId: string) => {
    const category = data.categories.find(cat => cat.id === categoryId);
    if (category) {
      setSelectedCategory(categoryId);
      setFormData({
        title: category.title,
        subtitle: category.subtitle,
        color: category.color,
      });
      setIsEditOpen(true);
    }
  };

  const openDeleteDialog = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setIsDeleteOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Gestion des catégories
            </CardTitle>
            <Button onClick={() => setIsCreateOpen(true)} size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Nouvelle catégorie
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.categories.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Aucune catégorie trouvée
              </p>
            ) : (
              data.categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg bg-card/50"
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-medium text-foreground">{category.title}</p>
                      <p className="text-sm text-muted-foreground">{category.subtitle}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {category.subElements.length} élément(s)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{category.color}</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(category.id)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDeleteDialog(category.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Créer une nouvelle catégorie</DialogTitle>
            <DialogDescription>
              Ajoutez une nouvelle catégorie à votre application
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Titre</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Gestion des cours"
              />
            </div>
            <div>
              <Label htmlFor="subtitle">Sous-titre</Label>
              <Input
                id="subtitle"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="Ex: Comprendre"
              />
            </div>
            <div>
              <Label htmlFor="color">Couleur</Label>
              <Select
                value={formData.color}
                onValueChange={(value: CategoryColor) =>
                  setFormData({ ...formData, color: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="orange">Orange</SelectItem>
                  <SelectItem value="violet">Violet</SelectItem>
                  <SelectItem value="green">Vert</SelectItem>
                  <SelectItem value="blue">Bleu</SelectItem>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="secondary">Secondary</SelectItem>
                  <SelectItem value="accent">Accent</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                </SelectContent>
              </Select>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier la catégorie</DialogTitle>
            <DialogDescription>
              Modifiez les informations de la catégorie
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Titre</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-subtitle">Sous-titre</Label>
              <Input
                id="edit-subtitle"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-color">Couleur</Label>
              <Select
                value={formData.color}
                onValueChange={(value: CategoryColor) =>
                  setFormData({ ...formData, color: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="orange">Orange</SelectItem>
                  <SelectItem value="violet">Violet</SelectItem>
                  <SelectItem value="green">Vert</SelectItem>
                  <SelectItem value="blue">Bleu</SelectItem>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="secondary">Secondary</SelectItem>
                  <SelectItem value="accent">Accent</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                </SelectContent>
              </Select>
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
              Cette action est irréversible. La catégorie et tous ses éléments seront supprimés.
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
