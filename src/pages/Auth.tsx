import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { Briefcase, Eye, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("mode") === "signup" ? "signup" : "signin"
  );
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const { signin, signout, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await signin(email, password);

    if (result.success) {
      toast({ title: "Login realizado!", description: "Bem-vindo!" });
      navigate("/");
    } else {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao realizar login.",
      });
    }

    setLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("As senhas não coincidem");
      return;
    }

    if (!lgpdConsent) {
      alert("É necessário aceitar os termos da LGPD para continuar");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const result = await response.json();

      if (response.ok) {
        setActiveTab("signin");
        toast({
          title: "Cadastro realizado!",
          description: "Faça login para continuar.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Erro",
          description: result.error || "Erro ao cadastrar.",
        });
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro de conexão com o servidor.",
      });
    }

    setLoading(false);
  };

  const handleResetPassword = async () => {
    setResetLoading(true);
    const response = await fetch(`${API_URL}/api/candidates/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: resetEmail }),
    });
    const result = await response.json();

    if (response.ok) {
      toast({
        title: "E-mail enviado!",
        description: "Verifique sua caixa de entrada para redefinir a senha.",
      });
      setShowResetModal(false);
      setResetEmail("");
    } else {
      toast({
        variant: "destructive",
        title: "Erro",
        description: result.error || "Erro ao enviar e-mail.",
      });
    }

    setResetLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] p-0 relative overflow-hidden text-white">
      {/* Background shapes - Stellar Style */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-2/3 h-2/3 bg-gradient-to-br from-purple-800 via-indigo-700 to-purple-900 rounded-full blur-3xl opacity-40 animate-fade-in" />
        <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-gradient-to-tr from-purple-900 via-indigo-900 to-transparent rounded-full blur-2xl opacity-30 animate-fade-in" />
      </div>

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-center w-full max-w-4xl gap-8 p-4">
        {/* Illustration */}
        <div className="hidden md:flex flex-1 items-center justify-center animate-slide-in-left">
          <div className="w-96 h-96 rounded-2xl bg-gradient-to-br from-purple-800 via-indigo-700 to-purple-900 flex items-center justify-center shadow-2xl">
            <Briefcase className="h-20 w-20 text-purple-400" />
          </div>
        </div>

        {/* Card - Stellar Style */}
        <Card className="w-full max-w-md shadow-2xl animate-slide-in-up bg-[#181a2a] border border-zinc-800 text-white">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-14 w-14 bg-gradient-to-r from-purple-800 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg animate-pop-in">
              <Briefcase className="h-7 w-7 text-purple-200" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-white">
              TalentHub
            </CardTitle>
            <CardDescription className="text-base mt-2 text-zinc-300">
              Sistema completo de gestão de vagas e candidatos
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-[#181a2a] border border-zinc-800">
                <TabsTrigger
                  value="signin"
                  className="text-white data-[state=active]:bg-purple-900 data-[state=active]:text-purple-400"
                >
                  Entrar
                </TabsTrigger>
                <TabsTrigger
                  value="signup"
                  className="text-white data-[state=active]:bg-purple-900 data-[state=active]:text-purple-400"
                >
                  Cadastrar
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form
                  onSubmit={handleSignIn}
                  className="space-y-4 animate-fade-in"
                >
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-zinc-300">
                      E-mail
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="transition-all focus:ring-2 focus:ring-purple-400 bg-[#181a2a] border border-zinc-800 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-zinc-300">
                      Senha
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Sua senha"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="transition-all focus:ring-2 focus:ring-purple-400 bg-[#181a2a] border border-zinc-800 text-white"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-purple-400"
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  {/* <div className="text-red-500 text-sm">{errorMessage}</div> */}
                  <Button
                    type="submit"
                    className="w-full transition-all hover:scale-[1.03] bg-purple-700 text-white hover:bg-purple-800"
                    disabled={loading}
                  >
                    {loading ? "Entrando..." : "Entrar"}
                  </Button>
                </form>
                <div className="flex items-center space-x-2 w-full justify-end">
                  <Label
                    htmlFor="lgpd-consent"
                    className="text-sm text-zinc-300"
                  >
                    Esqueceu a senha?{" "}
                    <Button
                      variant="link"
                      className="text-purple-400"
                      onClick={() => setShowResetModal(true)}
                    >
                      Clique aqui
                    </Button>
                  </Label>
                </div>
              </TabsContent>

              <TabsContent value="signup">
                <form
                  onSubmit={handleSignUp}
                  className="space-y-4 animate-fade-in"
                >
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-zinc-300">
                      Nome completo
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Seu nome completo"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="transition-all focus:ring-2 focus:ring-purple-400 bg-[#181a2a] border border-zinc-800 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-zinc-300">
                      E-mail
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="transition-all focus:ring-2 focus:ring-purple-400 bg-[#181a2a] border border-zinc-800 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-zinc-300">
                      Senha
                    </Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Crie uma senha"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className="transition-all focus:ring-2 focus:ring-purple-400 bg-[#181a2a] border border-zinc-800 text-white"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-purple-400"
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-zinc-300">
                      Confirmar senha
                    </Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Confirme sua senha"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="transition-all focus:ring-2 focus:ring-purple-400 bg-[#181a2a] border border-zinc-800 text-white"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="lgpd-consent"
                      checked={lgpdConsent}
                      onCheckedChange={(checked) =>
                        setLgpdConsent(checked as boolean)
                      }
                      required
                      className="border-zinc-800 text-purple-400"
                    />
                    <Label
                      htmlFor="lgpd-consent"
                      className="text-sm text-zinc-300"
                    >
                      Aceito os{" "}
                      <a
                        href="/privacy"
                        className="text-purple-400 hover:underline"
                        target="_blank"
                      >
                        termos de privacidade e LGPD
                      </a>
                    </Label>
                  </div>
                  {/* Feedback visual para erro */}
                  {/* <div className="text-red-500 text-sm">{errorMessage}</div> */}
                  <Button
                    type="submit"
                    className="w-full transition-all hover:scale-[1.03] bg-purple-700 text-white hover:bg-purple-800"
                    disabled={loading || !lgpdConsent}
                  >
                    {loading ? "Cadastrando..." : "Criar conta"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>

          <CardFooter className="text-center text-sm text-zinc-400 animate-fade-in">
            Sistema completo para gestão de talentos e recrutamento
          </CardFooter>
        </Card>
      </div>

      {/* Modal de recuperação de senha */}
      <Dialog open={showResetModal} onOpenChange={setShowResetModal}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
          <DialogHeader>
            <DialogTitle>Recuperar senha</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="email"
              placeholder="Digite seu e-mail"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              disabled={resetLoading}
            />
            <DialogFooter>
              <Button
                onClick={handleResetPassword}
                disabled={!resetEmail || resetLoading}
                className="w-full bg-purple-700 text-white hover:bg-purple-800"
              >
                {resetLoading ? "Enviando..." : "Enviar link de recuperação"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Animations CSS */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-in-up {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pop-in {
          0% { opacity: 0; transform: scale(0.7); }
          80% { opacity: 1; transform: scale(1.05); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.7s cubic-bezier(.4,0,.2,1) both; }
        .animate-slide-in-left { animation: slide-in-left 0.8s cubic-bezier(.4,0,.2,1) both; }
        .animate-slide-in-up { animation: slide-in-up 0.8s cubic-bezier(.4,0,.2,1) both; }
        .animate-pop-in { animation: pop-in 0.6s cubic-bezier(.4,0,.2,1) both; }
      `}</style>
    </div>
  );
}
