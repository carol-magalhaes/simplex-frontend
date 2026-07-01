import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import { FiAlertCircle, FiLock, FiMail } from "react-icons/fi";
import { IoPersonOutline } from "react-icons/io5";
import Button from "../components/Button";
import { HeaderAuth } from "../components/HeaderAuth";
import { registerWithBackend, saveAuthSession } from "../services/authApi";

const Register = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Informe e-mail e senha para cadastrar.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("A confirmação de senha precisa ser igual à senha.");
      return;
    }

    setIsLoading(true);
    try {
      const session = await registerWithBackend({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        passwordConfirmation,
      });
      saveAuthSession(session);
      navigate("/dashboard");
    } catch (registerError) {
      setError(
        registerError instanceof Error
          ? registerError.message
          : "Não foi possível criar a conta. Verifique os dados e tente novamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen min-h-dvh flex-col bg-slate-50">
      <HeaderAuth />

      <div className="grow flex items-center justify-center px-4 py-8 sm:px-6">
        <form
          onSubmit={handleRegister}
          className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <h1 className="mb-1 text-center text-xl font-bold text-slate-900 sm:text-2xl">Cadastro</h1>
            <p className="text-center text-xs text-slate-400">
              Crie sua conta para acessar o ambiente do solver
            </p>
          </div>

          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <IoPersonOutline size={20} />
            </div>
            <input
              type="text"
              placeholder="Nome"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-purple-600 focus:ring-1 focus:ring-purple-600 sm:text-base"
            />
          </div>

          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <FiMail size={20} />
            </div>
            <input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-purple-600 focus:ring-1 focus:ring-purple-600 sm:text-base"
            />
          </div>

          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <FiLock size={20} />
            </div>
            <input
              type={passwordVisible ? "text" : "password"}
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-10 text-sm outline-none transition focus:border-purple-600 focus:ring-1 focus:ring-purple-600 sm:text-base"
            />
            <button
              type="button"
              onClick={() => setPasswordVisible(!passwordVisible)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-purple-600 transition cursor-pointer"
            >
              {passwordVisible ? <FaRegEyeSlash size={20} /> : <FaRegEye size={20} />}
            </button>
          </div>

          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <FiLock size={20} />
            </div>
            <input
              type={passwordVisible ? "text" : "password"}
              placeholder="Confirmar senha"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-10 text-sm outline-none transition focus:border-purple-600 focus:ring-1 focus:ring-purple-600 sm:text-base"
            />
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

          <Button label={isLoading ? "Cadastrando..." : "Cadastrar"} type="submit" disabled={isLoading} />

          <div className="flex justify-center mt-2">
            <p className="text-center text-sm text-slate-600">
              Já tem conta?{" "}
              <Link to="/login">
                <span className="text-purple-600 font-semibold hover:underline">Entre aqui.</span>
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
