import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContextt";

export const InactivityWarning = () => {
	const { inactivityWarning, extendSession } = useAuth();
	const [timeLeft, setTimeLeft] = useState(inactivityWarning);

	useEffect(() => {
		if (inactivityWarning) {
			setTimeLeft(inactivityWarning);
			const interval = setInterval(() => {
				setTimeLeft((prev) => Math.max(0, prev - 1));
			}, 60000);
			return () => clearInterval(interval);
		}
	}, [inactivityWarning]);

	if (!inactivityWarning) return null;

	return (
		<div className="fixed bottom-4 right-4 z-50 max-w-sm bg-yellow-50 border border-yellow-300 rounded-lg shadow-lg p-4">
			<div className="flex items-start">
				<div className="flex-shrink-0">
					<svg
						className="h-5 w-5 text-yellow-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<title>Advertencia</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
						/>
					</svg>
				</div>
				<div className="ml-3 flex-1">
					<h3 className="text-sm font-medium text-yellow-800">
						Sesion por expirar
					</h3>
					<p className="mt-1 text-sm text-yellow-700">
						Tu sesion se cerrara en {timeLeft} minuto(s) por inactividad.
					</p>
					<button
						type="button"
						onClick={extendSession}
						className="mt-2 text-sm font-medium text-yellow-800 hover:text-yellow-900 underline cursor-pointer"
					>
						Continuar sesion
					</button>
				</div>
			</div>
		</div>
	);
};
