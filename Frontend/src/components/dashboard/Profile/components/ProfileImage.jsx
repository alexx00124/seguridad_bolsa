import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "../../../../hooks/useAuth.js";
import { useProfileImage } from "../hooks/useProfileImage.js";
import { uploadsAPI } from "../api/uploads.api.js";
import { useTheme } from "../../../../hooks/useTheme.jsx";
import { ProfileImageCropModal } from "./ProfileImageCropModal.jsx";

// Utilidades de caché por sesión
const getSessionCache = (key) => {
	try {
		const raw = sessionStorage.getItem(key);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
};
const setSessionCache = (key, value) => {
	try {
		sessionStorage.setItem(key, JSON.stringify(value));
	} catch {}
};
const removeSessionCache = (key) => {
	try {
		sessionStorage.removeItem(key);
	} catch {}
};

const ProfileImage = ({ size = 200 }) => {
	const [imageUrl, setImageUrl] = useState(null);
	const [imageLoading, setImageLoading] = useState(true);
	const [imageError, setImageError] = useState(null);
	const [cropFile, setCropFile] = useState(null);
	const [cropOpen, setCropOpen] = useState(false);
	const [cropSaving, setCropSaving] = useState(false);
	const fileInputRef = useRef(null);
	const { user } = useAuth();
	const { uploading, error, uploadImage, deleteImage, clearError } =
		useProfileImage();
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();

	// Obtener userId de forma memoizada para evitar re-renders innecesarios
	const userId = useMemo(() => {
		if (user?.data?.id) return user.data.id;
		if (user?.id) return user.id;
		return null;
	}, [user?.data?.id, user?.id]);

	// Cargar imagen de perfil usando URL firmada
	const loadProfileImage = useCallback(async () => {
		if (!userId) {
			setImageError("ID de usuario requerido");
			setImageLoading(false);
			return;
		}

		try {
			setImageLoading(true);
			setImageError(null);
			// Usar caché de sesión si existe (dataURL o redirect URL)
			const cacheKey = `bolsa_empleo_profile_image_${userId}`;
			const cached = getSessionCache(cacheKey);
			if (cached?.dataUrl) {
				setImageUrl(cached.dataUrl);
				setImageLoading(false);
				return;
			} else if (cached?.url && cached.type === "redirect") {
				setImageUrl(cached.url);
				setImageLoading(false);
				return;
			}

			// Usar endpoint de proxy para evitar problemas de CORS con S3
			const blob = await uploadsAPI.getProfileImageContent();
			if (!blob || blob.size === 0) {
				// No hay imagen - esto es normal para usuarios nuevos
				setImageError(null);
				setImageUrl(null);
				setSessionCache(cacheKey, {
					url: null,
					dataUrl: null,
					type: "none",
					timestamp: Date.now(),
				});
				return;
			}
			const dataUrl = await new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onloadend = () => resolve(reader.result);
				reader.onerror = reject;
				reader.readAsDataURL(blob);
			});
			setImageUrl(dataUrl);
			setSessionCache(cacheKey, {
				dataUrl,
				type: "dataurl",
				timestamp: Date.now(),
			});
		} catch (err) {
			// Solo loguear errores que no sean 404 (no tener imagen es normal)
			if (err?.response?.status !== 404) {
				console.error("Error cargando imagen:", err);
			}
			if (err?.response?.status === 404) {
				// No hay imagen - esto es normal, no es un error
				setImageError(null);
				setImageUrl(null);
			} else if (err?.response?.status === 401) {
				setImageError("No autorizado - Inicia sesión");
			} else {
				setImageError("Error de conexión");
			}
		} finally {
			setImageLoading(false);
		}
	}, [userId]); // Memoizar con userId como dependencia

	// Cargar imagen cuando cambie el userId (limpiar estado anterior primero)
	useEffect(() => {
		// Limpiar estado anterior cuando cambia el userId
		setImageUrl(null);
		setImageError(null);
		setImageLoading(true);

		if (userId) {
			loadProfileImage();
		} else {
			setImageError("ID de usuario requerido");
			setImageLoading(false);
		}
	}, [userId, loadProfileImage]);

	// Limpiar blob URL cuando el componente se desmonte
	useEffect(() => {
		return () => {
			// Defensa: si por alguna razón se creó un blob URL, revocarlo (ya no usamos blob en caché)
			if (imageUrl?.startsWith("blob:")) {
				try {
					URL.revokeObjectURL(imageUrl);
				} catch {}
			}
		};
	}, [imageUrl]);

	const handleFileSelect = (event) => {
		const file = event.target.files[0];
		if (!file) {
			return;
		}
		const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
		if (!allowedTypes.includes(file.type)) {
			alert("Tipo de archivo no permitido. Solo se permite PNG o JPG");
			event.target.value = "";
			return;
		}
		setCropFile(file);
		setCropOpen(true);
		event.target.value = "";
	};

	const handleCropCancel = () => {
		setCropOpen(false);
		setCropFile(null);
	};

	const handleCropSave = async (blob) => {
		setCropSaving(true);
		clearError();
		if (!blob) {
			setCropSaving(false);
			return;
		}
		if (blob.size > 2 * 1024 * 1024) {
			setCropSaving(false);
			setImageError("La imagen supera el tamaño máximo permitido (2MB).");
			return;
		}
		const croppedFile = new File([blob], `profile-${Date.now()}.jpg`, {
			type: blob.type || "image/jpeg",
		});
		const result = await uploadImage(croppedFile);
		if (result.success) {
			setImageError(null);
			removeSessionCache(`bolsa_empleo_profile_image_${userId}`);
			await loadProfileImage();
			setCropOpen(false);
			setCropFile(null);
		}
		setCropSaving(false);
	};

	const handleDelete = async () => {
		if (
			window.confirm(
				"¿Estás seguro de que quieres eliminar tu imagen de perfil?",
			)
		) {
			const result = await deleteImage();
			if (result.success) {
				setImageError("Imagen no encontrada");
				removeSessionCache(`bolsa_empleo_profile_image_${userId}`);
				loadProfileImage();
			}
		}
	};

	const triggerFileInput = () => {
		fileInputRef.current?.click();
	};

	// Si no hay userId, no mostrar nada
	if (!userId) {
		return (
			<div
				className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-xl shadow-lg border ${theme.border} overflow-hidden p-6`}
			>
				<div className="text-center">
					<div className="mx-auto mb-4" style={{ width: size, height: size }}>
						<div
							className={`${isDark ? "bg-gray-700" : "bg-gray-200"} w-full h-full rounded-full flex items-center justify-center`}
						>
							<span className={`${theme.textMuted} text-sm`}>Sin usuario</span>
						</div>
					</div>
					<p className={`${theme.textMuted} text-sm`}>
						Inicia sesión para ver tu imagen
					</p>
				</div>
			</div>
		);
	}

	return (
		<>
			<div
				className={`${
					isDark
						? `bg-gray-800 rounded-xl shadow-lg border ${theme.border} overflow-hidden`
						: "bg-white rounded-xl shadow-md border border-blue-100 overflow-hidden"
				}`}
			>
				<div
					className={`${
						isDark
							? `bg-gray-800 border-b ${theme.border}`
							: "bg-blue-950 border-b border-blue-900"
					} px-6 py-4`}
				>
					<h2
						className={`text-xl font-semibold ${
							isDark ? theme.text : "text-white"
						} flex items-center`}
					>
						<svg
							aria-hidden="true"
							focusable="false"
							className="w-6 h-6 mr-2"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
							/>
						</svg>
						Imagen de Perfil
					</h2>
				</div>

				<div className="p-6">
					{error && (
						<div
							className={`mb-4 p-3 ${isDark ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200"} rounded-lg`}
						>
							<div className="flex items-center">
								<svg
									aria-hidden="true"
									focusable="false"
									className={`w-4 h-4 ${isDark ? "text-gray-300" : "text-gray-700"} mr-2`}
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
								<p className={`text-sm ${theme.text}`}>{error}</p>
							</div>
						</div>
					)}

					<div className="text-center">
						<div
							className="relative mx-auto mb-6"
							style={{ width: size, height: size }}
						>
							{imageLoading && (
								<div
									className={`absolute inset-0 ${isDark ? "bg-gray-700" : "bg-gray-100"} rounded-full flex items-center justify-center`}
								>
									<div
										className={`animate-spin rounded-full h-8 w-8 border-b-2 ${isDark ? "border-gray-300" : "border-gray-700"}`}
									></div>
								</div>
							)}

							{imageError ? (
								<div className="relative">
									<div
										className={`w-full h-full rounded-full ${isDark ? "bg-gray-700 border-gray-600" : "bg-gray-200 border-gray-200"} flex items-center justify-center border-4 shadow-lg opacity-50`}
									>
										<span className={`${theme.textMuted} text-sm`}>
											Sin imagen
										</span>
									</div>
									<div className="absolute bottom-0 left-0 right-0 text-center">
										<small
											className={`text-xs ${isDark ? "text-gray-200 bg-gray-800" : "text-gray-700 bg-white"} px-2 py-1 rounded`}
										>
											{imageError}
										</small>
									</div>
								</div>
							) : (
								<img
									src={imageUrl}
									alt="Imagen de perfil"
									onError={() => setImageError("Error cargando imagen")}
									className={`w-full h-full rounded-full object-cover border-4 ${isDark ? "border-gray-600" : "border-gray-200"} shadow-lg`}
									style={{ display: imageLoading ? "none" : "block" }}
								/>
							)}

							{/* Overlay para hover */}
							<button
								type="button"
								aria-label="Cambiar imagen"
								className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 rounded-full transition-all duration-200 flex items-center justify-center opacity-0 hover:opacity-100 cursor-pointer"
								onClick={triggerFileInput}
							>
								<svg
									aria-hidden="true"
									focusable="false"
									className="w-8 h-8 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0118.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
									/>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
									/>
								</svg>
							</button>
						</div>

						<div className="space-y-3">
							<button
								type="button"
								onClick={triggerFileInput}
								disabled={uploading}
								className={`w-full px-4 py-2 ${
									isDark
										? "bg-gray-700 text-gray-100 hover:bg-gray-600"
										: "bg-yellow-400 text-slate-900 hover:bg-yellow-300"
								} font-medium rounded-lg disabled:opacity-50 flex items-center justify-center transition-colors duration-200`}
							>
								{uploading ? (
									<>
										<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
										Subiendo...
									</>
								) : (
									<>
										<svg
											aria-hidden="true"
											focusable="false"
											className="w-4 h-4 mr-2"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
											/>
										</svg>
										{imageError ? "Subir Imagen" : "Cambiar Imagen"}
									</>
								)}
							</button>

							{!imageError && imageUrl && (
								<button
									type="button"
									onClick={handleDelete}
									disabled={uploading}
									className={`w-full px-4 py-2 ${
										isDark
											? "bg-gray-700 text-gray-100 hover:bg-gray-600"
											: "bg-red-600 text-white hover:bg-red-700"
									} font-medium rounded-lg disabled:opacity-50 flex items-center justify-center transition-colors duration-200`}
								>
									<svg
										aria-hidden="true"
										focusable="false"
										className="w-4 h-4 mr-2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
										/>
									</svg>
									Eliminar Imagen
								</button>
							)}
						</div>

						<input
							ref={fileInputRef}
							type="file"
							accept="image/png,image/jpeg,image/jpg"
							onChange={handleFileSelect}
							className="hidden"
						/>

						<p className={`text-xs ${theme.textMuted} mt-4`}>
							Formatos soportados: PNG, JPG. Máximo 2MB.
						</p>
					</div>
				</div>
			</div>
			{cropOpen && cropFile && (
				<ProfileImageCropModal
					file={cropFile}
					onCancel={handleCropCancel}
					onSave={handleCropSave}
					isProcessing={uploading || cropSaving}
				/>
			)}
		</>
	);
};

export { ProfileImage };
