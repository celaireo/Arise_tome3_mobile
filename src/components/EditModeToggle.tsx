import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { useContent } from "@/contexts/ContentContext";

export const EditModeToggle = () => {
  const { isEditMode, setIsEditMode, isAdmin } = useContent();

  if (!isAdmin) {
    return null;
  }

  return (
    <Button
      onClick={() => setIsEditMode(!isEditMode)}
      variant={isEditMode ? "default" : "outline"}
      size="sm"
      className="gap-2"
    >
      {isEditMode ? (
        <>
          <Eye className="h-4 w-4" />
          Mode lecture
        </>
      ) : (
        <>
          <Edit className="h-4 w-4" />
          Mode édition
        </>
      )}
    </Button>
  );
};
