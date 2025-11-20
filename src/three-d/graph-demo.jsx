// Graph.jsx
import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
// optional: force layout
import { forceSimulation, forceManyBody, forceLink, forceCenter, forceX, forceY } from "d3-force-3d";

//
// Data shape expected:
// nodes: [{ id: 'a', x?: number, y?: number, z?: number, size?: number, color?: '#f00' }, ...]
// links: [{ source: 'a', target: 'b', width?: 0.02, color?: '#000' }, ...]
//

function GraphMesh({ nodes, links, nodeSize = 0.08, onNodeClick }) {
    const instRef = useRef();
    const lineRef = useRef();
    const [hoverId, setHoverId] = useState(null);

    // Keep a map id -> index
    const idToIndex = useMemo(() => {
        const map = new Map();
        nodes.forEach((n, i) => map.set(n.id, i));
        return map;
    }, [nodes]);

    // Positions array (shared tracked positions)
    const positions = useMemo(() => {
        // create Float32Array Nx3
        const arr = new Float32Array(nodes.length * 3);
        nodes.forEach((n, i) => {
            const x = n.x ?? (Math.random() - 0.5) * 2;
            const y = n.y ?? (Math.random() - 0.5) * 2;
            const z = n.z ?? (Math.random() - 0.5) * 2;
            arr[i * 3 + 0] = x;
            arr[i * 3 + 1] = y;
            arr[i * 3 + 2] = z;
        });
        return arr;
    }, [nodes]);

    // Build lines geometry from links
    const linesGeo = useMemo(() => {
        const pairs = [];
        links.forEach((l) => {
            const si = idToIndex.get(l.source);
            const ti = idToIndex.get(l.target);
            if (si == null || ti == null) return;
            const sx = positions[si * 3 + 0];
            const sy = positions[si * 3 + 1];
            const sz = positions[si * 3 + 2];
            const tx = positions[ti * 3 + 0];
            const ty = positions[ti * 3 + 1];
            const tz = positions[ti * 3 + 2];
            pairs.push(sx, sy, sz, tx, ty, tz);
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pairs, 3));
        return geo;
    }, [links, idToIndex, positions]);

    // initialize instanced meshes
    useEffect(() => {
        if (!instRef.current) return;
        const mesh = instRef.current;
        const dummy = new THREE.Object3D();
        for (let i = 0; i < nodes.length; i++) {
            const x = positions[i * 3 + 0];
            const y = positions[i * 3 + 1];
            const z = positions[i * 3 + 2];
            dummy.position.set(x, y, z);
            const s = nodes[i].size ?? nodeSize;
            dummy.scale.setScalar(s);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
            mesh.setColorAt?.(i, new THREE.Color(nodes[i].color ?? "#ffffff"));
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }, [nodes, positions, nodeSize]);

    // update lines on each frame (if positions change)
    useFrame(() => {
        if (!lineRef.current) return;
        const posAttr = lineRef.current.geometry.attributes.position;
        let changed = false;
        // links may have moved via positions array; update buffer
        let idx = 0;
        for (let li = 0; li < links.length; li++) {
            const l = links[li];
            const si = idToIndex.get(l.source);
            const ti = idToIndex.get(l.target);
            if (si == null || ti == null) continue;
            posAttr.array[idx++] = positions[si * 3 + 0];
            posAttr.array[idx++] = positions[si * 3 + 1];
            posAttr.array[idx++] = positions[si * 3 + 2];
            posAttr.array[idx++] = positions[ti * 3 + 0];
            posAttr.array[idx++] = positions[ti * 3 + 1];
            posAttr.array[idx++] = positions[ti * 3 + 2];
            changed = true;
        }
        if (changed) posAttr.needsUpdate = true;
    });

    // pointer handlers for instancedMesh — get instanceId from event
    function handlePointerMove(e) {
        e.stopPropagation();
        const id = e.instanceId;
        setHoverId(id);
    }
    function handlePointerOut(e) {
        e.stopPropagation();
        setHoverId(null);
    }
    function handlePointerDown(e) {
        e.stopPropagation();
        const id = e.instanceId;
        const node = nodes[id];
        if (onNodeClick) onNodeClick(node);
    }

    return (
        <group>
            <instancedMesh
                ref={instRef}
                args={[null, null, nodes.length]}
                onPointerMove={handlePointerMove}
                onPointerOut={handlePointerOut}
                onPointerDown={handlePointerDown}
                castShadow
            >
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial vertexColors={!!nodes.find((n) => n.color)} />
            </instancedMesh>

            <lineSegments ref={lineRef} geometry={linesGeo}>
                <lineBasicMaterial vertexColors={false} linewidth={1} />
            </lineSegments>

            {/* simple labels for hovered node */}
            {hoverId != null && (
                <Html>
                    <div style={{ padding: 6, background: "rgba(0,0,0,0.7)", color: "white", borderRadius: 4 }}>
                        {nodes[hoverId].id}
                    </div>
                </Html>
            )}
        </group>
    );
}

// OPTIONAL: Hook that runs a force-directed layout and writes back into the positions array
function useForceLayout(nodes, links, positions, opts = {}) {
    const { width = 2, height = 2, depth = 2, alpha = 0.1 } = opts;
    useEffect(() => {
        if (!nodes.length) return;
        // create simulation nodes for d3
        const simNodes = nodes.map((n, i) => ({ ...n, index: i }));
        const simLinks = links.map((l) => ({ source: idFrom(l.source, nodes), target: idFrom(l.target, nodes) }));

        function idFrom(key, arr) {
            const i = arr.findIndex((x) => x.id === key);
            return i === -1 ? key : i;
        }

        const sim = forceSimulation(simNodes)
            .force("charge", forceManyBody().strength(-30))
            .force("link", forceLink(simLinks).distance(0.5).strength(1))
            .force("center", forceCenter(0, 0, 0))
            .force("x", forceX().strength(0.05))
            .force("y", forceY().strength(0.05))
            .stop();

        // tick manually a few times (or use sim.on('tick') for continuous)
        for (let i = 0; i < 300; i++) sim.tick();

        // write back into positions array
        simNodes.forEach((n, i) => {
            positions[i * 3 + 0] = n.x ?? 0;
            positions[i * 3 + 1] = n.y ?? 0;
            positions[i * 3 + 2] = n.z ?? 0;
        });

        // cleanup
        return () => sim.stop();
    }, [nodes, links, positions]);
}


// ---------- Demo usage ----------
export default function GraphDemo({ data }) {
    // data = { nodes: [...], links: [...] }
    const handleClick = (node) => {
        console.log("node clicked", node);
    };

    // positions buffer will be mutated by force layout and used by GraphMesh
    const positions = useMemo(() => new Float32Array((data.nodes || []).length * 3), [data.nodes]);

    // run a layout once (optional)
    useForceLayout(data.nodes, data.links, positions);

    return (
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
            <ambientLight intensity={0.6} />
            <pointLight position={[10, 10, 10]} />
            <GraphMesh nodes={data.nodes} links={data.links} onNodeClick={handleClick} />
        </Canvas>
    );
}
