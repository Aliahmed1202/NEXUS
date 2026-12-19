import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface LayersState {
  sensors: boolean;
  incidents: boolean;
  teams: boolean;
  resources: boolean;
}

export function CityTwin3D({ layers }: { layers: LayersState }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 640;
    const height = 380;
    renderer.setSize(width, height);
    renderer.setClearColor(0x07111f);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(12, 11, 14);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0x22d3ee, 1.1);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(20, 20, 0x22d3ee, 0x22364b);
    scene.add(grid);

    // Procedural city buildings
    const buildingMat = new THREE.MeshStandardMaterial({ color: 0x13263a, roughness: 0.6 });
    const buildingCoords = [
      [-4, -4, 2.2], [-4, 3, 3.0], [3, -4, 2.6], [4, 4, 3.5],
      [-1.5, 1.5, 4.2], [2, -1, 1.8], [-6, 0, 2.1], [6, -2, 2.9],
    ];
    buildingCoords.forEach(([x, z, h]) => {
      const geo = new THREE.BoxGeometry(1.5, h, 1.5);
      const mesh = new THREE.Mesh(geo, buildingMat);
      mesh.position.set(x, h / 2, z);
      scene.add(mesh);
    });

    if (layers.sensors) {
      const sensorMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      [[-3, -2], [3, 2], [-5, 4], [5, -3]].forEach(([x, z]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), sensorMat);
        s.position.set(x, 0.4, z);
        scene.add(s);
      });
    }

    if (layers.incidents) {
      const incMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      [[-1.5, 1.5], [4, 4]].forEach(([x, z]) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.4, 16), incMat);
        cone.position.set(x, 4.8, z);
        scene.add(cone);
      });
    }

    if (layers.teams) {
      const teamMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
      [[0, -3], [-2, 3]].forEach(([x, z]) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.9), teamMat);
        box.position.set(x, 0.25, z);
        scene.add(box);
      });
    }

    if (layers.resources) {
      const resMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      [[6, 1], [-6, -3]].forEach(([x, z]) => {
        const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.4), resMat);
        hub.position.set(x, 0.6, z);
        scene.add(hub);
      });
    }

    let angle = 0;
    let dragging = false;
    let prevX = 0;
    let radius = 18;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      angle += (e.clientX - prevX) * 0.01;
      prevX = e.clientX;
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      radius = Math.min(28, Math.max(10, radius + e.deltaY * 0.01));
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!dragging) angle += 0.002;
      camera.position.x = Math.cos(angle) * radius;
      camera.position.z = Math.sin(angle) * radius;
      camera.lookAt(0, 1, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, [layers]);

  if (!webglSupported) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-nexus-border bg-nexus-bg p-6 text-center text-xs text-nexus-muted">
        WebGL is unavailable in this browser environment. Displaying 2D sector topology fallback below.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-nexus-border bg-nexus-bg">
      <div ref={containerRef} className="w-full cursor-grab active:cursor-grabbing" />
      <div className="border-t border-nexus-border bg-nexus-surface px-4 py-2 text-[11px] text-nexus-muted">
        3D Digital Twin (Three.js) — Drag to orbit • Scroll to zoom • Cyan: Sensors • Red: Incidents • Blue: Teams • Green: Resources
      </div>
    </div>
  );
}
