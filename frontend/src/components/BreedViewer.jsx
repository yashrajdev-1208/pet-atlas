import React, { Suspense, useEffect, useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.warn(`[BreedViewer] Failed to load 3D model for ${this.props.breedName}. Falling back to realistic placeholder image.`, error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-slate-100 relative overflow-hidden">
          <img src={this.props.fallbackImage} alt={this.props.breedName} className="w-full h-full object-cover" />
          <div className="absolute bottom-4 right-4 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-sm border border-white/20 flex items-center">
            <i className="fa-solid fa-camera mr-2"></i> Realistic Preview
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Model({ url }) {
  const group = useRef();
  const { scene, animations } = useGLTF(url);
  const { actions, names } = useAnimations(animations, group);

  useEffect(() => {
    // Traverse to enable shadows
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material.needsUpdate = true;
        }
      }
    });
  }, [scene]);

  useEffect(() => {
    if (names.length > 0) {
      // Try to play 'idle', else play the first available animation
      const actionName = names.find(n => n.toLowerCase().includes('idle')) || names[0];
      if (actions[actionName]) {
        actions[actionName].reset().fadeIn(0.5).play();
      }
    }
    return () => {
      names.forEach(name => actions[name]?.fadeOut(0.5));
    }
  }, [actions, names]);

  return <primitive ref={group} object={scene} scale={1} position={[0, -1, 0]} />;
}

export default function BreedViewer({ pet }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const containerRef = useRef(null);

  const breedName = pet?.breed || 'Beagle';
  const modelLookup = {
    'Beagle': '/models/Beagle.glb',
    'Boxer': '/models/Boxer.glb',
    'Bulldog': '/models/Bulldog.glb',
    'Dachshund': '/models/Dachshund.glb',
    'German Shepherd': '/models/German Shepherd.glb',
    'Golden Retriever': '/models/Golden Retriever.glb',
    'Labrador Retriever': '/models/Labrador Retriever.glb',
    'Poodle': '/models/Poodle.glb',
    'Rottweiler': '/models/Rottweiler.glb',
    'Yorkshire Terrier': '/models/Yorkshire Terrier.glb',
    'Siamese': '/models/Beagle.glb',
    'Persian': '/models/Bulldog.glb',
    'Bengal': '/models/Boxer.glb',
    'Maine Coon': '/models/Dachshund.glb',
    'British Shorthair': '/models/Poodle.glb'
  };

  const modelUrl = modelLookup[breedName] || `/models/${breedName.toLowerCase().replace(/ /g, '_')}.glb`;
  const fallbackImage = pet?.image || '/hero_image.png';

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  return (
    <div ref={containerRef} className={`w-full h-full relative ${isFullscreen ? 'bg-slate-900 rounded-none' : 'rounded-3xl overflow-hidden'}`}>
      <ErrorBoundary breedName={breedName} fallbackImage={fallbackImage}>
        <Suspense fallback={
          <div className="absolute inset-0 flex items-center justify-center text-emerald-500 z-10 bg-slate-50/80 backdrop-blur-sm">
            <div className="flex flex-col items-center">
              <i className="fa-solid fa-circle-notch fa-spin text-4xl mb-4"></i>
              <span className="font-bold tracking-widest uppercase text-xs text-slate-500">Loading High-Quality PBR Model...</span>
            </div>
          </div>
        }>
          <Canvas shadows camera={{ position: [0, 1.5, 4], fov: 45 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}>
            <ambientLight intensity={0.6} />
            <directionalLight castShadow position={[5, 10, 5]} intensity={1.5} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0001} />
            <Environment preset="city" />
            <Model url={modelUrl} />
            <ContactShadows position={[0, -1, 0]} opacity={0.7} scale={10} blur={2.5} far={4} />
            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              autoRotate={autoRotate}
              autoRotateSpeed={2}
              minPolarAngle={Math.PI / 4}
              maxPolarAngle={Math.PI / 2 + 0.1}
            />
          </Canvas>

          {/* Overlay UI */}
          <div className="absolute bottom-4 left-4 flex gap-3 z-10">
            <button onClick={() => setAutoRotate(!autoRotate)} className="w-12 h-12 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-slate-700 hover:text-emerald-500 hover:bg-white shadow-lg transition-all border border-white/50" title="Toggle Auto-Rotate">
              <i className={`fa-solid fa-rotate ${autoRotate ? 'text-emerald-500 animate-spin-slow' : ''}`}></i>
            </button>
            <button onClick={toggleFullscreen} className="w-12 h-12 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-slate-700 hover:text-emerald-500 hover:bg-white shadow-lg transition-all border border-white/50" title="Fullscreen">
              <i className={`fa-solid ${isFullscreen ? 'fa-compress' : 'fa-expand'}`}></i>
            </button>
          </div>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
