// HighContrastDepthMaterial.jsx
import * as THREE from "three"

export function HighContrastDepthMaterial({
    minDepth = 0.0,
    maxDepth = 5.0,
    power = 2.0,
    bias = 0.0,
    ...props
}) {
    const material = new THREE.ShaderMaterial({
        uniforms: {
            uMin: { value: minDepth },
            uMax: { value: maxDepth },
            uPow: { value: power },
            uBias: { value: bias }
        },
        vertexShader: /* glsl */ `
      varying float vDepth;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepth = -mv.z;          // linear view-space depth
        gl_Position = projectionMatrix * mv;
      }
    `,
        fragmentShader: /* glsl */ `
      precision highp float;
      varying float vDepth;
      uniform float uMin;
      uniform float uMax;
      uniform float uPow;
      uniform float uBias;

      void main() {
        float d = clamp((vDepth - uMin) / (uMax - uMin), 0.0, 1.0);
        d = pow(d + uBias, uPow);
        d = clamp(d, 0.0, 1.0);

        gl_FragColor = vec4(vec3(d), 1.0);
      }
    `
    })

    return <primitive object={material} attach="material" {...props} />
}
