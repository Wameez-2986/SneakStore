/**
 * SNEAKSTORE 3D Interactive Viewer System (js/viewer3d.js)
 * High-performance Three.js GLTF 3D model viewer with automatic graceful fallback
 * to high-resolution local product images whenever a 3D model is unavailable.
 * NO fake geometric primitives (cubes, cylinders, spheres) placeholder meshes.
 */

window.initSneakstore3DViewer = function(options = {}) {
  const containerId = options.containerId || '3d-stage-container';
  const canvasId = options.canvasId || 'sneaker-3d-canvas';
  const mainVisualId = options.mainVisualId || 'product-main-visual';
  const modelUrl = options.modelUrl || null;
  const fallbackImgUrl = options.fallbackImgUrl || 'assets/images/products/velocity.webp';

  const container = document.getElementById(containerId);
  const canvas = document.getElementById(canvasId);
  const mainVisual = document.getElementById(mainVisualId);
  const stageHint = document.getElementById('stage-controls-hint');
  const badgeText = document.getElementById('stage-badge-text');

  if (!container) return;

  // Render Loading Overlay
  let loaderOverlay = container.querySelector('.viewer-3d-loader');
  
  function hideLoader() {
    if (loaderOverlay) {
      loaderOverlay.style.opacity = '0';
      setTimeout(() => {
        loaderOverlay.style.display = 'none';
      }, 300);
    }
  }

  // Graceful Fallback Handler: Displays High-Res Local Product Image
  function activateFallbackImage() {
    hideLoader();

    // Hide 3D Canvas and Drag Controls Hint
    if (canvas) canvas.style.display = 'none';
    if (stageHint) stageHint.style.display = 'none';
    if (badgeText) badgeText.textContent = 'PRECISION VISUAL';

    // Show 2D Product Main Visual Image
    if (mainVisual) {
      if (fallbackImgUrl) mainVisual.src = fallbackImgUrl;
      mainVisual.style.display = 'block';
    }
  }

  // If no 3D GLB model URL is supplied or invalid, immediately use local product image
  if (!modelUrl) {
    activateFallbackImage();
    return;
  }

  // Check Three.js Availability
  if (typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') {
    activateFallbackImage();
    return;
  }

  // Create loading overlay if trying to load actual GLB model
  if (!loaderOverlay) {
    loaderOverlay = document.createElement('div');
    loaderOverlay.className = 'viewer-3d-loader';
    loaderOverlay.style.position = 'absolute';
    loaderOverlay.style.top = '0';
    loaderOverlay.style.left = '0';
    loaderOverlay.style.width = '100%';
    loaderOverlay.style.height = '100%';
    loaderOverlay.style.background = 'rgba(5, 6, 8, 0.85)';
    loaderOverlay.style.display = 'flex';
    loaderOverlay.style.flexDirection = 'column';
    loaderOverlay.style.alignItems = 'center';
    loaderOverlay.style.justifyContent = 'center';
    loaderOverlay.style.zIndex = '20';
    loaderOverlay.style.transition = 'opacity 0.4s ease';
    loaderOverlay.innerHTML = `
      <div class="spinner-glow"></div>
      <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent); margin-top: 1rem;">
        LOADING 3D SILHOUETTE...
      </span>
    `;
    container.appendChild(loaderOverlay);
  }

  try {
    const width = container.clientWidth || 600;
    const height = 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.5, 7.5);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const cyanRimLight = new THREE.PointLight(0x63E6FF, 3.5, 25);
    cyanRimLight.position.set(-5, 4, -4);
    scene.add(cyanRimLight);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const loader = new THREE.GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 4.0 / maxDim;

        model.position.sub(center);
        model.scale.set(scale, scale, scale);

        modelGroup.add(model);
        hideLoader();

        // Reveal Canvas & Drag Controls Hint for valid 3D GLB Model
        if (canvas) canvas.style.display = 'block';
        if (mainVisual) mainVisual.style.display = 'none';
        if (stageHint) stageHint.style.display = 'block';
        if (badgeText) badgeText.textContent = '3D-READY VISUAL STAGE';

        let isDragging = false;
        let previousMouseX = 0;
        let previousMouseY = 0;

        canvas.addEventListener('mousedown', (e) => {
          isDragging = true;
          previousMouseX = e.clientX;
          previousMouseY = e.clientY;
        });

        window.addEventListener('mouseup', () => { isDragging = false; });

        canvas.addEventListener('mousemove', (e) => {
          if (!isDragging) return;
          const deltaX = e.clientX - previousMouseX;
          const deltaY = e.clientY - previousMouseY;

          modelGroup.rotation.y += deltaX * 0.008;
          modelGroup.rotation.x += deltaY * 0.008;

          previousMouseX = e.clientX;
          previousMouseY = e.clientY;
        });

        function animate() {
          requestAnimationFrame(animate);
          if (!isDragging) {
            modelGroup.rotation.y += 0.003;
          }
          renderer.render(scene, camera);
        }
        animate();
      },
      undefined,
      (error) => {
        console.warn('[SNEAKSTORE 3D] GLB model failed to load. Falling back to local product image.', error);
        activateFallbackImage();
      }
    );

  } catch (err) {
    console.error('[SNEAKSTORE 3D] WebGL Initialization Error:', err);
    activateFallbackImage();
  }
};
