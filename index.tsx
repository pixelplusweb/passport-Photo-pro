import React, { useState, useCallback, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Modality } from "@google/genai";
import Cropper from 'react-easy-crop';
import type { Point, Area } from 'react-easy-crop';

// SVG Icons for a professional look
const IconTune = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14 4a1 1 0 0 1 1 1v1h3a1 1 0 1 1 0 2h-3v1a1 1 0 1 1-2 0V8h-3a1 1 0 0 1 0-2h3V5a1 1 0 0 1 1-1zM4 14a1 1 0 0 1 1-1h1v-3a1 1 0 1 1 2 0v3h1a1 1 0 1 1 0 2H8v3a1 1 0 1 1-2 0v-3H5a1 1 0 0 1-1-1zm14 3a1 1 0 1 0-2 0v1h-3a1 1 0 1 0 0 2h3v1a1 1 0 1 0 2 0v-1h3a1 1 0 1 0 0-2h-3v-1z" /></svg>;
const IconChevron = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M12.53 16.28a.75.75 0 0 1-1.06 0l-7.5-7.5a.75.75 0 0 1 1.06-1.06L12 14.69l6.97-6.97a.75.75 0 1 1 1.06 1.06l-7.5 7.5Z" clipRule="evenodd" /></svg>;
const IconSparkle = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.321l5.522.802a.563.563 0 0 1 .311.956l-4 4.01a.562.562 0 0 0-.162.498l.942 5.657a.563.563 0 0 1-.815.592l-4.93-2.652a.563.563 0 0 0-.52 0l-4.93 2.652a.562.562 0 0 1-.815-.592l.942-5.657a.562.562 0 0 0-.162-.498l-4-4.01a.563.563 0 0 1 .311-.956l5.522-.802a.563.563 0 0 0 .475-.321L11.48 3.5Z" /></svg>;
const IconShirt = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c-.88 0-1.647.16-2.36.452a2.003 2.003 0 0 0-1.353 2.032L9 9l-2.647 3.308a2.001 2.001 0 0 0 .148 2.653l1.83 1.464A4.01 4.01 0 0 0 12 18a4.01 4.01 0 0 0 3.669-1.575l1.83-1.464a2 2 0 0 0 .148-2.653L15 9l.713-4.516a2 2 0 0 0-1.353-2.032C13.647 2.16 12.88 2 12 2zM9.5 20.5a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-2h-5v2z" /></svg>;
const IconPalette = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-2a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm-4.39-1.61a1 1 0 0 1-1.414-1.414l1.06-1.061a1 1 0 1 1 1.415 1.414l-1.06 1.06zm8.781 0a1 1 0 0 1-1.415-1.414l1.06-1.06a1 1 0 1 1 1.415 1.414l-1.06 1.06zM12 7a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4zm-2.828 6a1 1 0 0 1 0-1.414l.353-.354a2 2 0 1 1 2.828 2.828l-.353-.353a1 1 0 0 1-1.414-1.415l.707-.707a1 1 0 1 1 1.414 1.414l-.707.707a3.001 3.001 0 1 1-4.242-4.242l.707-.707a1 1 0 1 1 1.414 1.414l-.707.707a2 2 0 1 1 2.828 2.828l.353-.353a1 1 0 0 1 1.414 0l.353.353a2 2 0 1 1-2.828 2.828l-.354-.353a1 1 0 0 1 0-1.414z" /></svg>;
const IconUpload = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.75 7.666V18a.75.75 0 0 1-1.5 0V7.666L8.903 9.97a.75.75 0 1 1-1.06-1.06l3.5-3.5a.75.75 0 0 1 1.06 0l3.5 3.5a.75.75 0 1 1-1.06 1.06l-2.347-2.304Z M3.375 15a.75.75 0 0 0 0 1.5h17.25a.75.75 0 0 0 0-1.5H3.375Z"/></svg>;
const IconReset = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4a8 8 0 0 0-6.88 12.16l-1.57 1.57a.75.75 0 1 0 1.06 1.06l1.68-1.68A8 8 0 1 0 12 4Zm-1.5 3.5a.75.75 0 0 1 .75.75v3.69l2.28 2.28a.75.75 0 1 1-1.06 1.06l-2.5-2.5a.75.75 0 0 1-.22-.53V8.25a.75.75 0 0 1 .75-.75Z" /></svg>


const App = () => {
    const [originalImage, setOriginalImage] = useState<File | null>(null);
    const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [croppedImage, setCroppedImage] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [qualityWarnings, setQualityWarnings] = useState<string[]>([]);
    const [clothingStyle, setClothingStyle] = useState<'suit_with_tie' | 'suit_no_tie' | 'original'>('suit_with_tie');
    const [backgroundColor, setBackgroundColor] = useState<string>('#ffffff');
    const [isControlsVisible, setIsControlsVisible] = useState(true);
    const [isDragging, setIsDragging] = useState(false);
    
    // Cropping state
    const [isCropping, setIsCropping] = useState(false);
    const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const passportSizes = {
        '35x45': { width: 413, height: 531, label: '3.5 x 4.5 cm (EU, UK, etc.)' },
        '2x2': { width: 600, height: 600, label: '2 x 2 in (USA, India)' },
        '33x48': { width: 390, height: 567, label: '3.3 x 4.8 cm (China)' },
        '50x70': { width: 591, height: 827, label: '5 x 7 cm (Canada)' },
    };
    const [selectedSizeKey, setSelectedSizeKey] = useState<string>('35x45');
    
    const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const getCroppedImg = async (imageSrc: string, pixelCrop: Area): Promise<string> => {
        const image = new Image();
        image.src = imageSrc;
        await new Promise<void>((resolve) => { image.onload = () => resolve(); });
    
        const canvas = document.createElement('canvas');
        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;
        const ctx = canvas.getContext('2d');
    
        if (!ctx) throw new Error('Could not get canvas context');
    
        ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);
        return canvas.toDataURL('image/jpeg');
    };

    const handleSaveCrop = async () => {
        if (!generatedImage || !croppedAreaPixels) return;
        try {
            const croppedImageUrl = await getCroppedImg(generatedImage, croppedAreaPixels);
            setCroppedImage(croppedImageUrl);
            setIsCropping(false);
        } catch (e) {
            console.error(e);
            setError("Could not crop the image. Please try again.");
        }
    };

    const checkImageQuality = (imageUrl: string): Promise<string[]> => {
        return new Promise((resolve) => {
            const warnings: string[] = [];
            const img = new Image();
            img.onload = () => {
                const MIN_RESOLUTION = 600;
                const BRIGHTNESS_THRESHOLD = 70;
                const BLUR_THRESHOLD = 100;
                const SYMMETRY_THRESHOLD = 20;

                if (img.width < MIN_RESOLUTION || img.height < MIN_RESOLUTION) {
                    warnings.push(`Image is small (${img.width}x${img.height}px). We'll enhance it for better results.`);
                }

                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                if (!ctx) { resolve([]); return; }
                ctx.drawImage(img, 0, 0);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const { data, width, height } = imageData;

                let totalBrightness = 0, redEyePixels = 0, leftBrightness = 0, rightBrightness = 0;
                const midPointX = Math.floor(width / 2);

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i], g = data[i + 1], b = data[i + 2];
                    const brightness = (r + g + b) / 3;
                    totalBrightness += brightness;

                    if (r > 150 && r > (g + b) * 1.8) redEyePixels++;
                    
                    const x = (i / 4) % width;
                    if (x < midPointX) leftBrightness += brightness;
                    else rightBrightness += brightness;
                }
                
                if (totalBrightness / (data.length / 4) < BRIGHTNESS_THRESHOLD) {
                    warnings.push("Image appears dark. Try a photo with better lighting.");
                }
                if (Math.abs((leftBrightness / (midPointX * height)) - (rightBrightness / ((width - midPointX) * height))) > 20) {
                    warnings.push("Lighting may be uneven. Look for a spot with balanced light.");
                }
                if (redEyePixels > 10 && redEyePixels < (width * height * 0.001)) {
                    warnings.push("Red-eye effect may be present. We will attempt to correct it.");
                }

                const grayData = [];
                for (let i = 0; i < data.length; i += 4) grayData.push(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
                
                const laplacian = [0, 1, 0, 1, -4, 1, 0, 1, 0];
                const laplacianValues: number[] = [];
                for (let y = 1; y < height - 1; y++) {
                    for (let x = 1; x < width - 1; x++) {
                        let conv = 0;
                        for (let ly = -1; ly <= 1; ly++) for (let lx = -1; lx <= 1; lx++) {
                            conv += grayData[(y + ly) * width + (x + lx)] * laplacian[(ly + 1) * 3 + (lx + 1)];
                        }
                        laplacianValues.push(conv);
                    }
                }
                const mean = laplacianValues.reduce((a, b) => a + b, 0) / laplacianValues.length || 0;
                if ((laplacianValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / laplacianValues.length) < BLUR_THRESHOLD) {
                    warnings.push("Image may be blurry. Use a sharper image for better results.");
                }
                
                const bgR = data[0], bgG = data[1], bgB = data[2], tolerance = 40;
                let minX = width, minY = height, maxX = 0, maxY = 0;
                for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
                    const i = (y * width + x) * 4;
                    const isBg = Math.abs(data[i] - bgR) < tolerance && Math.abs(data[i+1] - bgG) < tolerance && Math.abs(data[i+2] - bgB) < tolerance;
                    if (!isBg) {
                        if (x < minX) minX = x; if (x > maxX) maxX = x;
                        if (y < minY) minY = y; if (y > maxY) maxY = y;
                    }
                }

                if (maxX > minX && maxY > minY) {
                    const subjectWidth = maxX - minX;
                    const subjectHeight = maxY - minY;
                    if (Math.abs((minX + subjectWidth / 2) - width / 2) > width * 0.15) {
                        warnings.push("Subject appears off-center. Try to center the face in the frame.");
                    }
                    if (minY < height * 0.05) {
                         warnings.push("Not enough headroom. Leave some space above the head.");
                    }
                     if (subjectHeight < height * 0.4) {
                        warnings.push("Subject may be too far away. Try a closer shot of the head and shoulders.");
                    }
                    
                    const subjectCenterX = minX + subjectWidth / 2;
                    let symmetryDiff = 0;
                    let symmetryPixels = 0;

                    for (let y = minY; y < maxY; y++) {
                        for (let x = minX; x < subjectCenterX; x++) {
                            const mirroredX = Math.floor(maxX - (x - minX));
                            if (mirroredX < width) {
                                const originalIndex = y * width + x;
                                const mirroredIndex = y * width + mirroredX;
                                if (grayData[originalIndex] !== undefined && grayData[mirroredIndex] !== undefined) {
                                    const diff = Math.abs(grayData[originalIndex] - grayData[mirroredIndex]);
                                    symmetryDiff += diff;
                                    symmetryPixels++;
                                }
                            }
                        }
                    }
                    
                    if (symmetryPixels > 0 && (symmetryDiff / symmetryPixels) > SYMMETRY_THRESHOLD) {
                        warnings.push("Facial features may be asymmetrical or unevenly lit. Please face the camera directly.");
                    }
                }
                
                resolve(warnings);
            };
            img.onerror = () => resolve(["Could not analyze the image file."]);
            img.src = imageUrl;
        });
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setOriginalImage(file);
            setGeneratedImage(null);
            setCroppedImage(null);
            setError(null);
            setLoadingMessage(null);
            setProgress(0);

            const previewUrl = URL.createObjectURL(file);
            setOriginalImagePreview(previewUrl);

            const warnings = await checkImageQuality(previewUrl);
            setQualityWarnings(warnings);
        }
    };
    
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            const file = files[0];
            if (!file.type.startsWith('image/')) {
                setError('Invalid file type. Please drop an image file.');
                return;
            }

            const syntheticEvent = {
                target: { files }
            } as unknown as React.ChangeEvent<HTMLInputElement>;
            handleFileChange(syntheticEvent);
            
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleReset = () => {
        setOriginalImage(null);
        setOriginalImagePreview(null);
        setGeneratedImage(null);
        setCroppedImage(null);
        setLoadingMessage(null);
        setProgress(0);
        setError(null);
        setQualityWarnings([]);
        setClothingStyle('suit_with_tie');
        setBackgroundColor('#ffffff');
        setIsControlsVisible(true);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const startGeneration = async () => {
        if (!originalImage) {
            setError("Please upload an image first.");
            return;
        }

        setError(null);
        setLoadingMessage("Preparing your photo...");
        setGeneratedImage(null);
        setCroppedImage(null);
        setProgress(10);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.66618b6e-c786-4f4e-8ef8-cf1b9dfb19c7 });
            setProgress(20);
            
            const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve((reader.result as string).split(',')[1]);
                reader.onerror = error => reject(error);
            });

            const base64ImageData = await toBase64(originalImage);
            setProgress(40);
            setLoadingMessage("Analyzing and enhancing...");
            
            const qualityCorrections = qualityWarnings.length > 0
                ? `Please also apply the following corrections based on initial analysis: ${qualityWarnings.join('. ')}.`
                : '';

            let clothingPrompt = '';
            switch (clothingStyle) {
                case 'suit_with_tie':
                    clothingPrompt = "Change the person's clothing to a professional business suit with a collared shirt and a tie. The suit and tie should be classic, conservative colors like dark grey, navy blue, or black.";
                    break;
                case 'suit_no_tie':
                    clothingPrompt = "Change the person's clothing to a professional business suit or blazer with a collared shirt (no tie). The suit should be a classic color like dark grey, navy blue, or black.";
                    break;
                case 'original':
                    clothingPrompt = "Keep the person's original clothing, but ensure it looks neat and professional.";
                    break;
            }

            const prompt = `Modify the uploaded photo to create a professional, high-resolution passport picture.
                **It is critical to preserve the exact facial features, hair, and identity of the person in the original image. Do not change their face.**
                Apply only the following specific changes:
                - Change the background to be a solid, uniform color with the hex code ${backgroundColor}.
                - The subject's expression should remain neutral, looking directly at the camera. If it's not neutral, adjust it minimally to be neutral.
                - Make the lighting even and flattering, removing harsh shadows.
                - Ensure the final image is a headshot showing the head and top of the shoulders.
                - ${clothingPrompt}
                - Enhance the overall image quality to be sharp and clear, correcting for issues identified.
                - ${qualityCorrections}
                - The final output must be a portrait orientation photo.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [
                        { inlineData: { data: base64ImageData, mimeType: originalImage.type } },
                        { text: prompt },
                    ],
                },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            setProgress(80);
            setLoadingMessage("Finalizing your photo...");

            let finalImage: string | null = null;
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    finalImage = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
                    break;
                }
            }

            if (finalImage) {
                setGeneratedImage(finalImage);
                setLoadingMessage(null);
                setProgress(100);
                 setTimeout(() => setProgress(0), 1500);
            } else {
                throw new Error("The AI could not generate an image. Please try a different photo.");
            }

        } catch (e: any) {
            console.error(e);
            setError(`An error occurred during generation: ${e.message || 'Please check the browser console for details.'}`);
            setLoadingMessage(null);
            setProgress(0);
        }
    };
    
    const downloadImage = (imageUrl: string, fileName: string) => {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="container">
            <header>
                <h1>Passport Photo Pro</h1>
                <p>Upload a photo and get a professional, compliant passport picture in seconds. Adjust clothing, background, and crop to meet official requirements.</p>
            </header>

            {error && <div className="error-message">{error}</div>}

            <div className={`images-container ${originalImage ? 'two-columns' : ''}`}>
                <div 
                    className={`image-box animate-fade-in-up ${isDragging ? 'drag-over' : ''}`}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                >
                    <h2>1. Original Photo</h2>
                    <div className="upload-controls">
                        <label htmlFor="file-upload" className="btn btn-primary">
                            <IconUpload /> {originalImage ? 'Change Image' : 'Upload Image'}
                        </label>
                        <input ref={fileInputRef} id="file-upload" type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                        {originalImage && (
                            <button onClick={handleReset} className="btn btn-outline">
                                <IconReset /> Reset
                            </button>
                        )}
                    </div>
                    {originalImagePreview ? (
                        <img src={originalImagePreview} alt="Original upload preview" />
                    ) : (
                        <p className="placeholder-text">Click to upload or drag &amp; drop a clear, front-facing photo here.</p>
                    )}
                    {qualityWarnings.length > 0 && !loadingMessage && (
                         <div className="warnings-container">
                            <strong>Quality Suggestions:</strong>
                            <ul>{qualityWarnings.map((w, i) => <li key={i}>{w}</li>)}</ul>
                        </div>
                    )}
                </div>
                
                {originalImage && (
                    <div className="image-box animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                        <h2>2. Generated Photo</h2>
                         {loadingMessage ? (
                            <div className="progress-container">
                                <p>{loadingMessage}</p>
                                <div className="progress-bar">
                                    <div className="progress-bar-inner" style={{ width: `${progress}%` }}></div>
                                </div>
                            </div>
                        ) : generatedImage ? (
                             <>
                                <img src={croppedImage || generatedImage} alt="Generated passport photo" className="passport-preview" />
                                <div className="download-options animate-fade-in-up">
                                     <select value={selectedSizeKey} onChange={(e) => setSelectedSizeKey(e.target.value)}>
                                        {Object.entries(passportSizes).map(([key, { label }]) => (
                                            <option key={key} value={key}>{label}</option>
                                        ))}
                                    </select>
                                    <button onClick={() => setIsCropping(true)} className="btn btn-outline">Crop & Resize</button>
                                    <button onClick={() => downloadImage(croppedImage || generatedImage, `passport-photo-${selectedSizeKey}.jpg`)} className="btn btn-primary">
                                        Download Photo
                                    </button>
                                </div>
                             </>
                        ) : (
                             <p className="placeholder-text">Your professional photo will appear here.</p>
                        )}
                    </div>
                )}
            </div>

            {originalImage && (
                <div className="generation-controls-container animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                    <div className="controls-collapsible">
                        <button className="controls-toggle" onClick={() => setIsControlsVisible(!isControlsVisible)} aria-expanded={isControlsVisible}>
                            <span><IconTune /> Generation Options</span>
                             <span className={`chevron ${isControlsVisible ? 'expanded' : ''}`}><IconChevron /></span>
                        </button>
                        {isControlsVisible && (
                             <div className="controls-content">
                                <div className="generation-controls">
                                    <div className="control-group">
                                        <label><IconShirt /> Clothing Style</label>
                                        <div className="clothing-options">
                                            <label>
                                                <input type="radio" name="clothing" value="suit_with_tie" checked={clothingStyle === 'suit_with_tie'} onChange={() => setClothingStyle('suit_with_tie')} />
                                                Suit with Tie
                                            </label>
                                            <label>
                                                <input type="radio" name="clothing" value="suit_no_tie" checked={clothingStyle === 'suit_no_tie'} onChange={() => setClothingStyle('suit_no_tie')} />
                                                Suit (No Tie)
                                            </label>
                                            <label>
                                                <input type="radio" name="clothing" value="original" checked={clothingStyle === 'original'} onChange={() => setClothingStyle('original')} />
                                                Original
                                            </label>
                                        </div>
                                    </div>
                                    <div className="control-group">
                                        <label><IconPalette /> Background Color</label>
                                        <div className="color-options-container">
                                            <div className="color-swatches">
                                                <button className={`color-swatch ${backgroundColor.toLowerCase() === '#ffffff' ? 'selected' : ''}`} style={{ backgroundColor: '#ffffff' }} onClick={() => setBackgroundColor('#ffffff')} aria-label="Select white background"></button>
                                                <button className={`color-swatch ${backgroundColor.toLowerCase() === '#f0f0f0' ? 'selected' : ''}`} style={{ backgroundColor: '#f0f0f0' }} onClick={() => setBackgroundColor('#f0f0f0')} aria-label="Select light grey background"></button>
                                                <button className={`color-swatch ${backgroundColor.toLowerCase() === '#e0e8f0' ? 'selected' : ''}`} style={{ backgroundColor: '#e0e8f0' }} onClick={() => setBackgroundColor('#e0e8f0')} aria-label="Select light blue background"></button>
                                            </div>
                                            <div className="custom-color-input-wrapper">
                                                <div className="custom-color-preview" style={{ backgroundColor: backgroundColor.match(/^#[0-9a-fA-F]{6}$/i) ? backgroundColor : '#fff' }}></div>
                                                <span>#</span>
                                                <input
                                                    type="text"
                                                    className="custom-color-input"
                                                    value={backgroundColor.startsWith('#') ? backgroundColor.substring(1).toUpperCase() : ''}
                                                    onChange={(e) => {
                                                        const value = e.target.value.replace(/[^0-9a-fA-F]/g, '');
                                                        setBackgroundColor(`#${value.slice(0, 6)}`);
                                                    }}
                                                    placeholder="FFFFFF"
                                                    maxLength={6}
                                                    aria-label="Custom background color hex code"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                 </div>
                            </div>
                        )}
                    </div>
                    <button onClick={startGeneration} disabled={!!loadingMessage} className="btn btn-primary" style={{ marginTop: '1.5rem', minWidth: '220px' }}>
                        <IconSparkle /> {loadingMessage ? 'Generating...' : 'Generate Photo'}
                    </button>
                </div>
            )}
            
            {isCropping && generatedImage && (
                <div className="crop-modal-overlay">
                    <div className="crop-modal-content">
                        <h3>Crop & Resize Photo</h3>
                        <p className="crop-info-text">Adjust the image to fit the required passport photo dimensions.</p>
                        <div className="cropper-container">
                            <Cropper
                                image={generatedImage}
                                crop={crop}
                                zoom={zoom}
                                aspect={passportSizes[selectedSizeKey].width / passportSizes[selectedSizeKey].height}
                                onCropChange={setCrop}
                                onCropComplete={onCropComplete}
                                onZoomChange={setZoom}
                            />
                        </div>
                         <div className="zoom-slider-container">
                            <label htmlFor="zoom-slider">Zoom</label>
                            <input
                                id="zoom-slider"
                                type="range"
                                value={zoom}
                                min={1}
                                max={3}
                                step={0.1}
                                aria-labelledby="Zoom"
                                onChange={(e) => setZoom(Number(e.target.value))}
                            />
                        </div>
                        <div className="crop-modal-actions">
                            <button onClick={() => setIsCropping(false)} className="btn btn-outline">Cancel</button>
                            <button onClick={handleSaveCrop} className="btn btn-primary">Save Crop</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<App />);
