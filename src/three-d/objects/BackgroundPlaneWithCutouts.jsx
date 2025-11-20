import React, { useMemo } from 'react';
import { Shape, ShapeGeometry, BufferGeometry, Vector3 } from 'three';
import * as THREE from 'three';

function BackgroundPlaneWithCutouts({ children, padding = 5, depth = 0.1, connections = [] }) {
    const nodePositions = useMemo(() => {
        const positions = [];
        React.Children.forEach(children, (child) => {
            if (child?.props?.position) {
                const pos = child.props.position;
                const args = child.props.children?.props?.args || [2, 1];
                const radius = args[0]; // icosahedron radius
                const nodeId = child.props.nodeId || child.key; // Get node nodeId/key
                positions.push({ nodeId, x: pos[0], y: pos[1], radius });
            }
        });
        return positions;
    }, [children]);

    const geometry = useMemo(() => {
        if (nodePositions.length === 0) return null;

        // Calculate bounds
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        nodePositions.forEach(({ x, y, radius }) => {
            minX = Math.min(minX, x - radius);
            maxX = Math.max(maxX, x + radius);
            minY = Math.min(minY, y - radius);
            maxY = Math.max(maxY, y + radius);
        });

        // Expand by padding
        const width = (maxX - minX) + padding * 2;
        const height = (maxY - minY) + padding * 2;
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        // Create outer rectangle shape
        const shape = new Shape();
        shape.moveTo(-width / 2, -height / 2);
        shape.lineTo(width / 2, -height / 2);
        shape.lineTo(width / 2, height / 2);
        shape.lineTo(-width / 2, height / 2);
        shape.lineTo(-width / 2, -height / 2);

        // Create circular holes for each node
        nodePositions.forEach(({ x, y, radius }) => {
            const hole = new THREE.Path();
            const holeRadius = radius + 0.3; // slightly larger than node
            const relativeX = x - centerX;
            const relativeY = y - centerY;

            // Create circle for hole with more segments for smoother curves
            hole.absarc(relativeX, relativeY, holeRadius, 0, Math.PI * 2, false);
            shape.holes.push(hole);
        });

        // Use ShapeGeometry instead of ExtrudeGeometry for a flat plane
        const geom = new ShapeGeometry(shape, 64); // 64 segments for smooth curves
        geom.translate(centerX, centerY, 0);

        return geom;
    }, [nodePositions, padding, depth]);

    const lineGeometries = useMemo(() => {
        if (connections.length === 0 || nodePositions.length === 0) return [];

        const lines = [];
        connections.forEach(([fromId, toId]) => {
            const fromNode = nodePositions.find(n => n.nodeId === fromId);
            const toNode = nodePositions.find(n => n.nodeId === toId);

            if (fromNode && toNode) {
                const points = [
                    new Vector3(fromNode.x, fromNode.y, 0.01),
                    new Vector3(toNode.x, toNode.y, 0.01)
                ];
                const lineGeometry = new BufferGeometry().setFromPoints(points);
                lines.push(lineGeometry);
            }
        });

        return lines;
    }, [nodePositions, connections]);

    if (!geometry) return <>{children}</>;

    return (
        <group>
            <mesh geometry={geometry} receiveShadow>
                <meshStandardMaterial
                    color="white"
                    side={2}
                />
            </mesh>
            {lineGeometries.map((lineGeom, index) => (
                <line key={index} geometry={lineGeom}>
                    <lineBasicMaterial color="black" linewidth={4} />
                </line>
            ))}
            {children}
        </group>
    );
}

export default BackgroundPlaneWithCutouts;
