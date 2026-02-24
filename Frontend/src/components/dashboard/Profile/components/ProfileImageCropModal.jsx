import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Cropper from "react-easy-crop";
import { getCroppedImage } from "../utils/cropImage.js";

const DEFAULT_OUTPUT_SIZE = 512;

export const ProfileImageCropModal = ({
	file,
	onCancel,
	onSave,
	isProcessing,
}) => {
	const [crop, setCrop] = useState({ x: 0, y: 0 });
	const [zoom, setZoom] = useState(1);
	const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
	const [error, setError] = useState(null);
	const [imageUrl, setImageUrl] = useState(null);

	useEffect(() => {
		const url = URL.createObjectURL(file);
		setImageUrl(url);
		return () => {
			URL.revokeObjectURL(url);
		};
	}, [file]);

	useEffect(() => {
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = previousOverflow;
		};
	}, []);

	const onCropComplete = useCallback((_area, areaPixels) => {
		setCroppedAreaPixels(areaPixels);
	}, []);

	const handleSave = async () => {
		setError(null);
		try {
			const blob = await getCroppedImage(
				file,
				croppedAreaPixels,
				0,
				DEFAULT_OUTPUT_SIZE,
			);
			await onSave(blob);
		} catch (err) {
			setError(err?.message || "No se pudo recortar la imagen.");
		}
	};

	const modal = (
		<div className="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/95 p-4">
			<div className="w-full max-w-xl rounded-xl bg-white shadow-xl relative">
				<div className="border-b border-gray-200 px-5 py-4">
					<h3 className="text-lg font-semibold text-gray-900">
						Editar imagen de perfil
					</h3>
					<p className="text-sm text-gray-500">
						Ajusta el encuadre y el zoom antes de guardar.
					</p>
				</div>

				<div className="px-5 py-4">
					<div className="relative h-80 w-full overflow-hidden rounded-lg bg-gray-100">
						{imageUrl ? (
							<Cropper
								image={imageUrl}
								crop={crop}
								zoom={zoom}
								aspect={1}
								cropShape="round"
								onCropChange={setCrop}
								onZoomChange={setZoom}
								onCropComplete={onCropComplete}
								restrictPosition={false}
							/>
						) : (
							<div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
								Cargando imagen...
							</div>
						)}
					</div>

					<div className="mt-4 space-y-3">
						<label className="block text-sm font-medium text-gray-700">
							Zoom
							<input
								type="range"
								min="1"
								max="3"
								step="0.05"
								value={zoom}
								onChange={(event) => setZoom(Number(event.target.value))}
								className="mt-2 w-full"
							/>
						</label>
					</div>

					{error && <p className="mt-3 text-sm text-red-600">{error}</p>}
				</div>

				<div className="flex items-center justify-end gap-3 border-t border-gray-200 px-5 py-4">
					<button
						type="button"
						onClick={onCancel}
						className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
						disabled={isProcessing}
					>
						Cancelar
					</button>
					<button
						type="button"
						onClick={handleSave}
						className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white"
						disabled={isProcessing}
					>
						{isProcessing ? "Guardando..." : "Guardar"}
					</button>
				</div>
			</div>
		</div>
	);

	if (typeof document === "undefined") {
		return null;
	}

	return createPortal(modal, document.body);
};
