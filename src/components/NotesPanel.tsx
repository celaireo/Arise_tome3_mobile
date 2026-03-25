import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, Trash2, Edit2, Save, X } from 'lucide-react';
import { useNotes } from '@/hooks/useNotes';

interface NotesPanelProps {
  elementId: string;
  categoryId: string;
  currentVideoTime?: number;
}

export const NotesPanel = ({ elementId, categoryId, currentVideoTime }: NotesPanelProps) => {
  const { notes, loading, addNote, deleteNote, updateNote } = useNotes(elementId, categoryId);
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const timestamp = currentVideoTime ? Math.floor(currentVideoTime) : undefined;
    addNote(newNote, timestamp);
    setNewNote('');
  };

  const startEdit = (noteId: string, content: string) => {
    setEditingId(noteId);
    setEditContent(content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const saveEdit = (noteId: string) => {
    if (editContent.trim()) {
      updateNote(noteId, editContent);
    }
    cancelEdit();
  };

  const formatTimestamp = (seconds?: number) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm border-2">
      <h3 className="text-xl font-semibold mb-4 text-foreground">📝 Mes Notes</h3>
      
      <div className="space-y-4 mb-6">
        <Textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Ajouter une note..."
          className="min-h-[100px] resize-none"
        />
        <Button 
          onClick={handleAddNote}
          className="w-full"
          disabled={!newNote.trim()}
        >
          {currentVideoTime ? `Ajouter à ${formatTimestamp(currentVideoTime)}` : 'Ajouter une note'}
        </Button>
      </div>

      <ScrollArea className="h-[400px] pr-4">
        {loading ? (
          <p className="text-muted-foreground text-center py-8">Chargement...</p>
        ) : notes.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">Aucune note pour le moment</p>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <Card key={note.id} className="p-4 bg-background/50">
                {editingId === note.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="min-h-[80px]"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEdit(note.id)}>
                        <Save className="w-4 h-4 mr-1" />
                        Sauvegarder
                      </Button>
                      <Button size="sm" variant="outline" onClick={cancelEdit}>
                        <X className="w-4 h-4 mr-1" />
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {note.video_timestamp && (
                          <span className="flex items-center gap-1 bg-primary/10 px-2 py-1 rounded">
                            <Clock className="w-3 h-3" />
                            {formatTimestamp(note.video_timestamp)}
                          </span>
                        )}
                        <span>{formatDate(note.created_at)}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => startEdit(note.id, note.content)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteNote(note.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </Card>
  );
};
