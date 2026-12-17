// ============================================================================
// 1. Monochrome Dark-Studio 3D MacBook Pro + Lid-Opening Intro + Scroll Sync
// ============================================================================
(function initCinematicMacBook() {
  const canvas = document.getElementById('scene-canvas');
  if (!canvas || typeof THREE === 'undefined' || !THREE.GLTFLoader) return;

  // logarithmicDepthBuffer prevents Z-fighting / flickering on thin decals like AppleLogo!
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    logarithmicDepthBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.5, 40);
  camera.position.set(0, 0.7, 7.4);

  // ============================================================================
  // Cinematic Low-Key 3-Point Lighting (Moody Dark Titanium + Crisp Edge Rim)
  // ============================================================================
  const ambient = new THREE.AmbientLight(0xffffff, 0.06);
  scene.add(ambient);

  // Sculpted overhead key light — reveals form cleanly without washing out blacks
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.78);
  keyLight.position.set(3.2, 5.8, 4.2);
  scene.add(keyLight);

  // Cinematic back-left rim light carving a crisp silver edge against #000000
  const rimLight = new THREE.DirectionalLight(0xf4f4f8, 0.95);
  rimLight.position.set(-5.5, 3.2, -5.0);
  scene.add(rimLight);

  // Subtle gliding overhead sheen light for a living cinematic reflection on dark metal
  const sheenLight = new THREE.PointLight(0xffffff, 0.65, 11, 2);
  sheenLight.position.set(0.0, 2.8, 3.2);
  scene.add(sheenLight);

  // Soft screen bounce onto keyboard keys when lid opens
  const screenBounce = new THREE.PointLight(0xd4d4d8, 0.0, 3.6, 2);
  screenBounce.position.set(0, 0.42, 0.45);

  // ============================================================================
  // 2. Monochrome Dark-Mode IDE Coding Screen (Generic Systems / UI / K8s Code)
  // ============================================================================
  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 1024;
  scrCanvas.height = 640;
  const ctx = scrCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(scrCanvas);
  screenTex.encoding = THREE.sRGBEncoding;
  screenTex.flipY = true;
  screenTex.anisotropy = 8;

  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex,
    color: new THREE.Color(0x000000), // Smoothly brightens from 0x000000 -> 0xffffff as lid opens!
  });

  const codeFiles = {
    api: {
      tab: 'OrderService.java',
      badge: 'JAVA 21',
      tree: ['src/', '  domain/', '    OrderService.java', '    EventBus.java', '  infra/', '    Repository.java', '  main.java'],
      activeFileIdx: 2,
      lines: [
        ['@Service', '#8e8e93'],
        ['public final class OrderService {', '#ffffff'],
        ['', '#52525b'],
        ['  private final EventPublisher bus;', '#a1a1aa'],
        ['  private final OrderRepository repo;', '#a1a1aa'],
        ['', '#52525b'],
        ['  @Transactional', '#8e8e93'],
        ['  public Receipt execute(Command cmd) {', '#ffffff'],
        ['    var entity = repo.save(Order.from(cmd));', '#e4e4e7'],
        ['    bus.publish(new CreatedEvent(entity.id()));', '#d4d4d8'],
        ['    return Receipt.accepted(entity.id());', '#ffffff'],
        ['  }', '#ffffff'],
        ['}', '#ffffff'],
      ],
      term: [
        '$ ./gradlew test --parallel',
        'BUILD SUCCESSFUL in 1.4s · 48/48 tests passed',
      ],
    },
    ui: {
      tab: 'useStream.ts',
      badge: 'TYPESCRIPT',
      tree: ['app/', '  hooks/', '    useStream.ts', '    useAuth.ts', '  components/', '    Viewport.tsx', '  index.ts'],
      activeFileIdx: 2,
      lines: [
        ['export function useStream<T>(endpoint: string) {', '#ffffff'],
        ['  const [state, setState] = useState<T | null>(null);', '#d4d4d8'],
        ['  const [connected, setConnected] = useState(false);', '#d4d4d8'],
        ['', '#52525b'],
        ['  useEffect(() => {', '#ffffff'],
        ['    const source = new EventSource(endpoint);', '#e4e4e7'],
        ['    source.onopen = () => setConnected(true);', '#a1a1aa'],
        ['    source.onmessage = (e) => {', '#e4e4e7'],
        ['      setState(JSON.parse(e.data) as T);', '#ffffff'],
        ['    };', '#e4e4e7'],
        ['    return () => source.close();', '#a1a1aa'],
        ['  }, [endpoint]);', '#ffffff'],
        ['  return { state, connected };', '#ffffff'],
        ['}', '#ffffff'],
      ],
      term: [
        '$ npm run build -- --configuration=production',
        'Bundle ready · 118 kB gzipped · 0 warnings',
      ],
    },
    game: {
      tab: 'RealityCharacter.cpp',
      badge: 'C++ · UE 5.9',
      tree: ['Source/', '  RenderedReality/', '    RealityCharacter.cpp', '    PerceptionSystem.cpp', '    AnomalyTrigger.cpp', '  Shaders/', '  Maps/'],
      activeFileIdx: 2,
      lines: [
        ['#include "RealityCharacter.h"', '#8e8e93'],
        ['#include "PerceptionSystem.h"', '#8e8e93'],
        ['', '#52525b'],
        ['ARealityCharacter::ARealityCharacter() {', '#ffffff'],
        ['  PrimaryActorTick.bCanEverTick = true;', '#a1a1aa'],
        ['  GetCharacterMovement()->MaxWalkSpeed = 380.f;', '#a1a1aa'],
        ['}', '#ffffff'],
        ['', '#52525b'],
        ['void ARealityCharacter::Tick(float DeltaTime) {', '#ffffff'],
        ['  Super::Tick(DeltaTime);', '#e4e4e7'],
        ['  if (Perception) Perception->Update(DeltaTime);', '#e4e4e7'],
        ['}', '#ffffff'],
      ],
      term: [
        '$ RunUAT BuildCookRun -platform=Win64',
        'Build succeeded · UE 5.9 · 60 FPS · 0 errors',
      ],
    },
  };

  let forcedView = null;

  function pickView(stageIdx) {
    if (forcedView) return forcedView;
    if (stageIdx <= 1) return 'api';
    if (stageIdx <= 3) return 'ui';
    return 'game';
  }

  function renderScreen(stageIdx, t) {
    const viewKey = pickView(stageIdx);
    const file = codeFiles[viewKey] || codeFiles.api;
    const blink = Math.floor(t * 2) % 2 === 0;

    // Pure obsidian IDE background
    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, 1024, 640);

    // Top bar
    ctx.fillStyle = '#0d0d10';
    ctx.fillRect(0, 0, 1024, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 42, 1024, 1);

    // Subtle monochrome window controls
    [0.24, 0.36, 0.52].forEach((alpha, i) => {
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(24 + i * 20, 21, 4.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Active tab
    ctx.fillStyle = '#141418';
    ctx.fillRect(216, 6, 210, 36);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(216, 6, 210, 2);
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText(file.tab, 232, 28);

    // Right language badge
    ctx.fillStyle = '#71717a';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(file.badge, 900, 27);

    // Left Explorer Sidebar
    ctx.fillStyle = '#0a0a0c';
    ctx.fillRect(0, 43, 215, 597);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(215, 43, 1, 597);

    ctx.fillStyle = '#52525b';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillText('EXPLORER', 20, 74);

    ctx.font = '400 13px "IBM Plex Mono", monospace';
    file.tree.forEach((item, i) => {
      const y = 104 + i * 28;
      if (i === file.activeFileIdx) {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(8, y - 16, 198, 24);
        ctx.fillStyle = '#ffffff';
      } else {
        ctx.fillStyle = '#71717a';
      }
      ctx.fillText(item, 20, y);
    });

    // Code Editor Area (clean generic code + subtle highlight on active line)
    const activeLine = Math.floor(t * 0.65) % file.lines.length;
    ctx.font = '400 17px "IBM Plex Mono", monospace';
    file.lines.forEach(([txt, col], i) => {
      const y = 84 + i * 31;
      if (i === activeLine) {
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(216, y - 20, 808, 28);
      }
      ctx.fillStyle = i === activeLine ? '#a1a1aa' : '#3f3f46';
      ctx.fillText(String(i + 1).padStart(2, ' '), 236, y);

      ctx.fillStyle = col;
      ctx.fillText(txt, 282, y);

      if (i === activeLine && blink) {
        const w = ctx.measureText(txt).width;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(284 + w, y - 15, 8, 19);
      }
    });

    // Integrated Terminal Panel at Bottom
    ctx.fillStyle = '#0a0a0d';
    ctx.fillRect(216, 514, 808, 126);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(216, 514, 808, 1);

    ctx.fillStyle = '#71717a';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillText('TERMINAL', 236, 538);

    ctx.font = '400 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(file.term[0], 236, 568);
    ctx.fillStyle = '#a1a1aa';
    ctx.fillText(file.term[1], 236, 594);

    // Subtle bezel vignette so screen melts smoothly into frame
    const vig = ctx.createRadialGradient(512, 320, 280, 512, 320, 620);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 1024, 640);

    screenTex.needsUpdate = true;
  }

  // ============================================================================
  // 3. Load Community MacBook Pro GLTF + Fix AppleLogo Z-Fighting + Space Black Finish
  // ============================================================================
  const pivot = new THREE.Group();
  scene.add(pivot);
  pivot.add(screenBounce);

  let lidNode = null;
  let lidOpenRotX = 1.31;
  const lidClosedRotX = Math.PI;

  const dracoLoader = new THREE.DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  const gltfLoader = new THREE.GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const primaryUrl = window.location.protocol === 'file:'
    ? 'https://threejs-journey.com/resources/models/macbook_model.gltf'
    : './models/macbook.gltf';

  function onModelLoaded(gltf) {
    const model = gltf.scene;

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 3.55 / (maxDim || 1);

    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale - 0.14, -center.z * scale);

    model.traverse((child) => {
      if (child.name === 'Top') {
        lidNode = child;
        lidOpenRotX = child.rotation.x;
        child.rotation.x = lidClosedRotX; // Start closed for smooth opening transition
      }

      if (child.isMesh && child.material) {
        const matName = child.material.name || '';
        const nodeName = child.name || '';

        if (matName === 'Screen') {
          // Original GLTF Screen mesh has no UVs (it is the full black bezel backing)
          child.material = new THREE.MeshStandardMaterial({
            color: 0x050507,
            roughness: 0.16,
            metalness: 0.1,
          });
        } else if (matName === 'DisplayGlass' || matName === 'ScreenGlass') {
          // Hide outer glass planes so they never cast a white glare film over the code
          child.visible = false;
        } else if (matName.includes('AppleLogo') || nodeName.includes('AppleLogo')) {
          // Fix Apple logo flickering permanently with polygonOffset + subtle dark-silver mirror glint
          child.material = new THREE.MeshStandardMaterial({
            color: 0x2e3038,
            metalness: 0.72,
            roughness: 0.18,
            polygonOffset: true,
            polygonOffsetFactor: -4,
            polygonOffsetUnits: -4,
          });
          child.renderOrder = 2;
        } else if (matName === 'Frame.001') {
          // Satin Space Black / Dark Titanium — deep blacks in shadow, crisp silver highlights on edges
          child.material = new THREE.MeshStandardMaterial({
            color: 0x16171c,
            metalness: 0.54,
            roughness: 0.34,
            vertexColors: false,
          });
        } else {
          // Matte dark keys, hinge, rubber
          if (child.material.color) {
            child.material.color.multiplyScalar(0.28);
          }
          child.material.vertexColors = false;
          if (typeof child.material.metalness === 'number') {
            child.material.metalness = Math.min(child.material.metalness, 0.32);
          }
          if (typeof child.material.roughness === 'number') {
            child.material.roughness = Math.max(child.material.roughness, 0.55);
          }
        }
      }
    });

    // Mount a precision-fitted 16:10 Retina display plane with proper UVs directly inside the lid
    if (lidNode) {
      const displayPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(5.016, 3.112),
        screenMat
      );
      displayPlane.position.set(-0.0012, -0.057, -1.9127);
      displayPlane.rotation.x = -Math.PI / 2;
      lidNode.add(displayPlane);
    }

    pivot.add(model);
  }

  gltfLoader.load(
    primaryUrl,
    onModelLoaded,
    undefined,
    () => {
      if (primaryUrl !== 'https://threejs-journey.com/resources/models/macbook_model.gltf') {
        gltfLoader.load('https://threejs-journey.com/resources/models/macbook_model.gltf', onModelLoaded);
      }
    }
  );

  // ============================================================================
  // 4. 7-Stage Scroll Choreography
  // ============================================================================
  const isDesktop = () => window.innerWidth > 860;

  function getStage(idx) {
    const d = isDesktop() ? 1 : 0;
    const stages = [
      // 0: Hero — closed MacBook positioned cleanly on the RIGHT so it never overlaps Hero text on the left
      { px: 1.55 * d, py: -0.28, pz: 0.0, rx: 0.24, ry: -0.42, rz: 0.0, cz: 7.4, lidOffset: 0.0 },
      // 1: Backend — sleek profile shot on the RIGHT
      { px: 1.9 * d, py: -0.16, pz: 0.2, rx: 0.1, ry: -1.12, rz: 0.02, cz: 6.5, lidOffset: -0.04 },
      // 2: Systems — front-facing on the RIGHT showing live coding screen
      { px: 1.65 * d, py: -0.18, pz: 0.4, rx: 0.08, ry: -0.22, rz: 0.0, cz: 6.1, lidOffset: -0.08 },
      // 3: Full Screen Zoom — dives close into the Retina display
      { px: 1.25 * d, py: -0.28, pz: 1.85, rx: 0.02, ry: -0.1, rz: 0.0, cz: 4.9, lidOffset: -0.12 },
      // 4: DevOps — glides to the LEFT
      { px: -1.75 * d, py: -0.12, pz: 0.3, rx: 0.18, ry: 0.46, rz: -0.02, cz: 6.3, lidOffset: -0.04 },
      // 5: Code Layer Switcher — angled right for live code preview
      { px: 1.72 * d, py: -0.16, pz: 0.45, rx: 0.12, ry: -0.32, rz: 0.0, cz: 5.9, lidOffset: -0.06 },
      // 6: Finale — glides back to CENTER
      { px: 0.0, py: 0.08, pz: -0.2, rx: 0.16, ry: 0.0, rz: 0.0, cz: 7.4, lidOffset: 0.04 },
    ];
    return stages[Math.min(Math.max(idx, 0), stages.length - 1)];
  }

  const state = { px: isDesktop() ? 1.55 : 0, py: -0.28, pz: 0, rx: 0.24, ry: -0.42, rz: 0, cz: 7.4, lidOffset: 0, lidOpen: 0 };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let scrollNorm = 0;
  function onScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Monochrome Code Layer Switcher (Stage 5)
  document.querySelectorAll('.mode-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-card').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      forcedView = btn.getAttribute('data-view') || 'api';
    });
  });

  const lerp = (a, b, k) => a + (b - a) * k;
  const clock = new THREE.Clock();
  let lastDraw = 0;

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    pointer.x = lerp(pointer.x, pointer.tx, 0.05);
    pointer.y = lerp(pointer.y, pointer.ty, 0.05);

    const stageFloat = scrollNorm * 6;
    const i0 = Math.floor(stageFloat);
    const i1 = Math.min(6, i0 + 1);
    const frac = stageFloat - i0;
    const ease = frac * frac * (3 - 2 * frac);
    const activeStage = Math.round(stageFloat);

    if (activeStage !== 5) forcedView = null;

    // Scroll-driven lid opening: closed (0) at top of page, opens smoothly from 0% -> 22% scroll,
    // and closes smoothly back to flat if you scroll back up to the top!
    const rawLid = Math.min(1, Math.max(0, scrollNorm / 0.22));
    const targetLidOpen = rawLid * rawLid * (3 - 2 * rawLid);

    const s0 = getStage(i0);
    const s1 = getStage(i1);

    const damp = 0.075;
    state.px = lerp(state.px, lerp(s0.px, s1.px, ease), damp);
    state.py = lerp(state.py, lerp(s0.py, s1.py, ease) + Math.sin(t * 0.8) * 0.03, damp);
    state.pz = lerp(state.pz, lerp(s0.pz, s1.pz, ease), damp);
    state.rx = lerp(state.rx, lerp(s0.rx, s1.rx, ease) + pointer.y * 0.06, damp);
    state.ry = lerp(state.ry, lerp(s0.ry, s1.ry, ease) + pointer.x * 0.11, damp);
    state.rz = lerp(state.rz, lerp(s0.rz, s1.rz, ease), damp);
    state.cz = lerp(state.cz, lerp(s0.cz, s1.cz, ease), damp);
    state.lidOffset = lerp(state.lidOffset, lerp(s0.lidOffset, s1.lidOffset, ease), damp);
    state.lidOpen = lerp(state.lidOpen, targetLidOpen, 0.085);

    pivot.position.set(state.px, state.py, state.pz);
    pivot.rotation.set(state.rx, state.ry, state.rz);

    // Subtle cinematic light sweep across the dark metallic chassis
    sheenLight.position.set(
      state.px + Math.sin(t * 0.45) * 2.4 + pointer.x * 1.2,
      2.7 - pointer.y * 0.6,
      state.pz + 3.2
    );

    if (lidNode) {
      const targetOpenAngle = lidOpenRotX + state.lidOffset;
      lidNode.rotation.x = lerp(lidClosedRotX, targetOpenAngle, state.lidOpen);
    }

    // Screen powers on smoothly only as the lid opens, and dims off when closed!
    const screenGlow = Math.max(0, (state.lidOpen - 0.12) / 0.88);
    screenMat.color.setScalar(screenGlow * 0.92);
    screenBounce.intensity = screenGlow * 0.4;

    camera.position.set(0, 0.7, state.cz);
    camera.lookAt(state.px * 0.25, state.py + 0.1, state.pz);

    if (t - lastDraw > 0.08) {
      lastDraw = t;
      renderScreen(activeStage, t);
    }

    renderer.render(scene, camera);
  }

  renderScreen(0, 0);
  animate();
})();

// ============================================================================
// 5. Scroll Reveal + Animated Counters
// ============================================================================
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target') || '0', 10);
  if (!target || el.dataset.counted) return;
  el.dataset.counted = '1';
  const duration = 900;
  const start = performance.now();
  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.counter').forEach(animateCounter);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ============================================================================
// 6. Live Health Check for Demo Cluster
// ============================================================================
(async function checkCareNowStatus() {
  const wrap = document.getElementById('carenow-status');
  if (!wrap) return;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const res = await fetch('https://carenow-backend.ducsphaam.id.vn/api/v1/health', {
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      wrap.innerHTML = '<span class="sdot online"></span><span class="mono">K8S CLUSTER ONLINE · HTTPS 200</span>';
    } else {
      wrap.innerHTML = '<span class="sdot offline"></span><span class="mono">DEMO SLEEPING</span>';
    }
  } catch {
    wrap.innerHTML = '<span class="sdot offline"></span><span class="mono">DEMO OFFLINE</span>';
  }
})();

// ============================================================================
// 7. Language Switcher (VI / EN)
// ============================================================================
const I18N = {
  vi: {
    _title: 'Phạm Anh Đức — Kỹ sư Phần mềm',
    'nav.engineering': 'Kỹ thuật',
    'nav.architecture': 'Kiến trúc',
    'nav.gamedev': 'Làm game',
    'nav.stack': 'Công nghệ',
    'nav.contact': 'Liên hệ',
    'hero.title': 'Viết code như thể<br />đang tăng ca.',
    'hero.subcopy':
      '<strong>Developer</strong> tại PLPGROUP CO., LTD (Hà Nội). Phát triển phần mềm xuyên suốt Frontend, Backend, Mobile và theo đuổi Game Engineering độc lập.',
    'hero.scroll': 'CUỘN ĐỂ MỞ',
    's1.unit': 'NỀN TẢNG',
    's1.title': 'Frontend, Backend<br />&amp; Mobile.',
    's1.subcopy':
      'Xây dựng và duy trì tính năng xuyên suốt từ giao diện web (React, Next.js, Angular), ứng dụng di động (Flutter, Dart) đến dịch vụ backend (Spring Boot, Node.js, Express).',
    's2.unit': 'NGÔN NGỮ',
    's2.title': 'Code sạch mỗi ngày.<br />Hệ thống luôn mở rộng.',
    's2.subcopy':
      'Làm việc linh hoạt với <strong>C#, Java, TypeScript, JavaScript, Python &amp; PHP</strong>. Tập trung vào kiến trúc phần mềm dễ bảo trì, thiết kế hệ thống phân tán và tối ưu dữ liệu với PostgreSQL, MySQL, MongoDB &amp; Redis.',
    's3.title': 'Tạo ra sản phẩm,<br />học từ từng dòng code.',
    's3.subcopy':
      'Từ các hệ thống thời gian thực như <strong>CareNow</strong> đến các dự án phần mềm và trò chơi độc lập — luôn ưu tiên nền tảng kỹ thuật vững chắc và khả năng mở rộng lâu dài.',
    's3.roleLabel': 'VAI TRÒ',
    's3.locationLabel': 'ĐỊA ĐIỂM',
    's3.locationVal': 'Hà Nội, Việt Nam · UTC+7',
    's3.focusLabel': 'TRỌNG TÂM',
    's3.focusVal': 'Thiết kế hệ thống & Game Dev',
    's4.unit': 'GAME ĐỘC LẬP',
    's4.title': 'Rendered Reality.<br />Phát triển trên Unreal Engine 5.9.',
    's4.subcopy':
      'Dự án game độc lập đang phát triển cho <strong>PC (Steam)</strong> trên nền tảng Unreal Engine 5.9 — thuộc thể loại kinh dị, tâm lý và bí ẩn, tập trung vào bầu không khí u ám, chiều sâu tâm lý và trải nghiệm khám phá đầy ám ảnh.',
    's5.title': 'Một kỹ sư.<br />Ba mảng chuyên môn.',
    's5.subcopy': 'Chọn một mảng bên dưới để xem code trực tiếp trên màn hình MacBook 3D.',
    's6.tagline': 'Hà Nội, Việt Nam · Cà phê, lo-fi & debug xuyên đêm',
    's6.title': 'Cùng tạo nên điều thực sự.',
    's6.copy': 'Sao chép',
    'grid.col1': 'Backend & Dữ liệu',
    'grid.langs': 'NGÔN NGỮ',
    'grid.frameworks': 'FRAMEWORK',
    'grid.dbs': 'CƠ SỞ DỮ LIỆU',
    'grid.col2': 'Frontend & Di động',
    'grid.mobile': 'DI ĐỘNG',
    'grid.interactive': 'TƯƠNG TÁC',
    'grid.col3': 'Game & Vận hành',
    'grid.engines': 'GAME ENGINE',
    'grid.indie': 'DỰ ÁN ĐỘC LẬP',
    'grid.tooling': 'CÔNG CỤ',
    _copiedToast: 'Đã sao chép contact@ducsphaam.id.vn',
  },
  en: {
    _title: 'Phạm Anh Đức — Software Engineer',
    'nav.engineering': 'Engineering',
    'nav.architecture': 'Architecture',
    'nav.gamedev': 'Game Dev',
    'nav.stack': 'Stack',
    'nav.contact': 'Contact',
    'hero.title': "Code like you're<br />in overtime.",
    'hero.subcopy':
      '<strong>Developer</strong> at PLPGROUP CO., LTD (Hanoi). Building software across Frontend, Backend, Mobile, and pursuing independent Game Engineering.',
    'hero.scroll': 'SCROLL TO OPEN',
    's1.unit': 'PLATFORMS',
    's1.title': 'Frontend, Backend<br />&amp; Mobile.',
    's1.subcopy':
      'Building and maintaining features end-to-end across web interfaces (React, Next.js, Angular), mobile apps (Flutter, Dart), and backend services (Spring Boot, Node.js, Express).',
    's2.unit': 'LANGUAGES',
    's2.title': 'Clean code by day.<br />Scalable systems always.',
    's2.subcopy':
      'Working fluently with <strong>C#, Java, TypeScript, JavaScript, Python &amp; PHP</strong>. Focused on maintainable software architecture, distributed system design, and data optimization with PostgreSQL, MySQL, MongoDB &amp; Redis.',
    's3.title': 'Building things,<br />learning every line.',
    's3.subcopy':
      'From real-time systems like <strong>CareNow</strong> to independent software and game projects — always prioritizing solid engineering foundations and long-term scalability.',
    's3.roleLabel': 'ROLE',
    's3.locationLabel': 'LOCATION',
    's3.locationVal': 'Hanoi, Vietnam · UTC+7',
    's3.focusLabel': 'FOCUS',
    's3.focusVal': 'System Design & Game Dev',
    's4.unit': 'INDIE TITLE',
    's4.title': 'Rendered Reality.<br />Built with Unreal Engine 5.9.',
    's4.subcopy':
      'An independent game project in development for <strong>PC (Steam)</strong> powered by Unreal Engine 5.9 — a psychological horror and mystery title focused on dark atmosphere, psychological depth, and haunting exploration.',
    's5.title': 'One engineer.<br />Three crafts.',
    's5.subcopy': 'Select a layer below to inspect live code on the 3D MacBook screen.',
    's6.tagline': 'Hanoi, Vietnam · Coffee, lo-fi & late-night debugging',
    's6.title': "Let's build something real.",
    's6.copy': 'Copy',
    'grid.col1': 'Backend & Data',
    'grid.langs': 'LANGUAGES',
    'grid.frameworks': 'FRAMEWORKS',
    'grid.dbs': 'DATABASES',
    'grid.col2': 'Frontend & Mobile',
    'grid.mobile': 'MOBILE',
    'grid.interactive': 'INTERACTIVE',
    'grid.col3': 'Game & Delivery',
    'grid.engines': 'GAME ENGINES',
    'grid.indie': 'INDIE PROJECT',
    'grid.tooling': 'TOOLING',
    _copiedToast: 'Copied contact@ducsphaam.id.vn',
  },
};

let currentLang = (() => {
  try {
    const saved = localStorage.getItem('portfolio_lang');
    if (saved === 'vi' || saved === 'en') return saved;
  } catch {}
  return 'vi';
})();

function applyLanguage(lang) {
  const dict = I18N[lang] || I18N.vi;
  currentLang = lang;
  document.documentElement.lang = lang;
  document.title = dict._title;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key] !== undefined) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (key && dict[key] !== undefined) el.innerHTML = dict[key];
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const active = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  try {
    localStorage.setItem('portfolio_lang', lang);
  } catch {}
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.getAttribute('data-lang');
    if (lang && lang !== currentLang) applyLanguage(lang);
  });
});

applyLanguage(currentLang);

// ============================================================================
// 8. Copy Email + Toast
// ============================================================================
const copyBtn = document.getElementById('copy-email');
const toast = document.getElementById('toast');
let toastTimer;

function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

copyBtn?.addEventListener('click', async () => {
  const dict = I18N[currentLang] || I18N.vi;
  try {
    await navigator.clipboard.writeText('contact@ducsphaam.id.vn');
    showToast(dict._copiedToast);
  } catch {
    showToast('contact@ducsphaam.id.vn');
  }
});
