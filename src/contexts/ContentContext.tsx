import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { AppData, SubElement, CategoryColor, Phase } from "@/types/content";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { toast } from "sonner";

interface ContentContextType {
  data: AppData;
  updateSubElement: (categoryId: string, subElementId: string, updates: Partial<SubElement>) => Promise<void>;
  createCategory: (title: string, subtitle: string, color: CategoryColor) => Promise<void>;
  updateCategory: (categoryId: string, title: string, subtitle: string, color: CategoryColor) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  createElement: (categoryId: string, title: string, description: string, phase: Phase, youtubeLink?: string) => Promise<void>;
  deleteElement: (categoryId: string, elementId: string) => Promise<void>;
  reloadContent: () => Promise<void>;
  isEditMode: boolean;
  setIsEditMode: (mode: boolean) => void;
  isAdmin: boolean;
  user: User | null;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<AppData>({ categories: [] });
  const [isEditMode, setIsEditMode] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkAdminStatus(session.user.id);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkAdminStatus(session.user.id);
      } else {
        setIsAdmin(false);
        setIsEditMode(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      setIsLoading(true);
      
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*')
        .order('id');

      if (categoriesError) throw categoriesError;

      const { data: subElementsData, error: subElementsError } = await supabase
        .from('sub_elements')
        .select('*');

      if (subElementsError) throw subElementsError;

      const categories = categoriesData.map(cat => ({
        id: cat.id,
        title: cat.title,
        subtitle: cat.subtitle,
        color: cat.color as CategoryColor,
        subElements: subElementsData
          .filter(el => el.category_id === cat.id)
          .map(el => ({
            id: el.id,
            title: el.title,
            description: el.description,
            youtubeLink: el.youtube_link || undefined,
            phase: el.phase as Phase,
          }))
      }));

      setData({ categories });
    } catch (error) {
      console.error('Error loading content:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  const checkAdminStatus = async (userId: string) => {
    const { data, error } = await supabase
      .rpc('has_role', { _user_id: userId, _role: 'admin' });
    
    if (!error && data) {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
      setIsEditMode(false);
    }
  };

  const updateSubElement = async (categoryId: string, subElementId: string, updates: Partial<SubElement>) => {
    try {
      const { error } = await supabase
        .from('sub_elements')
        .update({
          title: updates.title,
          description: updates.description,
          youtube_link: updates.youtubeLink,
          phase: updates.phase,
        })
        .eq('id', subElementId);

      if (error) throw error;

      // Update local state
      setData((prevData) => ({
        categories: prevData.categories.map((category) =>
          category.id === categoryId
            ? {
                ...category,
                subElements: category.subElements.map((subElement) =>
                  subElement.id === subElementId ? { ...subElement, ...updates } : subElement
                ),
              }
            : category
        ),
      }));
    } catch (error) {
      console.error('Error updating sub element:', error);
      toast.error('Erreur lors de la sauvegarde');
      throw error;
    }
  };

  const createCategory = async (title: string, subtitle: string, color: CategoryColor) => {
    try {
      const id = `cat-${Date.now()}`;
      const { error } = await supabase
        .from('categories')
        .insert({ id, title, subtitle, color });

      if (error) throw error;

      await loadContent();
      toast.success('Catégorie créée avec succès');
    } catch (error) {
      console.error('Error creating category:', error);
      toast.error('Erreur lors de la création de la catégorie');
      throw error;
    }
  };

  const updateCategory = async (categoryId: string, title: string, subtitle: string, color: CategoryColor) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({ title, subtitle, color })
        .eq('id', categoryId);

      if (error) throw error;

      await loadContent();
      toast.success('Catégorie mise à jour avec succès');
    } catch (error) {
      console.error('Error updating category:', error);
      toast.error('Erreur lors de la mise à jour de la catégorie');
      throw error;
    }
  };

  const deleteCategory = async (categoryId: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryId);

      if (error) throw error;

      await loadContent();
      toast.success('Catégorie supprimée avec succès');
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Erreur lors de la suppression de la catégorie');
      throw error;
    }
  };

  const createElement = async (categoryId: string, title: string, description: string, phase: Phase, youtubeLink?: string) => {
    try {
      const id = `el-${Date.now()}`;
      const { error } = await supabase
        .from('sub_elements')
        .insert({
          id,
          category_id: categoryId,
          title,
          description,
          youtube_link: youtubeLink || null,
          phase,
        });

      if (error) throw error;

      await loadContent();
      toast.success('Élément créé avec succès');
    } catch (error) {
      console.error('Error creating element:', error);
      toast.error('Erreur lors de la création de l\'élément');
      throw error;
    }
  };

  const deleteElement = async (categoryId: string, elementId: string) => {
    try {
      const { error } = await supabase
        .from('sub_elements')
        .delete()
        .eq('id', elementId);

      if (error) throw error;

      await loadContent();
      toast.success('Élément supprimé avec succès');
    } catch (error) {
      console.error('Error deleting element:', error);
      toast.error('Erreur lors de la suppression de l\'élément');
      throw error;
    }
  };

  const reloadContent = async () => {
    await loadContent();
  };

  return (
    <ContentContext.Provider value={{ 
      data, 
      updateSubElement, 
      createCategory,
      updateCategory,
      deleteCategory,
      createElement,
      deleteElement,
      reloadContent,
      isEditMode, 
      setIsEditMode, 
      isAdmin, 
      user 
    }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (context === undefined) {
    throw new Error("useContent must be used within a ContentProvider");
  }
  return context;
};
