"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useShop } from "./ShopProvider";

export default function Koala() {
  const hostRef = useRef<HTMLDivElement>(null);
  const { happyEvent } = useShop();
  const [hearts, setHearts] = useState(false);
  const [supportsWebGL, setSupportsWebGL] = useState(false);

  useEffect(() => {
    if (!happyEvent) return;
    setHearts(true);
    const timeout = setTimeout(() => setHearts(false), 2200);
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      [0, 0.08, 0.16].forEach((delay, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = [540, 660, 780][index];
        osc.type = "sine";
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.15);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.16);
      });
    }
    return () => clearTimeout(timeout);
  }, [happyEvent]);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setSupportsWebGL(Boolean(context));
    } catch {
      setSupportsWebGL(false);
    }
  }, []);

  useEffect(() => {
    if (!supportsWebGL || !hostRef.current) return;
    const host = hostRef.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setSupportsWebGL(false);
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.z = 6;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(150, 150);
    host.appendChild(renderer.domElement);

    const head = new THREE.Group();
    const grey = new THREE.MeshStandardMaterial({ color: 0x7f8178, roughness: 0.72 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x292e27, roughness: 0.8 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xe4dfd1, roughness: 0.75 });
    const face = new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 24), grey);
    face.scale.set(1, 0.94, 0.68);
    head.add(face);
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 16), grey);
      ear.position.set(side * 0.92, 0.68, -0.02);
      ear.scale.set(1, 1, 0.45);
      head.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12), cream);
      inner.position.set(side * 0.92, 0.68, 0.18);
      inner.scale.set(1, 1, 0.18);
      head.add(inner);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), dark);
    nose.position.set(0, -0.12, 0.72);
    nose.scale.set(0.75, 1, 0.55);
    head.add(nose);
    [-0.34, 0.34].forEach((x) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 10), dark);
      eye.position.set(x, 0.22, 0.72);
      head.add(eye);
    });
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 24, Math.PI), dark);
    mouth.position.set(0, -0.44, 0.67);
    mouth.rotation.z = Math.PI;
    head.add(mouth);
    scene.add(head);
    scene.add(new THREE.HemisphereLight(0xfff7dc, 0x5a614f, 2.5));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(3, 4, 5);
    scene.add(light);

    let pointerX = 0;
    let pointerY = 0;
    const onMove = (event: MouseEvent) => {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 0.75;
      pointerY = (event.clientY / window.innerHeight - 0.5) * -0.5;
    };
    window.addEventListener("mousemove", onMove);
    let frame = 0;
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate);
      const t = time * 0.001;
      head.rotation.y += (pointerX + Math.sin(t * 0.7) * 0.09 - head.rotation.y) * 0.035;
      head.rotation.x += (pointerY + Math.sin(t * 0.5) * 0.025 - head.rotation.x) * 0.035;
      head.position.y = Math.sin(t * 1.25) * 0.06;
      head.position.x = Math.sin(t * 0.55) * 0.035;
      renderer.render(scene, camera);
    };
    animate(0);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      renderer.dispose();
      host.removeChild(renderer.domElement);
    };
  }, [supportsWebGL]);

  return (
    <div className="koala-wrap" aria-label="Animated koala mascot">
      {hearts && <div className="hearts"><i>♥</i><i>♥</i><i>♥</i><i>♥</i></div>}
      {!supportsWebGL ? (
        <div className="koala-fallback" aria-hidden="true">
          <span className="koala-ear left" />
          <span className="koala-ear right" />
          <span className="koala-eye left" />
          <span className="koala-eye right" />
          <span className="koala-nose" />
        </div>
      ) : (
        <div ref={hostRef} className="koala-canvas" />
      )}
    </div>
  );
}
