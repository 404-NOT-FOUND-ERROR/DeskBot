import * as THREE from "three";
import { createShapingFigure } from "../vendor/shaping/shapingFigures.ts";
import { protagonistId } from "./story-settings.mjs";

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default" });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  return renderer;
}

export function sizeRenderer(renderer, camera, element, verticalSpan, horizontalSpan = 0) {
  const { width, height } = element.getBoundingClientRect();
  if (!width || !height) return false;
  const aspect = width / height;
  const viewHeight = Math.max(verticalSpan, horizontalSpan / aspect);
  camera.left = -viewHeight * aspect * 0.5;
  camera.right = viewHeight * aspect * 0.5;
  camera.top = viewHeight * 0.5;
  camera.bottom = -viewHeight * 0.5;
  camera.updateProjectionMatrix();
  const pixelRatio = renderer.getPixelRatio();
  const logicalWidth = Math.round(width);
  const logicalHeight = Math.round(height);
  const canvas = renderer.domElement;
  if (canvas.width !== Math.floor(logicalWidth * pixelRatio)
    || canvas.height !== Math.floor(logicalHeight * pixelRatio)) {
    renderer.setSize(logicalWidth, logicalHeight, false);
  }
  return true;
}

const wardrobe = {
  wetland_frog: {
    form: { direction_id: "wetland_frog", stage_id: null, figure_form: "leaf-frog", label: "荷叶青蛙", accessories: ["leaf-collar", "frog-brow"] }
  },
  chef: {
    vocation: { direction_id: "chef", stage_id: null, figure_vocation: "chef", label: "灶边厨师", accessories: ["chef-hat", "chef-apron"] }
  },
  workshop_maker: {
    vocation: { direction_id: "workshop_maker", stage_id: null, figure_vocation: "workshop-maker", label: "工坊学徒", accessories: ["maker-goggles", "maker-apron"] }
  }
};

export function makeFigure(actorId, seed, appearance) {
  const look = appearance ? {
    schema: "deskbot.role-stage-appearance.v1",
    form: null,
    vocation: null,
    physical_shell_changed: false,
    ...wardrobe[appearance]
  } : null;
  const figure = createShapingFigure(actorId, seed, look);
  figure.focusRing.visible = false;
  figure.pulseRing.visible = false;
  return figure;
}

export function createPortrait(canvas, fallback) {
  let renderer;
  try {
    renderer = createRenderer(canvas);
  } catch {
    canvas.hidden = true;
    fallback.hidden = false;
    return { present() {}, clear() {} };
  }
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 2, -2, 0.1, 50);
  camera.position.set(0, 3.7, 13);
  camera.lookAt(0, 1.62, 0);
  scene.add(new THREE.HemisphereLight(0xfff0d6, 0x6c836d, 2.05));
  const key = new THREE.DirectionalLight(0xfff7e4, 2.1);
  key.position.set(-3, 6, 5);
  scene.add(key);
  const variants = new Map();
  const current = makeFigure(protagonistId, 1);
  current.group.position.x = -2.08;
  scene.add(current.group);
  let next = null;
  let angle = 0.26;
  let drag = null;

  const render = () => {
    if (!next || !canvas.isConnected || !sizeRenderer(renderer, camera, canvas, 3.95, 8.05)) return;
    current.group.rotation.y = next.group.rotation.y = angle;
    renderer.render(scene, camera);
  };

  new ResizeObserver(render).observe(canvas);
  canvas.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "Home"].includes(event.key)) return;
    event.preventDefault();
    angle = event.key === "Home" ? 0.26 : angle + (event.key === "ArrowLeft" ? -0.24 : 0.24);
    render();
  });
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, angle };
  });
  canvas.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    angle = drag.angle + (event.clientX - drag.x) * 0.024;
    render();
  });
  canvas.addEventListener("lostpointercapture", () => { drag = null; });

  return {
    present(appearance) {
      if (next) next.group.visible = false;
      if (!variants.has(appearance)) {
        const variant = makeFigure(protagonistId, 1, appearance);
        variant.group.position.x = 2.08;
        scene.add(variant.group);
        variants.set(appearance, variant);
      }
      next = variants.get(appearance);
      next.group.visible = true;
      angle = 0.26;
      render();
    },
    clear() {
      if (next) next.group.visible = false;
      next = null;
    }
  };
}
