import { useState, useCallback, useRef } from "react";

export function useSpeechRecognition() {
	const [isListening, setIsListening] = useState(false);
	const [transcript, setTranscript] = useState("");
	const [error, setError] = useState("");
	const recognitionRef = useRef(null);

	// Verificar soporte de navegador
	const isSupported = () => {
		return "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
	};

	const startListening = useCallback((lang = "es-ES") => {
		return new Promise((resolve, reject) => {
			if (!isSupported()) {
				reject(new Error("Tu navegador no soporta reconocimiento de voz."));
				return;
			}

			try {
				const SpeechRecognition =
					window.SpeechRecognition || window.webkitSpeechRecognition;
				const recognition = new SpeechRecognition();
				recognitionRef.current = recognition;

				recognition.continuous = false;
				recognition.interimResults = false;
				recognition.lang = lang;
				recognition.maxAlternatives = 1;

				setError("");
				setTranscript("");
				setIsListening(true);

				recognition.onresult = (event) => {
					const result = event.results[0][0].transcript;
					setTranscript(result);
					resolve(result);
				};

				recognition.onend = () => {
					setIsListening(false);
				};

				recognition.onerror = (event) => {
					setIsListening(false);
					const errorMessage =
						event.error === "not-allowed"
							? "Acceso al micrófono denegado."
							: "Error de reconocimiento de voz.";
					setError(errorMessage);
					reject(new Error(errorMessage));
				};

				recognition.start();
			} catch (err) {
				setIsListening(false);
				setError("Error al inicializar reconocimiento de voz.");
				reject(err);
			}
		});
	}, []);

	const stopListening = useCallback(() => {
		if (recognitionRef.current && isListening) {
			recognitionRef.current.stop();
		}
	}, [isListening]);

	return {
		isListening,
		transcript,
		error,
		isSupported: isSupported(),
		startListening,
		stopListening,
	};
}
