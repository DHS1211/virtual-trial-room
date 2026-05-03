import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw, X, ShoppingCart, Check, Ruler } from 'lucide-react';

const Pose = window.Pose;
const FaceMesh = window.FaceMesh;
const cameraUtils = window;

const VirtualTrial = ({ product, onClose }) => {
  const [cameraReady, setCameraReady] = useState(false);
  const [arLoading, setArLoading] = useState(true);
  const [error, setError] = useState(null);
  const [productImage, setProductImage] = useState(null);
  const [suggestedSize, setSuggestedSize] = useState(null);

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);

  // PERFORMANCE OPTIMIZATION: Refs for models and state
  const faceModelRef = useRef(null);
  const poseModelRef = useRef(null);
  const productImageRef = useRef(null);
  const cameraRef = useRef(null);

  // Sync ref with state
  useEffect(() => {
    productImageRef.current = productImage;
  }, [productImage]);

  // MANDATORY REWRITE: Global state for current pose & face
  const currentPoseRef = useRef(null);
  const currentFaceRef = useRef(null);
  const requestRef = useRef(null);

  // Preload product image
  useEffect(() => {
    if (!product) return;
    setArLoading(true);
    const img = new Image();
    const src = product.images[0].startsWith('http') ? product.images[0] : `/${product.images[0]}`;
    img.src = src;
    img.onload = () => {
      setProductImage(img);
      setArLoading(false);
    };
    img.onerror = () => {
      setError('Failed to load product image.');
      setArLoading(false);
    };
  }, [product]);

  // AR Logic & Render Loop
  useEffect(() => {
    if (!cameraReady) return;

    const isAccessory = product?.category === 'Accessories';

    const drawProductOnCanvas = (results, ctx, canvas, productImage, isAccessory, product) => {
      // 1. UPDATE GLOBAL STATE
      if (results.poseLandmarks) currentPoseRef.current = results.poseLandmarks;
      if (results.multiFaceLandmarks) currentFaceRef.current = results.multiFaceLandmarks[0];

      // AI Size Advisor Logic
      if (currentPoseRef.current) {
        const landmarks = currentPoseRef.current;
        const L_SHOULDER = landmarks[11];
        const R_SHOULDER = landmarks[12];
        const shoulderWidth = Math.sqrt(
          Math.pow(R_SHOULDER.x - L_SHOULDER.x, 2) +
          Math.pow(R_SHOULDER.y - L_SHOULDER.y, 2)
        );

        if (shoulderWidth < 0.25) setSuggestedSize('S');
        else if (shoulderWidth < 0.35) setSuggestedSize('M');
        else if (shoulderWidth < 0.45) setSuggestedSize('L');
        else setSuggestedSize('XL');
      }

      // 2. DETECT NECKLINE & SMART FIT
      let neckBaseY = null;
      if (currentPoseRef.current) {
        const pose = currentPoseRef.current;
        const L_SHOULDER = pose[11];
        const R_SHOULDER = pose[12];
        const midShoulderY = (L_SHOULDER.y + R_SHOULDER.y) / 2;
        
        if (currentFaceRef.current) {
          const face = currentFaceRef.current;
          const chin = face[152];
          const leftJaw = face[172];
          const rightJaw = face[397];
          const jawY = (leftJaw.y + rightJaw.y) / 2;
          neckBaseY = (chin.y * 0.3) + (jawY * 0.2) + (midShoulderY * 0.5);
        } else {
          neckBaseY = midShoulderY - 0.05;
        }
      }

      // Handle Accessories (FaceMesh)
      if (isAccessory && currentFaceRef.current) {
        const landmarks = currentFaceRef.current;
         const leftEye = landmarks[33];
         const rightEye = landmarks[263];
         const noseBridge = landmarks[168];
         const foreheadTop = landmarks[10];
 
         const eyeDist = Math.sqrt(
           Math.pow(rightEye.x - leftEye.x, 2) + 
           Math.pow(rightEye.y - leftEye.y, 2)
         );
         
         const width = eyeDist * canvas.width * 2.2;
         const aspectRatio = productImage.height / productImage.width;
         const height = width * aspectRatio;
 
         const p1 = leftEye.x < rightEye.x ? leftEye : rightEye;
         const p2 = leftEye.x < rightEye.x ? rightEye : leftEye;
         const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
 
         ctx.save();
         
         // Adjust position based on accessory type
         const title = product?.title?.toLowerCase() || '';
         const isHat = title.includes('hat') || title.includes('cap');
         
         if (isHat) {
           ctx.translate(foreheadTop.x * canvas.width, foreheadTop.y * canvas.height);
           ctx.rotate(angle);
           ctx.drawImage(productImage, -width / 2, -height * 0.8, width, height);
         } else {
           ctx.translate(noseBridge.x * canvas.width, noseBridge.y * canvas.height);
           ctx.rotate(angle);
           ctx.drawImage(productImage, -width / 2, -height * 0.4, width, height);
         }
         
         ctx.restore();
      } 
      // Handle Clothing (Pose)
      else if (currentPoseRef.current) {
        const landmarks = currentPoseRef.current;

        const L_SHOULDER = landmarks[11];
        const R_SHOULDER = landmarks[12];
        const L_HIP = landmarks[23];
        const R_HIP = landmarks[24];

        if (L_SHOULDER.visibility < 0.5 || R_SHOULDER.visibility < 0.5) return;

        const midShoulderX = (L_SHOULDER.x + R_SHOULDER.x) / 2;
        const midHipY = (L_HIP.y + R_HIP.y) / 2;

        const shoulderWidth = Math.sqrt(
          Math.pow(R_SHOULDER.x - L_SHOULDER.x, 2) +
          Math.pow(R_SHOULDER.y - L_SHOULDER.y, 2)
        );

        const torsoHeight = Math.abs(midHipY - (neckBaseY || (L_SHOULDER.y + R_SHOULDER.y) / 2));

        const p1 = L_SHOULDER.x < R_SHOULDER.x ? L_SHOULDER : R_SHOULDER;
        const p2 = L_SHOULDER.x < R_SHOULDER.x ? R_SHOULDER : L_SHOULDER;

        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

        const width = shoulderWidth * canvas.width * 2.4;

        const aspectRatio = productImage.height / productImage.width;
        let height = width * aspectRatio;

        const maxHeight = torsoHeight * canvas.height * 1.5;
        if (height > maxHeight) {
          height = maxHeight;
        }

        ctx.save();

        ctx.translate(
          midShoulderX * canvas.width,
          (neckBaseY || (L_SHOULDER.y + R_SHOULDER.y) / 2) * canvas.height
        );

        ctx.rotate(angle);

        const yOffset = -height * 0.05;

        ctx.drawImage(
          productImage,
          -width / 2,
          yOffset,
          width,
          height
        );

        ctx.restore();
      }
    };

    const onResults = (results) => {
      const canvas = canvasRef.current;
      const video = webcamRef.current?.video;
      const currentImg = productImageRef.current;
      if (!canvas || !video || !currentImg) return;

      // Ensure canvas size matches video
      if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
      if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Studio Mode Simulation (Check if defined to avoid crash)
      if (typeof isStudioMode !== 'undefined' && isStudioMode) {
        ctx.save();
        ctx.filter = 'blur(10px)';
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
      }

      drawProductOnCanvas(results, ctx, canvas, currentImg, isAccessory, product);
    };

    const initModels = async () => {
      if (faceModelRef.current && poseModelRef.current) return;
      
      try {
        const faceModel = new FaceMesh({ 
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}` 
        });
        faceModel.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        faceModel.onResults(onResults);
        faceModelRef.current = faceModel;

        const poseModel = new Pose({ 
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}` 
        });
        poseModel.setOptions({ 
          modelComplexity: 1, 
          smoothLandmarks: true, 
          minDetectionConfidence: 0.5 
        });
        poseModel.onResults(onResults);
        poseModelRef.current = poseModel;
      } catch (err) {
        console.error(err);
        setError('Failed to start AR engine');
      }
    };

    const startCamera = async () => {
      if (!webcamRef.current?.video || cameraRef.current) return;
      
      cameraRef.current = new cameraUtils.Camera(webcamRef.current.video, {
        onFrame: async () => { 
          if (webcamRef.current?.video) {
            if (faceModelRef.current) await faceModelRef.current.send({ image: webcamRef.current.video });
            if (poseModelRef.current) await poseModelRef.current.send({ image: webcamRef.current.video });
          }
        },
        width: 640, height: 480
      });
      cameraRef.current.start();
    };

    const run = async () => {
      await initModels();
      await startCamera();
    };

    run();

    return () => {
      // Fast cleanup - don't stop models here
    };
  }, [cameraReady]); // Product and Image are handled via Refs now!

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/40 backdrop-blur-md transition-all duration-500">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-indigo-600/5 -z-10"></div>
      
      <div className="relative glass w-full max-w-6xl rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col lg:flex-row max-h-[90vh] animate-in zoom-in-95 duration-500">
        {/* AR View Area (Modernized) */}
        <div className="flex-1 relative bg-slate-950 min-h-[400px] lg:min-h-0 overflow-hidden group trial-room-container">
          <Webcam
            ref={webcamRef}
            onUserMedia={() => setCameraReady(true)}
            className="absolute top-0 left-0 w-full h-full object-cover opacity-0 z-0"
            videoConstraints={{ width: 640, height: 480, facingMode: 'user' }}
            id="video"
          />
          <canvas 
            ref={canvasRef} 
            className="absolute top-0 left-0 w-full h-full object-contain z-10" 
            width={640} 
            height={480} 
            id="canvas"
          />
          
          {!cameraReady && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-slate-900/95 backdrop-blur-xl">
              <div className="relative">
                <RefreshCw className="h-16 w-16 text-blue-500 animate-spin" />
                <div className="absolute inset-0 h-16 w-16 border-4 border-blue-500/20 rounded-full"></div>
              </div>
              <p className="text-sm font-black uppercase tracking-[0.4em] text-white/70">Mirror Initializing</p>
            </div>
          )}

          {/* Floating UI Elements */}
          <div className="absolute top-8 left-8 z-30 flex items-center gap-6">
            <div className="flex items-center gap-4 px-5 py-2.5 bg-black/40 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.8)]"></div>
              <span className="text-white text-[10px] font-black uppercase tracking-[0.2em]">Live Tracking</span>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="absolute top-8 right-8 z-30 p-3 bg-white/10 hover:bg-red-500/20 backdrop-blur-xl text-white rounded-2xl transition-all border border-white/10 hover:border-red-500/30 group/close shadow-2xl"
          >
            <X className="h-6 w-6 group-hover/close:rotate-90 transition-transform duration-300" />
          </button>
          
          <div className="absolute bottom-8 left-8 right-8 z-30 flex justify-between items-end pointer-events-none">
            <div className="px-5 py-3 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
              <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">Status</p>
              <p className="text-sm font-black text-white uppercase tracking-wider">Calibration Optimal</p>
            </div>
          </div>
        </div>

        {/* Product Side Info (Modernized) */}
        <div className="w-full lg:w-96 p-10 flex flex-col border-l border-white/20 dark:border-slate-800/50" style={{ backgroundColor: 'var(--card-bg)' }}>
          <div className="flex-1 space-y-8 overflow-y-auto no-scrollbar">
            <div className="relative group aspect-[3/4] rounded-[2.5rem] overflow-hidden bg-gray-50 dark:bg-slate-950 border border-black/5 shadow-2xl">
              <img 
                src={product.images[0].startsWith('http') ? product.images[0] : `/${product.images[0]}`} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                alt={product.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] mb-2">{product.brand}</p>
                <h3 className="text-3xl font-black leading-none tracking-tight" style={{ color: 'var(--text-color)' }}>{product.title}</h3>
                <div className="flex items-end gap-2 mt-4">
                  <span className="text-4xl font-black leading-none" style={{ color: 'var(--text-color)' }}>₹{product.price}</span>
                </div>

                {suggestedSize && (
                  <div className="mt-8 p-5 bg-blue-600/10 rounded-2xl border border-blue-600/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Ruler className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">AI Size Advisor</p>
                        <p className="text-sm font-bold" style={{ color: 'var(--text-color)' }}>Recommended for you</p>
                      </div>
                    </div>
                    <span className="text-2xl font-black text-blue-600">{suggestedSize}</span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 py-3 px-4 bg-green-500/10 rounded-2xl border border-green-500/20">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] font-black text-green-600 dark:text-green-400 uppercase tracking-widest">AI Body Tracking Active</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium" style={{ color: 'var(--text-muted)' }}>
                  Center yourself in the frame for real-time physics-based garment mapping.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <button className="w-full group relative flex items-center justify-center gap-3 py-5 bg-blue-600 text-white rounded-[1.5rem] font-black shadow-2xl shadow-blue-600/30 hover:bg-blue-700 transition-all transform hover:scale-[1.02] active:scale-[0.98] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              <ShoppingCart className="h-6 w-6" />
              <span className="uppercase tracking-widest text-sm">Add to Bag</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualTrial;