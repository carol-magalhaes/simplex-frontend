import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import { FiAlertCircle, FiLock, FiMail } from "react-icons/fi";
import Button from "../components/Button";
import { HeaderAuth } from "../components/HeaderAuth";
import { loginWithBackend, saveAuthSession } from "../services/authApi";

const Login = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Informe e-mail e senha para entrar.");
      return;
    }

    setIsLoading(true);
    try {
      const session = await loginWithBackend(email.trim(), password);
      saveAuthSession(session);
      navigate("/dashboard");
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Não foi possível autenticar. Verifique as credenciais e tente novamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen min-h-dvh bg-slate-50">
      <HeaderAuth />

      <div className="grow flex justify-center items-center px-4 py-8 sm:px-6">
        <form
          onSubmit={handleLogin}
          className="flex flex-col bg-white w-full max-w-md gap-4 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm"
        >
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 text-center mb-1">Login</h1>
            <p className="text-center text-xs text-slate-400">
              Entre para acessar o ambiente do solver
            </p>
          </div>

          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <FiMail size={18} />
            </div>
            <input
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-3 py-3 text-sm sm:text-base border border-slate-300 rounded-lg outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition"
            />
          </div>

          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <FiLock size={18} />
            </div>
            <input
              type={passwordVisible ? "text" : "password"}
              placeholder="Sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-3 text-sm sm:text-base border border-slate-300 rounded-lg outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition"
            />
            <button
              type="button"
              onClick={() => setPasswordVisible(!passwordVisible)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-purple-600 transition cursor-pointer"
            >
              {passwordVisible ? <FaRegEyeSlash size={18} /> : <FaRegEye size={18} />}
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              <div>
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="mt-2 text-xs font-bold text-red-800 underline underline-offset-2"
                >
                  Continuar em modo demonstração
                </button>
              </div>
            </div>
          )}

          <Button label={isLoading ? "Entrando..." : "Entrar"} type="submit" disabled={isLoading} />

          <p className="text-xs sm:text-sm text-slate-600 text-center mt-1">
            Não tem uma conta?{" "}
            <Link to="/register">
              <span className="text-purple-600 font-semibold hover:underline">Cadastre-se aqui.</span>
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
