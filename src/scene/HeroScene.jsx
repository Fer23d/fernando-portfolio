import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HeroScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0.1, 9.2);

    const ambient = new THREE.HemisphereLight(0xcbd7ff, 0x05070d, 1.25);
    const key = new THREE.DirectionalLight(0xf1f3ff, 1.85);
    key.position.set(-3.4, 3.2, 5.2);
    const fill = new THREE.PointLight(0x6d7fa4, 0.45, 15);
    fill.position.set(3, -2, 3);
    scene.add(ambient, key, fill);

    const saturn = new THREE.Group();
    saturn.position.set(1.18, -0.05, 0);
    saturn.rotation.set(-0.16, 0, -0.08);
    scene.add(saturn);

    const planetGeometry = new THREE.SphereGeometry(1.42, 96, 64);
    const planetMaterial = new THREE.MeshStandardMaterial({
      color: 0xb7ad9d,
      roughness: 0.82,
      metalness: 0.02,
      emissive: 0x151820,
      emissiveIntensity: 0.08
    });
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);
    saturn.add(planet);

    const bandMaterial = new THREE.MeshBasicMaterial({
      color: 0xd6d0c4,
      transparent: true,
      opacity: 0.055,
      depthWrite: false
    });
    const bands = [];
    for (let i = 0; i < 7; i += 1) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(1.425 + i * 0.006, 0.0025, 6, 128), bandMaterial.clone());
      band.scale.y = 0.075;
      band.rotation.x = Math.PI / 2;
      band.position.y = -0.42 + i * 0.14;
      band.material.opacity = 0.035 + i * 0.006;
      planet.add(band);
      bands.push(band);
    }

    const ringMaterials = [
      new THREE.MeshBasicMaterial({ color: 0xd8d3c8, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
      new THREE.MeshBasicMaterial({ color: 0x8d99ad, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }),
      new THREE.MeshBasicMaterial({ color: 0xf3eee5, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    ];
    const rings = [
      new THREE.Mesh(new THREE.RingGeometry(1.88, 2.58, 192), ringMaterials[0]),
      new THREE.Mesh(new THREE.RingGeometry(2.72, 3.22, 192), ringMaterials[1]),
      new THREE.Mesh(new THREE.RingGeometry(3.34, 3.5, 192), ringMaterials[2])
    ];
    rings.forEach((ring) => {
      ring.rotation.x = Math.PI / 2.72;
      ring.rotation.y = -0.07;
      saturn.add(ring);
    });

    const particleCount = window.innerWidth < 760 ? 140 : 230;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = -Math.random() * 7;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xdce6ff,
        size: 0.009,
        transparent: true,
        opacity: 0.26,
        depthWrite: false
      })
    );
    scene.add(particles);

    const pointer = new THREE.Vector2(0, 0);
    const target = new THREE.Vector2(0, 0);
    const onPointerMove = (event) => {
      const rect = mount.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = -(((event.clientY - rect.top) / rect.height - 0.5) * 2);
    };
    mount.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const width = Math.max(mount.clientWidth, 1);
      const height = Math.max(mount.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(mount);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      pointer.lerp(target, 0.035);

      const speed = prefersReducedMotion ? 0.015 : 0.052;
      saturn.rotation.y = elapsed * speed + pointer.x * 0.035;
      saturn.rotation.x = -0.16 + pointer.y * 0.026 + Math.sin(elapsed * 0.22) * 0.012;
      planet.rotation.y = elapsed * speed * 1.6;
      particles.rotation.y = elapsed * 0.006;

      camera.position.x = pointer.x * 0.11;
      camera.position.y = 0.1 + pointer.y * 0.075;
      camera.lookAt(0.55, 0, 0);

      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      mount.removeEventListener('pointermove', onPointerMove);
      planetGeometry.dispose();
      planetMaterial.dispose();
      bands.forEach((band) => {
        band.geometry.dispose();
        band.material.dispose();
      });
      rings.forEach((ring) => {
        ring.geometry.dispose();
        ring.material.dispose();
      });
      particleGeometry.dispose();
      particles.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="hero-canvas" ref={mountRef} aria-label="Cena interativa sutil com planeta Saturno" />;
}
