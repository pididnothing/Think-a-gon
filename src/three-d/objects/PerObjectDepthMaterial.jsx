// PerObjectDepthMaterial.jsx
import React, { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

export function PerObjectDepthMaterial({
    meshRef,         // required: React ref to the mesh this material will be applied to
    power = 5.0,
    bias = 0.0,
    padding = 0.0,   // expand bbox a bit if desired
    updateEachFrame = true, // set false for static meshes
    nearColor = "#ffffff", // color at nearest depth (minZ)
    farColor = "#000000",  // color at farthest depth (maxZ)
    ...props
}) {
    const material = useMemo(() => {
        const nearCol = new THREE.Color(nearColor);
        const farCol = new THREE.Color(farColor);
        return new THREE.ShaderMaterial({
            uniforms: {
                uMin: { value: 0.0 },
                uMax: { value: 1.0 },
                uPow: { value: power },
                uBias: { value: bias },
                uNearColor: { value: nearCol },
                uFarColor: { value: farCol },
            },
            vertexShader: /* glsl */ `
        varying float vViewZ;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewZ = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
            fragmentShader: /* glsl */ `
        precision highp float;
        varying float vViewZ;
        uniform float uMin;
        uniform float uMax;
        uniform float uPow;
        uniform float uBias;
                uniform vec3 uNearColor;
                uniform vec3 uFarColor;

        void main() {
          // normalize to 0..1 within object range
          float d = clamp((vViewZ - uMin) / max(0.00001, (uMax - uMin)), 0.0, 1.0);
          d = clamp(pow(d + uBias, uPow), 0.0, 1.0);
                    vec3 col = mix(uNearColor, uFarColor, d);
                    gl_FragColor = vec4(col, 1.0);
        }
      `,
            depthTest: true,
            depthWrite: true,
        });
    }, [power, bias, nearColor, farColor]);

    // temp objects to avoid allocations each frame
    const tmpVec = useMemo(() => new THREE.Vector3(), []);
    const tmpBox = useMemo(() => new THREE.Box3(), []);
    const corners = useMemo(() => {
        // array of 8 Vector3s for bbox corners
        const arr = [];
        for (let x = -1; x <= 1; x += 2) {
            for (let y = -1; y <= 1; y += 2) {
                for (let z = -1; z <= 1; z += 2) {
                    arr.push(new THREE.Vector3(x, y, z));
                }
            }
        }
        return arr;
    }, []);

    const { camera } = useThree();

    // ensure geometry bounding box exists
    useLayoutEffect(() => {
        const mesh = meshRef?.current;
        if (!mesh) {
            return;
        }
        // if mesh has geometry, ensure bbox exists
        const geom = mesh.geometry;
        if (geom) {
            if (!geom.boundingBox) geom.computeBoundingBox();
            tmpBox.copy(geom.boundingBox);
            // optionally expand bbox by padding
            if (padding !== 0) tmpBox.expandByScalar(padding);
        }
    }, [meshRef, padding]);

    // main update loop: compute view-space min/max Z from bbox corners
    useFrame(() => {
        if (!meshRef || !meshRef.current) return;
        if (!updateEachFrame && !material.uniforms.uMin.value && !material.uniforms.uMax.value) {
            // if not updating each frame and not initialized, we'll still compute once below
        }

        const mesh = meshRef.current;
        const geom = mesh.geometry;
        if (!geom) return;

        // ensure bounding box exists
        if (!geom.boundingBox) geom.computeBoundingBox();
        tmpBox.copy(geom.boundingBox);
        if (padding !== 0) tmpBox.expandByScalar(padding);

        // build corner local-space positions from bbox min/max
        const min = tmpBox.min;
        const max = tmpBox.max;

        // store min/max view-space z
        let minZ = Number.POSITIVE_INFINITY;
        let maxZ = Number.NEGATIVE_INFINITY;

        // iterate eight corners
        for (let i = 0; i < corners.length; i++) {
            const c = corners[i];
            // set to one of the bbox corners
            c.set(
                i & 1 ? max.x : min.x,
                i & 2 ? max.y : min.y,
                i & 4 ? max.z : min.z
            );
            // local->world
            mesh.localToWorld(c);
            // world->view (camera space): apply camera.matrixWorldInverse
            c.applyMatrix4(camera.matrixWorldInverse);
            const viewZ = -c.z; // positive forward depth
            if (viewZ < minZ) minZ = viewZ;
            if (viewZ > maxZ) maxZ = viewZ;
        }

        // guard against degenerate range
        if (!isFinite(minZ) || !isFinite(maxZ)) {
            return;
        }
        if (Math.abs(maxZ - minZ) < 1e-5) {
            // small range: expand slightly
            const pad = Math.max(0.001, Math.abs(minZ) * 0.001 + 0.01);
            minZ -= pad;
            maxZ += pad;
        }

        // set uniforms
        material.uniforms.uMin.value = minZ;
        material.uniforms.uMax.value = maxZ;
        // update pow/bias uniforms if changed externally
        material.uniforms.uPow.value = power;
        material.uniforms.uBias.value = bias;
        // ensure color uniforms reflect latest props without recreating material mid-frame
        if (material.uniforms.uNearColor.value instanceof THREE.Color) {
            material.uniforms.uNearColor.value.set(nearColor);
        }
        if (material.uniforms.uFarColor.value instanceof THREE.Color) {
            material.uniforms.uFarColor.value.set(farColor);
        }
    });

    // return primitive that will attach to parent's material when used inside <mesh> children
    return <primitive object={material} attach="material" {...props} />;
}
