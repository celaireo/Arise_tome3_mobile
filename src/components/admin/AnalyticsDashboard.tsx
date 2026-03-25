import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import jsPDF from "jspdf";
import {
  Users, 
  UserPlus, 
  BookOpen, 
  StickyNote, 
  Trophy, 
  TrendingUp,
  Activity,
  Calendar,
  Download,
  FileText
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface AnalyticsData {
  totalUsers: number;
  newUsersThisMonth: number;
  totalNotes: number;
  totalQuizAttempts: number;
  averageQuizScore: number;
  userGrowth: { date: string; users: number }[];
  quizPerformance: { quiz_type: string; avgScore: number; attempts: number }[];
  roleDistribution: { role: string; count: number }[];
  recentActivity: { type: string; count: number; date: string }[];
}

const COLORS = ['hsl(262, 83%, 58%)', 'hsl(217, 91%, 60%)', 'hsl(142, 76%, 45%)', 'hsl(25, 95%, 53%)'];

export const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      // Get total users count
      const { data: usersData } = await supabase.rpc("get_users_with_roles");
      const totalUsers = usersData?.length || 0;

      // Calculate new users this month
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const newUsersThisMonth = usersData?.filter((u: any) => 
        new Date(u.created_at) >= firstDayOfMonth
      ).length || 0;

      // Get notes count
      const { count: notesCount } = await supabase
        .from("notes")
        .select("*", { count: "exact", head: true });

      // Get quiz scores
      const { data: quizScores } = await supabase
        .from("quiz_scores")
        .select("*");

      const totalQuizAttempts = quizScores?.length || 0;
      const averageQuizScore = quizScores?.length 
        ? quizScores.reduce((acc, s) => acc + Number(s.percentage), 0) / quizScores.length 
        : 0;

      // User growth over last 30 days
      const userGrowth = generateUserGrowthData(usersData || []);

      // Quiz performance by type
      const quizPerformance = generateQuizPerformanceData(quizScores || []);

      // Role distribution
      const roleDistribution = [
        { role: "Admin", count: usersData?.filter((u: any) => u.roles?.includes("admin")).length || 0 },
        { role: "User", count: usersData?.filter((u: any) => !u.roles?.includes("admin")).length || 0 }
      ];

      // Recent activity (last 7 days)
      const recentActivity = generateRecentActivityData(quizScores || []);

      setAnalytics({
        totalUsers,
        newUsersThisMonth,
        totalNotes: notesCount || 0,
        totalQuizAttempts,
        averageQuizScore,
        userGrowth,
        quizPerformance,
        roleDistribution,
        recentActivity
      });
    } catch (error) {
      console.error("Erreur lors du chargement des analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateUserGrowthData = (users: any[]) => {
    const last30Days: { date: string; users: number }[] = [];
    const now = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const usersUpToDate = users.filter((u: any) => 
        new Date(u.created_at).toISOString().split('T')[0] <= dateStr
      ).length;
      
      last30Days.push({
        date: date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
        users: usersUpToDate
      });
    }
    
    return last30Days;
  };

  const generateQuizPerformanceData = (scores: any[]) => {
    const quizTypes = [...new Set(scores.map(s => s.quiz_type))];
    
    return quizTypes.map(type => {
      const typeScores = scores.filter(s => s.quiz_type === type);
      return {
        quiz_type: type === 'qcm' ? 'QCM' : type === 'intrus' ? 'Intrus' : type,
        avgScore: Math.round(typeScores.reduce((acc, s) => acc + Number(s.percentage), 0) / typeScores.length),
        attempts: typeScores.length
      };
    });
  };

  const generateRecentActivityData = (scores: any[]) => {
    const last7Days: { type: string; count: number; date: string }[] = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayScores = scores.filter((s: any) => 
        s.completed_at.split('T')[0] === dateStr
      ).length;
      
      last7Days.push({
        type: 'quiz',
        count: dayScores,
        date: date.toLocaleDateString('fr-FR', { weekday: 'short' })
      });
    }
    
    return last7Days;
  };

  const exportToCSV = () => {
    if (!analytics) return;

    // Prepare users summary data
    const summaryData = [
      ['Statistiques Générales'],
      ['Métrique', 'Valeur'],
      ['Total Utilisateurs', analytics.totalUsers],
      ['Nouveaux ce mois', analytics.newUsersThisMonth],
      ['Notes créées', analytics.totalNotes],
      ['Quiz complétés', analytics.totalQuizAttempts],
      ['Score moyen (%)', analytics.averageQuizScore.toFixed(1)],
      [''],
      ['Répartition des Rôles'],
      ['Rôle', 'Nombre'],
      ...analytics.roleDistribution.map(r => [r.role, r.count]),
      [''],
      ['Performance des Quiz'],
      ['Type', 'Score Moyen (%)', 'Tentatives'],
      ...analytics.quizPerformance.map(q => [q.quiz_type, q.avgScore, q.attempts]),
      [''],
      ['Croissance Utilisateurs (30 jours)'],
      ['Date', 'Utilisateurs'],
      ...analytics.userGrowth.map(g => [g.date, g.users]),
      [''],
      ['Activité Récente (7 jours)'],
      ['Jour', 'Activités'],
      ...analytics.recentActivity.map(a => [a.date, a.count])
    ];

    const csvContent = summaryData
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `analytics_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Export CSV téléchargé avec succès');
  };

  const exportToPDF = () => {
    if (!analytics) return;

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    let yPos = 20;
    const lineHeight = 8;
    const marginLeft = 20;

    // Title
    pdf.setFontSize(20);
    pdf.setFont("helvetica", "bold");
    pdf.text("Dashboard Analytics", pageWidth / 2, yPos, { align: "center" });
    yPos += 15;

    // Date
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, pageWidth / 2, yPos, { align: "center" });
    yPos += 20;

    // General Stats Section
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Statistiques Générales", marginLeft, yPos);
    yPos += 10;

    pdf.setFontSize(11);
    pdf.setFont("helvetica", "normal");
    const stats = [
      ["Total Utilisateurs", analytics.totalUsers.toString()],
      ["Nouveaux ce mois", analytics.newUsersThisMonth.toString()],
      ["Notes créées", analytics.totalNotes.toString()],
      ["Quiz complétés", analytics.totalQuizAttempts.toString()],
      ["Score moyen", `${analytics.averageQuizScore.toFixed(1)}%`]
    ];

    stats.forEach(([label, value]) => {
      pdf.text(`${label}: ${value}`, marginLeft + 5, yPos);
      yPos += lineHeight;
    });
    yPos += 10;

    // Role Distribution
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Répartition des Rôles", marginLeft, yPos);
    yPos += 10;

    pdf.setFontSize(11);
    pdf.setFont("helvetica", "normal");
    analytics.roleDistribution.forEach(r => {
      pdf.text(`${r.role}: ${r.count} utilisateur(s)`, marginLeft + 5, yPos);
      yPos += lineHeight;
    });
    yPos += 10;

    // Quiz Performance
    if (analytics.quizPerformance.length > 0) {
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("Performance des Quiz", marginLeft, yPos);
      yPos += 10;

      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      analytics.quizPerformance.forEach(q => {
        pdf.text(`${q.quiz_type}: ${q.avgScore}% (${q.attempts} tentative(s))`, marginLeft + 5, yPos);
        yPos += lineHeight;
      });
      yPos += 10;
    }

    // Check if we need a new page
    if (yPos > 200) {
      pdf.addPage();
      yPos = 20;
    }

    // User Growth
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Croissance Utilisateurs (30 derniers jours)", marginLeft, yPos);
    yPos += 10;

    pdf.setFontSize(9);
    pdf.setFont("helvetica", "normal");
    
    // Show first, middle and last data points for brevity
    const growthData = analytics.userGrowth;
    const selectedPoints = [
      growthData[0],
      growthData[Math.floor(growthData.length / 2)],
      growthData[growthData.length - 1]
    ];
    
    selectedPoints.forEach(g => {
      if (g) {
        pdf.text(`${g.date}: ${g.users} utilisateur(s)`, marginLeft + 5, yPos);
        yPos += lineHeight - 2;
      }
    });
    yPos += 10;

    // Recent Activity
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Activité Récente (7 jours)", marginLeft, yPos);
    yPos += 10;

    pdf.setFontSize(11);
    pdf.setFont("helvetica", "normal");
    analytics.recentActivity.forEach(a => {
      pdf.text(`${a.date}: ${a.count} activité(s)`, marginLeft + 5, yPos);
      yPos += lineHeight;
    });

    // Save PDF
    pdf.save(`analytics_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('Export PDF téléchargé avec succès');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!analytics) return null;

  const chartConfig = {
    users: { label: "Utilisateurs", color: "hsl(262, 83%, 58%)" },
    score: { label: "Score", color: "hsl(142, 76%, 45%)" },
    attempts: { label: "Tentatives", color: "hsl(217, 91%, 60%)" },
    count: { label: "Activité", color: "hsl(25, 95%, 53%)" }
  };

  return (
    <div className="space-y-6">
      {/* Export Buttons */}
      <div className="flex justify-end gap-2">
        <Button onClick={exportToCSV} variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exporter CSV
        </Button>
        <Button onClick={exportToPDF} variant="outline" className="gap-2">
          <FileText className="h-4 w-4" />
          Exporter PDF
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Utilisateurs</p>
                <p className="text-3xl font-bold text-foreground">{analytics.totalUsers}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Nouveaux ce mois</p>
                <p className="text-3xl font-bold text-foreground">{analytics.newUsersThisMonth}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-success/20 flex items-center justify-center">
                <UserPlus className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Notes créées</p>
                <p className="text-3xl font-bold text-foreground">{analytics.totalNotes}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center">
                <StickyNote className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Quiz complétés</p>
                <p className="text-3xl font-bold text-foreground">{analytics.totalQuizAttempts}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              Croissance des utilisateurs (30 jours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.userGrowth}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }} 
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area 
                    type="monotone" 
                    dataKey="users" 
                    stroke="hsl(262, 83%, 58%)" 
                    fillOpacity={1} 
                    fill="url(#colorUsers)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Recent Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-accent" />
              Activité récente (7 jours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.recentActivity}>
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }} 
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="count" 
                    fill="hsl(25, 95%, 53%)" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Role Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-secondary" />
              Répartition des rôles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.roleDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {analytics.roleDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="flex justify-center gap-4 mt-2">
              {analytics.roleDistribution.map((item, index) => (
                <div key={item.role} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {item.role}: {item.count}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quiz Performance */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="h-5 w-5 text-success" />
              Performance des Quiz
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.quizPerformance.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.quizPerformance} layout="vertical">
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <YAxis 
                      dataKey="quiz_type" 
                      type="category" 
                      tick={{ fontSize: 12 }}
                      width={80}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar 
                      dataKey="avgScore" 
                      fill="hsl(142, 76%, 45%)" 
                      radius={[0, 4, 4, 0]}
                      name="Score moyen (%)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground">
                <Trophy className="h-12 w-12 mb-2 opacity-50" />
                <p>Aucun quiz complété</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Score Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5 text-primary" />
            Résumé des performances
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground">Score moyen des quiz</p>
              <p className="text-2xl font-bold text-foreground">
                {analytics.averageQuizScore.toFixed(1)}%
              </p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground">Taux de rétention</p>
              <p className="text-2xl font-bold text-foreground">
                {analytics.totalUsers > 0 
                  ? Math.round((analytics.totalQuizAttempts / analytics.totalUsers) * 100) 
                  : 0}%
              </p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground">Notes par utilisateur</p>
              <p className="text-2xl font-bold text-foreground">
                {analytics.totalUsers > 0 
                  ? (analytics.totalNotes / analytics.totalUsers).toFixed(1) 
                  : 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
