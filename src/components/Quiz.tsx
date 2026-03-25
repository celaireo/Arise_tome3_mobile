import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, RotateCcw, Trophy, ArrowRight, History } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

const qcmQuestions: Question[] = [
  {
    id: 1,
    question: "Pour s'organiser il faut :",
    options: ["Retenir", "Gérer son temps", "Faire des exercices"],
    correctAnswer: 1,
    explanation: "La gestion du temps est essentielle pour une bonne organisation."
  },
  {
    id: 2,
    question: "Pour une bonne restitution lors d'un devoir il faut pratiquer :",
    options: ["La gestion du stress", "La Révision", "L'anticipation"],
    correctAnswer: 0,
    explanation: "Gérer son stress permet de mieux restituer ses connaissances."
  },
  {
    id: 3,
    question: "Le professeur, le savoir et l'apprenant ont en commun l'action de :",
    options: ["S'adapter", "Cours", "Réviser"],
    correctAnswer: 1,
    explanation: "Le cours est le point commun entre le professeur, le savoir et l'apprenant."
  },
  {
    id: 4,
    question: "Quel est le bon ordre de priorité pour un élève ou un étudiant ?",
    options: [
      "Activités extrascolaires et divertissements",
      "Études et divertissements",
      "Études et activités extrascolaires"
    ],
    correctAnswer: 2,
    explanation: "Les études d'abord, puis les activités extrascolaires pour l'équilibre."
  },
  {
    id: 5,
    question: "Qui est le premier responsable du succès d'un élève ou d'un étudiant ?",
    options: ["Les parents", "L'apprenant", "Le Professeur"],
    correctAnswer: 1,
    explanation: "L'apprenant est le premier acteur de sa propre réussite."
  },
  {
    id: 6,
    question: "Quelle est la meilleure façon de préparer un examen ?",
    options: ["Réviser la veille de l'examen", "Planifier des révisions régulières", "Ne pas réviser et compter sur sa mémoire"],
    correctAnswer: 1,
    explanation: "Des révisions régulières et planifiées permettent une meilleure mémorisation à long terme."
  },
  {
    id: 7,
    question: "Pour bien comprendre un cours, il est recommandé de :",
    options: ["Prendre des notes passivement", "Poser des questions et participer", "Attendre la fin du cours pour tout relire"],
    correctAnswer: 1,
    explanation: "La participation active favorise la compréhension et la mémorisation."
  },
  {
    id: 8,
    question: "Quel est l'ennemi principal de la concentration ?",
    options: ["Le silence", "Les distractions numériques", "La lumière naturelle"],
    correctAnswer: 1,
    explanation: "Les notifications et réseaux sociaux perturbent fortement la concentration."
  },
  {
    id: 9,
    question: "La meilleure période pour réviser est :",
    options: ["Tard le soir avant de dormir", "Quand on est reposé et concentré", "Juste après un repas copieux"],
    correctAnswer: 1,
    explanation: "Un esprit reposé assimile mieux les informations."
  },
  {
    id: 10,
    question: "Pour mémoriser efficacement, il est conseillé de :",
    options: ["Relire plusieurs fois le même texte", "Utiliser des techniques variées (schémas, répétition espacée)", "Apprendre par cœur sans comprendre"],
    correctAnswer: 1,
    explanation: "Les techniques variées stimulent différentes zones du cerveau et renforcent la mémorisation."
  }
];

const intrusQuestions: Question[] = [
  {
    id: 11,
    question: "Les éléments pour préparer un nouveau cours - Trouvez l'intrus :",
    options: ["Livres", "Exercices", "Prérequis"],
    correctAnswer: 1,
    explanation: "Les exercices viennent après le cours, pas dans la préparation."
  },
  {
    id: 12,
    question: "Source de motivation efficace - Trouvez l'intrus :",
    options: [
      "La discipline et les lois du succès",
      "La mentalité des meilleurs",
      "L'objectif et la vision"
    ],
    correctAnswer: 0,
    explanation: "La discipline est importante mais ce n'est pas une source de motivation directe."
  },
  {
    id: 13,
    question: "Pourquoi faut-il réussir ses études ? - Trouvez l'intrus :",
    options: [
      "Faire plaisir aux parents",
      "Faciliter l'obtention d'un bon travail",
      "Apporter quelque chose à sa famille ou nation"
    ],
    correctAnswer: 0,
    explanation: "La réussite personnelle ne doit pas dépendre uniquement du plaisir des parents."
  },
  {
    id: 14,
    question: "Techniques de mémorisation efficaces - Trouvez l'intrus :",
    options: ["Répétition espacée", "Cartes mentales", "Lecture passive"],
    correctAnswer: 2,
    explanation: "La lecture passive est inefficace pour mémoriser, contrairement aux techniques actives."
  },
  {
    id: 16,
    question: "Éléments d'un bon environnement de travail - Trouvez l'intrus :",
    options: ["Bonne luminosité", "Télévision allumée", "Bureau rangé"],
    correctAnswer: 1,
    explanation: "La télévision est une source de distraction qui nuit à la concentration."
  },
  {
    id: 17,
    question: "Facteurs de réussite aux examens - Trouvez l'intrus :",
    options: ["Révisions régulières", "Bonne gestion du stress", "Réviser uniquement la veille"],
    correctAnswer: 2,
    explanation: "Réviser uniquement la veille ne permet pas une bonne assimilation des connaissances."
  },
  {
    id: 18,
    question: "Bonnes habitudes d'étude - Trouvez l'intrus :",
    options: ["Planifier ses sessions", "Étudier plusieurs matières en même temps", "Faire des pauses régulières"],
    correctAnswer: 1,
    explanation: "Étudier plusieurs matières simultanément réduit la concentration et l'efficacité."
  },
  {
    id: 19,
    question: "Clés de la réussite scolaire - Trouvez l'intrus :",
    options: ["Organisation", "Motivation", "Compter sur la chance"],
    correctAnswer: 2,
    explanation: "La chance n'est pas un facteur fiable de réussite, contrairement à l'organisation et la motivation."
  },
  {
    id: 21,
    question: "Bienfaits d'une bonne nuit de sommeil pour l'étude - Trouvez l'intrus :",
    options: ["Meilleure concentration", "Consolidation de la mémoire", "Augmentation du stress"],
    correctAnswer: 2,
    explanation: "Un bon sommeil réduit le stress, il ne l'augmente pas."
  },
  {
    id: 22,
    question: "Moyens d'améliorer sa compréhension d'un cours - Trouvez l'intrus :",
    options: ["Reformuler avec ses propres mots", "Faire des schémas", "Apprendre par cœur sans comprendre"],
    correctAnswer: 2,
    explanation: "Apprendre par cœur sans comprendre ne favorise pas une vraie compréhension."
  }
];

interface QuizProps {
  type: "qcm" | "intrus" | "complet";
}

interface QuizScore {
  id: string;
  score: number;
  total_questions: number;
  percentage: number;
  completed_at: string;
}

export const Quiz = ({ type }: QuizProps) => {
  const questions = type === "qcm" 
    ? qcmQuestions 
    : type === "intrus" 
      ? intrusQuestions 
      : [...qcmQuestions, ...intrusQuestions];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [pastScores, setPastScores] = useState<QuizScore[]>([]);
  const [scoreSaved, setScoreSaved] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);
      
      if (user) {
        const { data } = await supabase
          .from('quiz_scores')
          .select('*')
          .eq('user_id', user.id)
          .eq('quiz_type', type)
          .order('completed_at', { ascending: false })
          .limit(5);
        
        if (data) {
          setPastScores(data as QuizScore[]);
        }
      }
    };
    
    checkAuth();
  }, [type]);

  useEffect(() => {
    const saveScore = async () => {
      if (quizCompleted && userId && !scoreSaved) {
        const percentage = (score / questions.length) * 100;
        
        const { error } = await supabase.from('quiz_scores').insert({
          user_id: userId,
          quiz_type: type,
          score,
          total_questions: questions.length,
          percentage
        });

        if (error) {
          toast.error("Erreur lors de la sauvegarde du score");
        } else {
          toast.success("Score sauvegardé !");
          setScoreSaved(true);
        }
      }
    };
    
    saveScore();
  }, [quizCompleted, userId, score, questions.length, type, scoreSaved]);

  const handleSelectAnswer = (index: number) => {
    if (showResult) return;
    setSelectedAnswer(index);
  };

  const handleValidate = () => {
    if (selectedAnswer === null) return;
    
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = selectedAnswer;
    setAnswers(newAnswers);
    
    if (selectedAnswer === questions[currentQuestion].correctAnswer) {
      setScore(prev => prev + 1);
    }
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setAnswers(new Array(questions.length).fill(null));
    setQuizCompleted(false);
    setScoreSaved(false);
  };

  const getScoreMessage = () => {
    const percentage = (score / questions.length) * 100;
    if (percentage === 100) return "🏆 Excellent ! Score parfait !";
    if (percentage >= 80) return "🌟 Très bien ! Vous maîtrisez le sujet !";
    if (percentage >= 60) return "👍 Bien ! Continuez vos efforts !";
    if (percentage >= 40) return "📚 Pas mal, mais révisez davantage !";
    return "💪 Courage ! La révision est la clé du succès !";
  };

  if (quizCompleted) {
    return (
      <Card className="bg-gradient-to-br from-card/90 to-card border-accent/20">
        <CardContent className="p-8 text-center">
          <Trophy className="w-16 h-16 mx-auto mb-4 text-accent" />
          <h2 className="text-2xl font-bold mb-2">Quiz Terminé !</h2>
          <p className="text-4xl font-bold text-accent mb-4">
            {score} / {questions.length}
          </p>
          <p className="text-lg text-muted-foreground mb-6">{getScoreMessage()}</p>
          
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {answers.map((answer, idx) => (
              <Badge
                key={idx}
                variant={answer === questions[idx].correctAnswer ? "default" : "destructive"}
                className="text-sm"
              >
                Q{idx + 1}: {answer === questions[idx].correctAnswer ? "✓" : "✗"}
              </Badge>
            ))}
          </div>

          {userId && pastScores.length > 0 && (
            <div className="mb-6 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-3">
                <History className="w-4 h-4" />
                <span className="font-semibold">Historique des scores</span>
              </div>
              <div className="space-y-2">
                {pastScores.slice(0, 5).map((pastScore, idx) => (
                  <div key={pastScore.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {new Date(pastScore.completed_at).toLocaleDateString('fr-FR')}
                    </span>
                    <span className="font-medium">
                      {pastScore.score}/{pastScore.total_questions} ({pastScore.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <Button onClick={handleRestart} className="gap-2">
            <RotateCcw className="w-4 h-4" />
            Recommencer le quiz
          </Button>
        </CardContent>
      </Card>
    );
  }

  const question = questions[currentQuestion];
  const isCorrect = selectedAnswer === question.correctAnswer;

  return (
    <Card className="bg-gradient-to-br from-card/90 to-card border-accent/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-sm">
            Question {currentQuestion + 1} / {questions.length}
          </Badge>
          <Badge className="bg-accent text-accent-foreground">
            Score: {score}
          </Badge>
        </div>
        <CardTitle className="text-xl mt-4">{question.question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleSelectAnswer(index)}
              disabled={showResult}
              className={cn(
                "w-full p-4 rounded-lg border-2 text-left transition-all",
                "hover:border-accent/50 hover:bg-accent/5",
                selectedAnswer === index && !showResult && "border-accent bg-accent/10",
                showResult && index === question.correctAnswer && "border-green-500 bg-green-500/10",
                showResult && selectedAnswer === index && index !== question.correctAnswer && "border-red-500 bg-red-500/10",
                !showResult && selectedAnswer !== index && "border-border"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-semibold text-sm">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                </span>
                {showResult && index === question.correctAnswer && (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}
                {showResult && selectedAnswer === index && index !== question.correctAnswer && (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
            </button>
          ))}
        </div>

        {showResult && question.explanation && (
          <div className={cn(
            "p-4 rounded-lg",
            isCorrect ? "bg-green-500/10 border border-green-500/20" : "bg-red-500/10 border border-red-500/20"
          )}>
            <p className="text-sm">
              <strong>{isCorrect ? "Bravo !" : "Explication :"}</strong> {question.explanation}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          {!showResult ? (
            <Button 
              onClick={handleValidate} 
              disabled={selectedAnswer === null}
              className="gap-2"
            >
              Valider ma réponse
            </Button>
          ) : (
            <Button onClick={handleNext} className="gap-2">
              {currentQuestion < questions.length - 1 ? (
                <>
                  Question suivante
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Voir mes résultats
                  <Trophy className="w-4 h-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
