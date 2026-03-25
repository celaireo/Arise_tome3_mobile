import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Note {
  id: string;
  content: string;
  video_timestamp?: number;
  created_at: string;
  updated_at: string;
}

export const useNotes = (elementId: string, categoryId: string) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchNotes = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('element_id', elementId)
        .eq('category_id', categoryId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();

    const channel = supabase
      .channel('notes-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notes',
          filter: `element_id=eq.${elementId}`,
        },
        () => {
          fetchNotes();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [elementId, categoryId]);

  const addNote = async (content: string, videoTimestamp?: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: 'Erreur',
          description: 'Vous devez être connecté pour ajouter des notes',
          variant: 'destructive',
        });
        return;
      }

      const { error } = await supabase.from('notes').insert({
        user_id: user.id,
        element_id: elementId,
        category_id: categoryId,
        content,
        video_timestamp: videoTimestamp,
      });

      if (error) throw error;

      await fetchNotes();

      toast({
        title: 'Note ajoutée',
        description: 'Votre note a été sauvegardée avec succès',
      });
    } catch (error) {
      console.error('Error adding note:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible d\'ajouter la note',
        variant: 'destructive',
      });
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      const { error } = await supabase.from('notes').delete().eq('id', noteId);

      if (error) throw error;

      await fetchNotes();

      toast({
        title: 'Note supprimée',
        description: 'Votre note a été supprimée',
      });
    } catch (error) {
      console.error('Error deleting note:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de supprimer la note',
        variant: 'destructive',
      });
    }
  };

  const updateNote = async (noteId: string, content: string) => {
    try {
      const { error } = await supabase
        .from('notes')
        .update({ content })
        .eq('id', noteId);

      if (error) throw error;

      await fetchNotes();

      toast({
        title: 'Note mise à jour',
        description: 'Votre note a été modifiée',
      });
    } catch (error) {
      console.error('Error updating note:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de modifier la note',
        variant: 'destructive',
      });
    }
  };

  return { notes, loading, addNote, deleteNote, updateNote };
};
