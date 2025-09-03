import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DiscTestForm } from "@/components/candidate/DiscTestForm";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  DollarSign,
  ExternalLink,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { downloadResume } from "@/lib/storage";

interface CandidateProfile {
  id: string;
  user_id: string;
  phone: string;
  city: string;
  state: string;
  years_experience: number;
  salary_expectation: number;
  resume_url: string;
  skills_extracted: string[];
  languages: string[];
  certifications: string[];
  linkedin: string;
  portfolio: string;
  disc_result?: string;
  created_at: string;
  users: {
    name: string;
  };
}

export default function CandidateProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  // const [showDiscTest, setShowDiscTest] = useState(false);
  // const [discResult, setDiscResult] = useState<string | null>(null);
  // const [savingDisc, setSavingDisc] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidate();
  }, [id]);

  const fetchCandidate = async () => {
    if (!id) return;

    try {
      const { data: candidateData, error } = await supabase
        .from("candidates")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      // Get user name separately
      const { data: userData } = await supabase
        .from("users")
        .select("name")
        .eq("id", candidateData.user_id)
        .single();

      // Get DISC result if exists
      setDiscResult(candidateData.disc_result || null);

      setCandidate({
        ...candidateData,
        users: { name: userData?.name || "Nome não encontrado" },
      });
    } catch (error) {
      console.error("Error fetching candidate:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar o perfil do candidato.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!candidate?.resume_url) return;

    try {
      await downloadResume(candidate.resume_url);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível baixar o currículo.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-64 bg-muted rounded"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-muted-foreground">
              Candidato não encontrado
            </h1>
            <Button onClick={() => navigate("/admin")} className="mt-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar ao Admin
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => navigate("/admin")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Admin
          </Button>
        </div>

        {/* Main Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-4">
              {candidate.users.name}
              {candidate.resume_url && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadResume}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Baixar Currículo
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidate.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span>{candidate.phone}</span>
                </div>
              )}
              {(candidate.city || candidate.state) && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>
                    {candidate.city}
                    {candidate.city && candidate.state && ", "}
                    {candidate.state}
                  </span>
                </div>
              )}
              
              {candidate.years_experience && (
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-muted-foreground" />
                  <span>{candidate.years_experience} anos de experiência</span>
                </div>
              )}
              {candidate.salary_expectation && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span>
                    R$ {candidate.salary_expectation.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* External Links */}
            {(candidate.linkedin || candidate.portfolio) && (
              <div className="flex gap-4">
                {candidate.linkedin && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={candidate.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      LinkedIn
                    </a>
                  </Button>
                )}
                {candidate.portfolio && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={candidate.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Portfólio
                    </a>
                  </Button>
                )}
              </div>
            )}

            {/* Skills */}
            {candidate.skills_extracted &&
              candidate.skills_extracted.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Habilidades</h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills_extracted.map((skill, index) => (
                      <Badge key={index} variant="default">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

            {/* Languages */}
            {candidate.languages && candidate.languages.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Idiomas</h3>
                <div className="flex flex-wrap gap-2">
                  {candidate.languages.map((language, index) => (
                    <Badge key={index} variant="default">
                      {language}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications */}
            {candidate.certifications &&
              candidate.certifications.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Certificações</h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.certifications.map((cert, index) => (
                      <Badge key={index} variant="default">
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

            {/* Registration Date */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>
                Cadastrado em{" "}
                {new Date(candidate.created_at).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
