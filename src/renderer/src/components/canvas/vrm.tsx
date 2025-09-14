import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VRMLoaderPlugin } from '@pixiv/three-vrm';

interface VRMComponentProps {
  modelPath: string;
  className?: string;
}

export function VRMComponent({ modelPath, className }: VRMComponentProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const vrmRef = useRef<any>(null);
  const frameIdRef = useRef<number | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // 初始化Three.js场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      30,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.2, 3.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    
    mountRef.current.appendChild(renderer.domElement);

    // 添加OrbitControls - 芙宁娜视角控制器
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    
    // 优化控制器参数，适配芙宁娜模型
    controls.enabled = true;
    controls.enableDamping = true; // 平滑阻尼效果
    controls.dampingFactor = 0.05; // 阻尼系数
    controls.enableZoom = true; // 允许缩放
    controls.enableRotate = true; // 允许旋转
    controls.enablePan = false; // 禁用平移（保持角色在中心）
    
    // 设置控制器目标 - 聚焦芙宁娜的中心位置 (胸部/面部高度)
    controls.target.set(0, 0.8, 0);
    
    // 缩放限制 - 近距离观察芙宁娜的可爱表情，远距离看全身
    controls.minDistance = 1.2; // 最近距离（靠近看脸）
    controls.maxDistance = 6.0; // 最远距离（全身视角）
    
    // 自动旋转设置（可选）
    controls.autoRotate = false; // 默认关闭
    controls.autoRotateSpeed = 0.5; // 自动旋转速度
    
    controls.update(); // 更新控制器

    // 添加光照
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(2, 2, 2);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const ambientLight = new THREE.AmbientLight(0x404040, 0.8);
    scene.add(ambientLight);

    // 加载VRM模型
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));

    loader.load(
      modelPath,
      (gltf) => {
        const vrm = gltf.userData.vrm;
        vrmRef.current = vrm;
        scene.add(vrm.scene);
        
        // 设置动画循环
        const clock = new THREE.Clock();
        const animate = () => {
          frameIdRef.current = requestAnimationFrame(animate);
          const deltaTime = clock.getDelta();
          
          // 更新控制器（鼠标拖动平滑效果）
          if (controlsRef.current) {
            controlsRef.current.update();
          }
          
          if (vrm) {
            vrm.update(deltaTime);
          }
          
          renderer.render(scene, camera);
        };
        animate();
      },
      (progress) => {
        console.log('Loading VRM...', 100.0 * (progress.loaded / progress.total), '%');
      },
      (error) => {
        console.error('Error loading VRM:', error);
      }
    );

    // 处理窗口大小变化
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current) return;
      
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // 清理函数
    return () => {
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      // 清理控制器资源
      if (controlsRef.current) {
        controlsRef.current.dispose();
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [modelPath]);

  return <div ref={mountRef} className={className} style={{ width: '100%', height: '100%' }} />;
}