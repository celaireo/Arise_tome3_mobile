import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContent } from "@/contexts/ContentContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserMenu } from "@/components/UserMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CategoryManagement } from "@/components/admin/CategoryManagement";
import { ElementManagement } from "@/components/admin/ElementManagement";
import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";
import { ArrowLeft, Shield, User as UserIcon, Search, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserWithRoles {
  user_id: string;
  email: string;
  created_at: string;
  roles: string[];
}

const Admin = () => {
  const navigate = useNavigate();
  const { isAdmin, user } = useContent();
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "user">("all");

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    
    if (!isAdmin) {
      toast.error("Accès refusé : administrateurs uniquement");
      navigate("/");
      return;
    }

    loadUsers();
  }, [user, isAdmin, navigate]);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase.rpc("get_users_with_roles");
      
      if (error) throw error;
      
      setUsers(data || []);
    } catch (error) {
      console.error("Erreur lors du chargement des utilisateurs:", error);
      toast.error("Impossible de charger les utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: "admin" | "user") => {
    try {
      // Check if the role already exists
      const { data: existingRole } = await supabase
        .from("user_roles")
        .select()
        .eq("user_id", userId)
        .eq("role", newRole)
        .maybeSingle();

      if (existingRole) {
        toast.info("L'utilisateur a déjà ce rôle");
        return;
      }

      // Remove all existing roles
      await supabase.from("user_roles").delete().eq("user_id", userId);

      // Add the new role
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: userId, role: newRole });

      if (error) throw error;

      toast.success("Rôle mis à jour avec succès");
      loadUsers();
    } catch (error) {
      console.error("Erreur lors de la mise à jour du rôle:", error);
      toast.error("Impossible de mettre à jour le rôle");
    }
  };

  const filteredUsers = users.filter((userData) => {
    const matchesSearch = userData.email
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesRole =
      roleFilter === "all" ||
      userData.roles?.includes(roleFilter as "admin" | "user");
    return matchesSearch && matchesRole;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center">
        <div className="text-foreground">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/80">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/")}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour
              </Button>
              <h1 className="text-2xl font-bold text-foreground">
                Administration
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <UserMenu />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="users">Utilisateurs</TabsTrigger>
            <TabsTrigger value="categories">Catégories</TabsTrigger>
            <TabsTrigger value="elements">Éléments</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <AnalyticsDashboard />
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Gestion des utilisateurs et rôles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4 items-center">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Rechercher par email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select
                      value={roleFilter}
                      onValueChange={(value: "all" | "admin" | "user") =>
                        setRoleFilter(value)
                      }
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrer par rôle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous les rôles</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {filteredUsers.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      Aucun utilisateur trouvé
                    </p>
                  ) : (
                    filteredUsers.map((userData) => (
                      <div
                        key={userData.user_id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg bg-card/50"
                      >
                        <div className="flex items-center gap-3">
                          <UserIcon className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-foreground">
                              {userData.email}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Inscrit le{" "}
                              {new Date(userData.created_at).toLocaleDateString(
                                "fr-FR"
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge
                            variant={
                              userData.roles?.includes("admin")
                                ? "default"
                                : "secondary"
                            }
                          >
                            {userData.roles?.includes("admin") ? "Admin" : "User"}
                          </Badge>
                          <Select
                            value={
                              userData.roles?.includes("admin") ? "admin" : "user"
                            }
                            onValueChange={(value: "admin" | "user") =>
                              updateUserRole(userData.user_id, value)
                            }
                            disabled={userData.user_id === user?.id}
                          >
                            <SelectTrigger className="w-[140px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">User</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories">
            <CategoryManagement />
          </TabsContent>

          <TabsContent value="elements">
            <ElementManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
