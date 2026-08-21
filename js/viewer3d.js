/**
 * SNEAKSTORE 3D Interactive Viewer System (js/viewer3d.js)
 * High-performance Three.js GLTF 3D Sneaker Model Viewer.
 * Features dynamic product model loading, model auto-framing, studio lighting, OrbitControls,
 * idle auto-rotation, soft ground reflection plane, responsive resizing, dark cyber loading state,
 * "3D MODEL COMING SOON" overlay for products without assigned models, and deep WebGL memory disposal.
 * Strictly NO flat 2D fallbacks, NO fake primitive geometry, and NO loading incorrect product models.
 */

(function() {
  let currentViewerInstance = null;

  // Deep WebGL Memory Disposal Helper
  function disposeObject3D(object) {
    if (!object) return;

    object.traverse((child) => {
      if (child.geometry) {
        child.geometry.dispose();
      }

      if (child.material) {
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((mat) => {
          if (!mat) return;
          // Dispose all texture channels
          const textureKeys = [
            'map', 'alphaMap', 'aoMap', 'bumpMap', 'displacementMap',
            'envMap', 'lightMap', 'metalnessMap', 'normalMap', 'roughnessMap', 'specularMap'
          ];
          textureKeys.forEach((key) => {
            if (mat[key] && typeof mat[key].dispose === 'function') {
              mat[key].dispose();
            }
          });
          mat.dispose();
        });
      }
    });
  }

  window.initSneakstore3DViewer = function(options = {}) {
    const containerId = options.containerId || '3d-stage-container';
    const canvasId = options.canvasId || 'sneaker-3d-canvas';
    const modelUrl = options.modelUrl || null;
    const productName = options.productName || 'SILHOUETTE';

    const container = document.getElementById(containerId);
    const canvas = document.getElementById(canvasId);
    const stageHint = document.getElementById('stage-controls-hint');
    const badgeText = document.getElementById('stage-badge-text');

    if (!container || !canvas) {
      console.error('[SNEAKSTORE 3D] Container or canvas element not found.');
      return;
    }

    // Clean up previous active viewer instance and memory completely
    if (currentViewerInstance && typeof currentViewerInstance.destroy === 'function') {
      currentViewerInstance.destroy();
      currentViewerInstance = null;
    }

    // Remove any previous overlays
    let loaderOverlay = container.querySelector('.viewer-3d-loader');
    let errorOverlay = container.querySelector('.viewer-3d-error');
    let comingSoonOverlay = container.querySelector('.viewer-3d-coming-soon');

    if (loaderOverlay) loaderOverlay.remove();
    if (errorOverlay) errorOverlay.remove();
    if (comingSoonOverlay) comingSoonOverlay.remove();

    function showLoader() {
      loaderOverlay = document.createElement('div');
      loaderOverlay.className = 'viewer-3d-loader';
      loaderOverlay.innerHTML = `
        <div class="spinner-glow"></div>
        <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent); margin-top: 1rem; letter-spacing: 0.08em;">
          LOADING 3D MODEL...
        </span>
      `;
      container.appendChild(loaderOverlay);
      loaderOverlay.style.display = 'flex';
      loaderOverlay.style.opacity = '1';
    }

    function hideLoader() {
      if (loaderOverlay) {
        loaderOverlay.style.opacity = '0';
        setTimeout(() => {
          if (loaderOverlay && loaderOverlay.parentNode) {
            loaderOverlay.parentNode.removeChild(loaderOverlay);
            loaderOverlay = null;
          }
        }, 350);
      }
    }

    function showComingSoon(name) {
      hideLoader();
      if (canvas) canvas.style.display = 'none';
      if (stageHint) stageHint.style.display = 'none';
      if (badgeText) badgeText.textContent = '3D MODEL COMING SOON';

      comingSoonOverlay = document.createElement('div');
      comingSoonOverlay.className = 'viewer-3d-coming-soon';
      comingSoonOverlay.innerHTML = `
        <div class="viewer-3d-coming-soon-icon">❖</div>
        <div class="viewer-3d-coming-soon-title">3D MODEL COMING SOON</div>
        <div class="viewer-3d-coming-soon-text">
          Interactive 3D silhouette for <strong>${name}</strong> is currently undergoing engineering refinement.
        </div>
      `;
      container.appendChild(comingSoonOverlay);
    }

    function showError(message) {
      hideLoader();
      if (canvas) canvas.style.display = 'none';
      if (stageHint) stageHint.style.display = 'none';
      if (badgeText) badgeText.textContent = '3D MODEL UNAVAILABLE';

      errorOverlay = document.createElement('div');
      errorOverlay.className = 'viewer-3d-error';
      errorOverlay.innerHTML = `
        <div class="viewer-3d-error-icon">⚠</div>
        <div class="viewer-3d-error-title">3D MODEL UNAVAILABLE</div>
        <div class="viewer-3d-error-text">
          ${message || 'Unable to load product model file.'}
        </div>
      `;
      container.appendChild(errorOverlay);
    }

    // Product has NO assigned model -> Show "3D MODEL COMING SOON"
    if (!modelUrl) {
      showComingSoon(productName);
      return;
    }

    // Validate Three.js engine
    if (typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') {
      console.error('[SNEAKSTORE 3D] Three.js engine or GLTFLoader is missing.');
      showError('3D rendering engine library missing.');
      return;
    }

    showLoader();
    if (badgeText) badgeText.textContent = 'INTERACTIVE 3D';
    if (stageHint) stageHint.style.display = 'block';
    canvas.style.display = 'block';

    try {
      let animationFrameId = null;
      let idleTimer = null;
      let resizeObserver = null;

      const width = container.clientWidth || 600;
      const height = container.clientHeight || 600;

      // 1. Scene & Camera Setup
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);

      // 2. WebGL Renderer Setup
      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // 3. Lighting Architecture
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
      keyLight.position.set(6, 10, 7);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x88bbff, 0.8);
      fillLight.position.set(-6, 4, 6);
      scene.add(fillLight);

      const cyanRimLight = new THREE.PointLight(0x63e6ff, 3.5, 30);
      cyanRimLight.position.set(-5, 5, -5);
      scene.add(cyanRimLight);

      const bottomReflector = new THREE.DirectionalLight(0x223344, 0.5);
      bottomReflector.position.set(0, -5, 2);
      scene.add(bottomReflector);

      // 4. Controls Architecture
      let controls = null;
      if (typeof THREE.OrbitControls !== 'undefined') {
        controls = new THREE.OrbitControls(camera, renderer.domElement);
      }

      const modelGroup = new THREE.Group();
      scene.add(modelGroup);

      // 5. Load Product-Specific GLB Model
      const loader = new THREE.GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          const model = gltf.scene;

          // Calculate bounding box & center geometry
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());

          model.position.sub(center);
          modelGroup.add(model);

          // Ground Plane Soft Shadow Disk
          const shadowCanvas = document.createElement('canvas');
          shadowCanvas.width = 256;
          shadowCanvas.height = 256;
          const ctx = shadowCanvas.getContext('2d');
          const gradient = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
          gradient.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
          gradient.addColorStop(0.4, 'rgba(0, 0, 0, 0.35)');
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, 256, 256);

          const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
          const shadowGeo = new THREE.PlaneGeometry(size.x * 1.6, size.z * 1.6);
          const shadowMat = new THREE.MeshBasicMaterial({
            map: shadowTexture,
            transparent: true,
            depthWrite: false
          });
          const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
          shadowPlane.rotation.x = -Math.PI / 2;
          shadowPlane.position.y = -size.y / 2 - 0.02;
          scene.add(shadowPlane);

          // Dynamic Camera Framing
          const maxDim = Math.max(size.x, size.y, size.z);
          const fovRad = (camera.fov * Math.PI) / 180;
          const aspect = camera.aspect || 1;

          let fitHeightDistance = maxDim / (2 * Math.tan(fovRad / 2));
          let fitWidthDistance = fitHeightDistance / aspect;
          let distance = 1.35 * Math.max(fitHeightDistance, fitWidthDistance);

          camera.position.set(distance * 0.65, distance * 0.35, distance * 0.9);
          camera.near = distance / 100;
          camera.far = distance * 10;
          camera.updateProjectionMatrix();
          camera.lookAt(0, 0, 0);

          if (controls) {
            controls.target.set(0, 0, 0);
            controls.enableDamping = true;
            controls.dampingFactor = 0.07;
            controls.enablePan = false;
            controls.minDistance = distance * 0.5;
            controls.maxDistance = distance * 2.5;
            controls.minPolarAngle = Math.PI * 0.15;
            controls.maxPolarAngle = Math.PI * 0.48;
            controls.autoRotate = true;
            controls.autoRotateSpeed = 1.2;

            controls.addEventListener('start', () => {
              controls.autoRotate = false;
              if (idleTimer) clearTimeout(idleTimer);
            });

            controls.addEventListener('end', () => {
              if (idleTimer) clearTimeout(idleTimer);
              idleTimer = setTimeout(() => {
                if (controls) controls.autoRotate = true;
              }, 2500);
            });

            controls.update();
          }

          hideLoader();

          // Render Loop
          function animate() {
            animationFrameId = requestAnimationFrame(animate);
            if (controls) {
              controls.update();
            } else {
              modelGroup.rotation.y += 0.003;
            }
            renderer.render(scene, camera);
          }
          animate();
        },
        undefined,
        (error) => {
          console.warn(`[SNEAKSTORE 3D] Model "${modelUrl}" not found or failed to load:`, error);
          showComingSoon(productName);
        }
      );

      // Responsive Resize Handler
      function onResize() {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth;
        const h = container.clientHeight || 600;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      }

      if (window.ResizeObserver) {
        resizeObserver = new ResizeObserver(() => onResize());
        resizeObserver.observe(container);
      } else {
        window.addEventListener('resize', onResize);
      }

      // Cleanup Instance Object
      currentViewerInstance = {
        destroy: function() {
          if (animationFrameId) cancelAnimationFrame(animationFrameId);
          if (idleTimer) clearTimeout(idleTimer);
          if (resizeObserver) resizeObserver.disconnect();
          if (controls) controls.dispose();
          
          disposeObject3D(scene);
          scene.clear();
          if (renderer) renderer.dispose();
        }
      };

    } catch (err) {
      console.error('[SNEAKSTORE 3D] WebGL Initialization Exception:', err);
      showComingSoon(productName);
    }
  };
})();
