import { useNavigate } from "react-router-dom";
import { useState } from "react";

import { AuthRedirect } from "../../components/common/AuthRedirect/AuthRedirect.jsx";
import { LogoLayout } from "../../assets/layout/LogoLayout.jsx";
import { House } from "lucide-react";
import { EmailLogin } from "../../components/auth/AuthForms/EmailLogin.jsx";
import { EmailRegister } from "../../components/auth/AuthForms/EmailRegister.jsx";

export const LoginPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState("login");

  const handleChange = () => setForm((f) => (f === "login" ? "register" : "login"));

  const handleHomeClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      navigate("/");
    } catch (error) {
      console.error("Error con navigate:", error);
      window.location.href = "/";
    }
  };

  return (
    <AuthRedirect>
      {/* Fondo */}
      <div className="relative min-h-screen bg-radial from-slate-50 from-50% to-slate-300">
        {/* Header flotante (responsive) */}
        <div className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between">
          <div className="pointer-events-auto">
            <LogoLayout />
          </div>

          <button
            onClick={handleHomeClick}
            type="button"
            className=" relative z-50 bg-white/95 hover:bg-white p-3 rounded-full shadow-lg transition cursor-pointer"
            title="Ir al inicio"
          >
            <House className="text-slate-800" />
          </button>
        </div>

        {/* Contenido centrado */}
        <div className="relative z-10 min-h-screen flex items-center justify-center py-24 sm:py-28">
          {/* Tarjeta */}
          <div
            className="
              w-full
              max-w-md
              sm:max-w-xl
              md:max-w-4xl
              2xl:max-w-7xl
              bg-white
              rounded-2xl sm:rounded-3xl md:rounded-[60px]
              shadow-2xl
              overflow-hidden
							px-0 md:px-10
							py-0 md:py-6
							border border-slate-200 
            "
          >
            <div className="grid grid-cols-1 lg:grid-cols-2">
              {/* Izquierda */}
              <div className="flex flex-col items-center justify-center px-8 md:px-0 2xl:pl-3 py-10 sm:py-12 md:py-14">
                <div className="w-full text-center lg:text-left">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800">
                    {form === "login" ? "Bienvenido" : "Regístrate"}
                  </h1>

                  <p className="mt-2 text-sm sm:text-base text-slate-500">
                    Por favor ingresa tus datos para{" "}
                    {form === "login" ? "iniciar sesión" : "registrarte"}.
                  </p>
                </div>

                <div className="mt-7 w-full">
                  {form === "login" ? <EmailLogin /> : <EmailRegister />}
                </div>

                {/* Separador */}
                <div className="my-6 flex w-full max-w-md items-center gap-4">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-xs text-slate-400">O</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                {/* Toggle */}
                <div className="w-full max-w-md flex justify-center lg:text-left text-sm text-slate-600">
                  {form === "login" ? (
                    <p>
                      ¿No tienes una cuenta?{" "}
                      <button
                        type="button"
                        onClick={handleChange}
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        Regístrate
                      </button>
                    </p>
                  ) : (
                    <p>
                      ¿Ya tienes una cuenta?{" "}
                      <button
                        type="button"
                        onClick={handleChange}
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        Iniciar sesión
                      </button>
                    </p>
                  )}
                </div>
              </div>

              {/* Derecha (solo en pantallas grandes) */}
              <div className="hidden lg:block py-6 pl-10 pr-3">
                <div className="h-full w-full rounded-[50px] ring-2 ring-slate-200 overflow-hidden">
                  <img
                    src="/auth-img.jpg"
                    alt="Visual"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

				<div className="absolute inset-0 pointer-events-none z-0">
					<div className="absolute top-20 left-20 w-24 h-24 bg-blue-600 rounded-full opacity-10"></div>
					<div className="absolute top-1/3 right-1/4 w-8 h-8 bg-blue-500 rounded-full opacity-12"></div>
					<div className="absolute bottom-32 right-16 w-16 h-16 bg-slate-700 rounded-full opacity-8"></div>
					<div className="absolute bottom-1/4 left-1/4 w-12 h-12 bg-slate-600 rounded-full opacity-10"></div>
				</div>
      </div>
    </AuthRedirect>
  );
};
