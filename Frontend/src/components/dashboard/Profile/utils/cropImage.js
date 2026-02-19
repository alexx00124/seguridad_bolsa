const MAX_SIZE_BYTES = 2 * 1024 * 1024;
const DEFAULT_OUTPUT_SIZE = 512;
const MIN_QUALITY = 0.6;
const QUALITY_STEP = 0.05;

const createImage = (url) =>
	new Promise((resolve, reject) => {
		const image = new Image();
		image.addEventListener("load", () => resolve(image));
		image.addEventListener("error", (error) => reject(error));
		image.src = url;
	});

const getRadianAngle = (degreeValue) => (degreeValue * Math.PI) / 180;

const canvasToBlob = (canvas, quality) =>
	new Promise((resolve) => {
		canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
	});

const drawScaledImage = (sourceCanvas, size) => {
	const outputCanvas = document.createElement("canvas");
	outputCanvas.width = size;
	outputCanvas.height = size;
	const ctx = outputCanvas.getContext("2d");
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, size, size);
	ctx.drawImage(sourceCanvas, 0, 0, size, size);
	return outputCanvas;
};

const compressCanvas = async (canvas) => {
	let quality = 0.9;
	let blob = await canvasToBlob(canvas, quality);
	while (blob && blob.size > MAX_SIZE_BYTES && quality > MIN_QUALITY) {
		quality -= QUALITY_STEP;
		blob = await canvasToBlob(canvas, quality);
	}
	return blob;
};

export const getCroppedImage = async (
	file,
	crop,
	rotation = 0,
	outputSize = DEFAULT_OUTPUT_SIZE,
) => {
	if (!crop) {
		throw new Error("No se pudo obtener el recorte.");
	}

	const image = await createImage(URL.createObjectURL(file));
	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d");
	const maxSize = Math.max(image.width, image.height);
	const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

	canvas.width = safeArea;
	canvas.height = safeArea;

	ctx.translate(safeArea / 2, safeArea / 2);
	ctx.rotate(getRadianAngle(rotation));
	ctx.translate(-safeArea / 2, -safeArea / 2);
	ctx.drawImage(
		image,
		(safeArea - image.width) / 2,
		(safeArea - image.height) / 2,
	);

	const cropCanvas = document.createElement("canvas");
	cropCanvas.width = crop.width;
	cropCanvas.height = crop.height;
	const cropCtx = cropCanvas.getContext("2d");

	cropCtx.drawImage(
		canvas,
		(safeArea - image.width) / 2 + crop.x,
		(safeArea - image.height) / 2 + crop.y,
		crop.width,
		crop.height,
		0,
		0,
		crop.width,
		crop.height,
	);

	let outputCanvas = drawScaledImage(cropCanvas, outputSize);
	let blob = await compressCanvas(outputCanvas);

	if (blob && blob.size > MAX_SIZE_BYTES && outputSize > 400) {
		outputCanvas = drawScaledImage(cropCanvas, 400);
		blob = await compressCanvas(outputCanvas);
	}

	if (!blob) {
		throw new Error("No se pudo procesar la imagen.");
	}

	return blob;
};
