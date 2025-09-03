import React, { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function getErrorMessage(search) {
  const params = new URLSearchParams(search);
  const errorDesc = params.get("error_description");
  if (errorDesc) {
    return decodeURIComponent(errorDesc.replace(/\+/g, " "));
  }
  return null;
}

function getToken(search) {
  const params = new URLSearchParams(search);
  return { token: params.get("token"), email: params.get("email") };
}

export default function RecuperarSenha() {
  const location = useLocation();
  const navigate = useNavigate();
  const errorMsg = getErrorMessage(location.search);
  const { token, email } = getToken(location.search);

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleReset = async () => {
    setLoading(true);
    setFeedback("");
    try {
      const res = await fetch("http://localhost:4000/api/candidates/renew-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email, password }),
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        setSuccess(true);
        setFeedback(
          "Senha redefinida com sucesso! Faça login com sua nova senha."
        );
        setTimeout(() => navigate("/auth"), 3000);
      } else {
        setFeedback(data.error || "Erro ao atualizar senha.");
      }
    } catch (err) {
      setLoading(false);
      setFeedback("Erro de conexão com o servidor.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white">
      <Card className="max-w-md w-full bg-[#181a2a] border border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white">Recuperação de Senha</CardTitle>
        </CardHeader>
        <CardContent>
          {errorMsg ? (
            <p className="mb-4 text-zinc-300">{errorMsg}</p>
          ) : success ? (
            <p className="mb-4 text-green-400">{feedback}</p>
          ) : (
            <>
              <p className="mb-4 text-zinc-300">
                Digite sua nova senha abaixo para concluir a recuperação.
              </p>
              <Input
                type="password"
                placeholder="Nova senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mb-4"
                disabled={loading}
              />
              <Button
                className="bg-purple-700 hover:bg-purple-800 text-white w-full"
                onClick={handleReset}
                disabled={loading || password.length < 6}
              >
                {loading ? "Salvando..." : "Redefinir senha"}
              </Button>
              {feedback && <p className="mt-2 text-red-400">{feedback}</p>}
            </>
          )}
          <Link to="/auth">
            <Button className="bg-purple-700 hover:bg-purple-800 text-white w-full mt-4">
              Voltar para login
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
