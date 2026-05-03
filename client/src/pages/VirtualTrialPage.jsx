import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { 
  Camera, 
  Upload, 
  RefreshCw, 
  X, 
  ShoppingCart, 
  Check, 
  ChevronDown,
  Download, 
  Ruler, 
  Package,
  LayoutDashboard,
  ShoppingBag,
  Heart,
  Clock,
  User,
  LogOut,
  Search,
  Sun,
  Bell,
  MoreHorizontal
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Pose = window.Pose;
const FaceMesh = window.FaceMesh;
const cameraUtils = window;

const VirtualTrialPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [selectedProduct, setSelectedProduct] = useState(location.state?.product || null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [arLoading, setArLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [productImage, setProductImage] = useState(null);
  const [isWebcamOn, setIsWebcamOn] = useState(true);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedImageObj, setUploadedImageObj] = useState(null);
  const [suggestedSize, setSuggestedSize] = useState(null);
  const [isFittingActive, setIsFittingActive] = useState(false);

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const scrollRef = useRef(null);

  // Ripple Effect Handler
  const createRipple = (event) => {
    const button = event.currentTarget;
    const ripple = document.createElement("span");
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    const rect = button.getBoundingClientRect();
    
    ripple.style.width = ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - rect.left - radius}px`;
    ripple.style.top = `${event.clientY - rect.top - radius}px`;
    ripple.classList.add("ripple");

    const existingRipple = button.getElementsByClassName("ripple")[0];
    if (existingRipple) {
      existingRipple.remove();
    }

    button.appendChild(ripple);
  };
  
  // PERFORMANCE OPTIMIZATION: Refs for models and state
  const faceModelRef = useRef(null);
  const poseModelRef = useRef(null);
  const productImageRef = useRef(null);
  const selectedProductRef = useRef(null);
  const cameraRef = useRef(null);

  // MANDATORY REWRITE: Global state for current pose & face
  const currentPoseRef = useRef(null);
  const currentFaceRef = useRef(null);

  // Smoothing Refs for jitter reduction
  const prevShoulderWidthRef = useRef(null);
  const prevCenterXRef = useRef(null);
  const prevCenterYRef = useRef(null);
  const prevWidthRef = useRef(0);

  // Sync refs with state for instant access in AR loop
  useEffect(() => {
    productImageRef.current = productImage;
    selectedProductRef.current = selectedProduct;
  }, [productImage, selectedProduct]);

  // Fetch products for the selection list
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/products');
        const productsList = Array.isArray(res.data) ? res.data : (res.data.products || []);
        setProducts(productsList);
        if (!selectedProduct && productsList.length > 0) {
          setSelectedProduct(productsList[0]);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Preload product image when selectedProduct changes
  useEffect(() => {
    if (!selectedProduct) return;
    setArLoading(true);
    const img = new Image();
    const src = selectedProduct.images[0].startsWith('http') ? selectedProduct.images[0] : `/${selectedProduct.images[0]}`;
    img.src = src;
    img.onload = () => {
      setProductImage(img);
      setArLoading(false);
    };
    img.onerror = () => {
      setError('Failed to load product image for trial.');
      setArLoading(false);
    };
  }, [selectedProduct]);

  // AR Logic & Render Loop
  useEffect(() => {
    if (!isWebcamOn && !uploadedImageObj) return;

    const drawProductOnCanvas = (results, ctx, canvas, productImage, isAccessory, selectedProduct) => {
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

      let neckBaseY = null;
      if (currentPoseRef.current) {
        const pose = currentPoseRef.current;
        const L_SHOULDER = pose[11];
        const R_SHOULDER = pose[12];
        const midShoulderY = (L_SHOULDER.y + R_SHOULDER.y) / 2;
        
        if (currentFaceRef.current) {
          const face = currentFaceRef.current;
          const chin = face[152];
          const jawY = (face[172].y + face[397].y) / 2;
          neckBaseY = (chin.y * 0.3) + (jawY * 0.2) + (midShoulderY * 0.5);
          setIsFittingActive(true);
        } else {
          neckBaseY = midShoulderY - 0.05;
          setIsFittingActive(false);
        }
      }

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
        
        const title = selectedProduct?.title?.toLowerCase() || '';
        const isHat = title.includes('hat') || title.includes('cap');
        const isSunglasses = title.includes('sunglasses') || title.includes('glasses') || title.includes('googles');
        const isNecklace = title.includes('chain') || title.includes('necklace');
        
        let sizeMultiplier = 2.2;
        if (isHat) sizeMultiplier = 3.2;
        else if (isSunglasses) sizeMultiplier = 2.5; // Increased from 2.3 for a better look
        else if (isNecklace) sizeMultiplier = 2.5;

        const width = eyeDist * canvas.width * sizeMultiplier;
        const aspectRatio = productImage.height / productImage.width;
        const height = width * aspectRatio;

        const p1 = leftEye.x < rightEye.x ? leftEye : rightEye;
        const p2 = leftEye.x < rightEye.x ? rightEye : leftEye;
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

        ctx.save();
        if (isHat) {
          ctx.translate(foreheadTop.x * canvas.width, foreheadTop.y * canvas.height);
          ctx.rotate(angle);
          ctx.drawImage(productImage, -width / 2, -height * 0.6, width, height);
        } else if (isNecklace && neckBaseY) {
          ctx.translate(noseBridge.x * canvas.width, neckBaseY * canvas.height);
          ctx.rotate(angle);
          ctx.drawImage(productImage, -width / 2, -height * 0.1, width, height);
        } else if (isSunglasses) {
          ctx.translate(noseBridge.x * canvas.width, noseBridge.y * canvas.height);
          ctx.rotate(angle);
          // Sitting on the bridge of the nose
          ctx.drawImage(productImage, -width / 2, -height * 0.38, width, height);
        } else {
          ctx.translate(noseBridge.x * canvas.width, noseBridge.y * canvas.height);
          ctx.rotate(angle);
          ctx.drawImage(productImage, -width / 2, -height * 0.4, width, height);
        }
        ctx.restore();
      } 
    };

    const onResults = (results) => {
      const canvas = canvasRef.current;
      const video = webcamRef.current?.video;
      const currentImg = productImageRef.current;
      const currentProduct = selectedProductRef.current;
      
      if (!canvas || !currentImg) return;

      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isWebcamOn && video) {
        if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
        if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
      } else if (!isWebcamOn && uploadedImageObj) {
        if (canvas.width !== uploadedImageObj.width) canvas.width = uploadedImageObj.width;
        if (canvas.height !== uploadedImageObj.height) canvas.height = uploadedImageObj.height;
        ctx.drawImage(uploadedImageObj, 0, 0, canvas.width, canvas.height);
      }

      let neckBaseY = null;
      if (results.poseLandmarks) {
        const pose = results.poseLandmarks;
        const L_SHOULDER = pose[11];
        const R_SHOULDER = pose[12];
        const midShoulderY = (L_SHOULDER.y + R_SHOULDER.y) / 2;
        
        if (results.multiFaceLandmarks && results.multiFaceLandmarks[0]) {
          const face = results.multiFaceLandmarks[0];
          const chin = face[152];
          const jawY = (face[172].y + face[397].y) / 2;
          neckBaseY = (chin.y * 0.3) + (jawY * 0.2) + (midShoulderY * 0.5);
          setIsFittingActive(true);
        } else {
          neckBaseY = midShoulderY - 0.05;
          setIsFittingActive(false);
        }
      }

      if (currentProduct?.category === 'Accessories') {
        drawProductOnCanvas(results, ctx, canvas, currentImg, true, currentProduct);
      } else if (results.poseLandmarks) {
        const landmarks = results.poseLandmarks;
        const left = landmarks[11];
        const right = landmarks[12];

        let leftX = left.x * canvas.width;
        let leftY = left.y * canvas.height;
        let rightX = right.x * canvas.width;
        let rightY = right.y * canvas.height;

        const L_HIP = landmarks[23];
        const R_HIP = landmarks[24];
        const hipY = ((L_HIP.y + R_HIP.y) / 2) * canvas.height;

        if (prevCenterXRef.current !== null) {
          leftX = prevCenterXRef.current * 0.4 + leftX * 0.6;
          leftY = prevCenterYRef.current * 0.4 + leftY * 0.6;
        }
        if (prevShoulderWidthRef.current !== null) {
          rightX = prevShoulderWidthRef.current * 0.4 + rightX * 0.6;
          rightY = prevWidthRef.current * 0.4 + rightY * 0.6;
        }

        prevCenterXRef.current = leftX;
        prevCenterYRef.current = leftY;
        prevShoulderWidthRef.current = rightX;
        prevWidthRef.current = rightY;

        const centerX = (leftX + rightX) / 2;
        const shoulderY = (leftY + rightY) / 2;
        const shoulderWidth = Math.abs(rightX - leftX);

        const width = shoulderWidth * (currentProduct?.title?.toLowerCase().includes('dress') ? 2.5 : 2.2);
        let height = width * (currentImg.height / currentImg.width);

        const torsoLimit = (hipY - shoulderY) * 1.6;
        if (height > torsoLimit && !currentProduct?.title?.toLowerCase().includes('dress')) {
          height = torsoLimit;
        }

        const leftPos = centerX - (width / 2);
        const targetY = (neckBaseY !== null) ? (neckBaseY * canvas.height) : shoulderY;
        const topPos = targetY - (height * (currentProduct?.title?.toLowerCase().includes('dress') ? 0.1 : 0.12));

        ctx.save();
        ctx.drawImage(currentImg, leftPos, topPos, width, height);
        ctx.restore();
      }
    };

    const initModels = async () => {
      if (faceModelRef.current && poseModelRef.current) return;
      try {
        const faceModel = new FaceMesh({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}` });
        faceModel.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
        faceModel.onResults(onResults);
        faceModelRef.current = faceModel;

        const poseModel = new Pose({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}` });
        poseModel.setOptions({ modelComplexity: 1, smoothLandmarks: true, minDetectionConfidence: 0.5 });
        poseModel.onResults(onResults);
        poseModelRef.current = poseModel;
      } catch (err) {
        console.error(err);
        setError('Failed to start AR engine');
      }
    };

    const startCamera = async () => {
      if (!isWebcamOn || !webcamRef.current?.video || cameraRef.current) return;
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

    const processStaticImage = async () => {
      if (isWebcamOn || !uploadedImageObj) return;
      if (faceModelRef.current) await faceModelRef.current.send({ image: uploadedImageObj });
      if (poseModelRef.current) await poseModelRef.current.send({ image: uploadedImageObj });
    };

    const run = async () => {
      await initModels();
      if (isWebcamOn) {
        if (cameraReady) await startCamera();
      } else {
        await processStaticImage();
      }
    };
    run();

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
        cameraRef.current = null;
      }
    };
  }, [cameraReady, isWebcamOn, uploadedImageObj]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        setUploadedImage(dataUrl);
        const img = new Image();
        img.src = dataUrl;
        img.onload = () => {
          setUploadedImageObj(img);
          setIsWebcamOn(false);
          if (faceModelRef.current) faceModelRef.current.send({ image: img });
          if (poseModelRef.current) poseModelRef.current.send({ image: img });
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const captureLook = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `my-virtual-trial-${selectedProduct?.title || 'look'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/buyer-dashboard' },
    { name: 'Try-On Room', icon: Camera, path: '/virtual-trial', active: true },
    { name: 'Browse Shop', icon: ShoppingBag, path: '/products' },
    { name: 'My Wishlist', icon: Heart, path: '/wishlist' },
    { name: 'My Orders', icon: Clock, path: '/orders' },
  ];

  return (
    <div className="futuristic-bg h-screen text-white flex font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col border-r border-blue-900/30 bg-black/20 backdrop-blur-xl">
        <div className="p-8">
          <Link to="/" className="text-xl font-black text-blue-500 tracking-tight">Virtual trial-room</Link>
        </div>
        
        <div className="flex-1 px-4 space-y-8">
          <div>
            <p className="px-4 text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">MAIN MENU</p>
            <nav className="space-y-1">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={createRipple}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all btn-interactive ${item.active ? 'bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/30' : 'text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937]'}`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <p className="px-4 text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">ACCOUNT</p>
            <nav className="space-y-1">
              <Link to="/profile" onClick={createRipple} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937] transition-all btn-interactive">
                <User className="h-5 w-5" />
                <span>Profile</span>
              </Link>
              <button onClick={(e) => { createRipple(e); handleLogout(); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-500 hover:bg-rose-500/10 transition-all btn-interactive">
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-blue-900/30 bg-black/20 backdrop-blur-xl flex items-center justify-between px-8 flex-shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold tracking-tight">Try-On Room</h2>
          </div>

          <div className="flex-1 max-w-md mx-8 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF] group-focus-within:text-[#3B82F6] transition-colors" />
            <input 
              type="text" 
              placeholder="Search for items..." 
              className="w-full bg-[#1F2937] border border-[#3B82F6]/20 rounded-xl py-2.5 pl-11 pr-4 text-sm text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6]/50 transition-all"
            />
          </div>
          <div className="flex items-center gap-6">
            <button className="p-2 text-[#9CA3AF] hover:text-[#F9FAFB] transition-colors relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#3B82F6] rounded-full border-2 border-[#0B1220]"></span>
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-white/10">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-white">{user?.name || 'Guest User'}</p>
                <p className="text-[10px] text-gray-500 font-medium">Premium Member</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 p-0.5">
                <div className="h-full w-full rounded-[10px] bg-black flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-8 overflow-hidden">
          <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-8 h-full">
            
            {/* Left/Center Column: Full Camera Screen */}
            <div className="col-span-9 flex flex-col h-full">
              {/* AR Window - Expanded to fill entire area */}
              <div className="relative flex-1 rounded-[2.5rem] overflow-hidden border border-blue-500/30 neon-border bg-black/40 relative group">
                {/* System Online Status Indicator */}
                <div className="absolute top-0 right-0 z-20 p-8 flex items-center gap-3">
                  <div className="flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-green-500/30">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest">SYSTEM ONLINE</span>
                  </div>
                </div>

                {(isWebcamOn || uploadedImage) ? (
                  <>
                    {isWebcamOn && (
                      <Webcam
                        ref={webcamRef}
                        onUserMedia={() => setCameraReady(true)}
                        className="absolute inset-0 w-full h-full object-cover opacity-0"
                        videoConstraints={{ width: 1280, height: 720, facingMode: 'user' }}
                      />
                    )}
                    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-contain z-10" />
                    
                    {/* Floating Controls at Top */}
                    <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 flex flex-wrap justify-center items-center gap-4 w-full px-4">
                      <div className="flex items-center gap-3 px-6 py-2.5 bg-black/60 backdrop-blur-xl rounded-full border border-white/10">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                        <span className="text-[10px] font-bold uppercase tracking-widest">LIVE TRACKING</span>
                      </div>
                      <button 
                        onClick={(e) => { createRipple(e); captureLook(); }}
                        className="flex items-center gap-3 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full border border-white/10 transition-all transform hover:scale-105 active:scale-95 btn-interactive"
                      >
                        <Download className="h-4 w-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">CAPTURE LOOK</span>
                      </button>
                      
                      <button 
                        onClick={(e) => { createRipple(e); setIsWebcamOn(true); }}
                        className={`flex items-center gap-3 px-6 py-2.5 rounded-full border border-white/10 transition-all transform hover:scale-105 active:scale-95 btn-interactive ${isWebcamOn ? 'bg-[#3B82F6]/40 border-[#3B82F6]/50' : 'bg-black/60'}`}
                      >
                        <Camera className="h-4 w-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">START LIVE</span>
                      </button>
                      
                      <label className="flex items-center gap-3 px-6 py-2.5 bg-black/60 hover:bg-black/80 backdrop-blur-xl rounded-full border border-white/10 transition-all transform hover:scale-105 active:scale-95 cursor-pointer btn-interactive">
                        <Upload className="h-4 w-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">UPLOAD IMAGE</span>
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => { createRipple(e); handleFileUpload(e); }} />
                      </label>

                      <button onClick={createRipple} className="p-2.5 bg-black/60 backdrop-blur-xl rounded-full border border-white/10 text-gray-400 hover:text-white transition-all btn-interactive">
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Minimal Product Hint Overlay (Bottom Left) */}
                    {selectedProduct && (
                      <div className="absolute bottom-8 left-8 z-20 p-6 bg-black/60 backdrop-blur-xl rounded-3xl border border-white/10 flex items-center gap-4">
                        <div className="w-12 h-16 rounded-xl overflow-hidden border border-white/5">
                          <img 
                            src={selectedProduct.images[0].startsWith('http') ? selectedProduct.images[0] : `/${selectedProduct.images[0]}`} 
                            className="w-full h-full object-cover"
                            alt={selectedProduct.title}
                          />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-0.5">{selectedProduct.brand}</p>
                          <h4 className="text-sm font-bold truncate">{selectedProduct.title}</h4>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <Camera className="h-24 w-24 text-blue-500/20 mb-6" />
                    <h3 className="text-2xl font-bold mb-2">Camera Mirror Ready</h3>
                    <p className="text-gray-500 font-medium max-w-xs mb-8">Select an outfit to start your virtual experience.</p>
                    <div className="flex gap-4">
                      <button onClick={() => setIsWebcamOn(true)} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-full text-xs font-bold uppercase tracking-widest transition-all active:scale-95">Start Live Session</button>
                      <label className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer transition-all active:scale-95">Upload Photo<input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} /></label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Outfit Selection */}
            <div className="col-span-3 flex flex-col h-full overflow-hidden">
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <h3 className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-3">
                  SELECT OUTFIT <span className="text-blue-500">{products.length} ITEMS</span>
                </h3>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                {products.map((product) => {
                  const isSelected = selectedProduct && (
                    (product._id && selectedProduct._id === product._id) || 
                    (product.id && selectedProduct.id === product.id)
                  );
                  
                  return (
                    <div 
                      key={product._id || product.id}
                      onClick={(e) => { createRipple(e); setSelectedProduct(product); }}
                      className={`flex items-center gap-4 p-3 rounded-2xl transition-all border outfit-card-hover ${isSelected ? 'outfit-card-selected' : 'bg-[#111827] border-white/5 hover:bg-[#1F2937]'}`}
                    >
                      <div className="relative w-14 h-18 flex-shrink-0 rounded-xl overflow-hidden bg-black/40">
                        <img 
                          src={product.images[0].startsWith('http') ? product.images[0] : `/${product.images[0]}`} 
                          className="w-full h-full object-cover"
                          alt={product.title}
                        />
                        {isSelected && (
                          <div className="absolute top-1 right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                            <Check className="h-2.5 w-2.5 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[13px] font-bold truncate mb-1">{product.title}</h4>
                        <p className="text-blue-400 text-xs font-black">₹{product.price}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default VirtualTrialPage;
