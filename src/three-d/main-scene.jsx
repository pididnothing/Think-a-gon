import { useLoader, Canvas } from "@react-three/fiber";
import { useState } from "react";
import Cube from "./objects/Cube";
import Plane from "./objects/Plane";
import Sphere from "./objects/Sphere";
import Flower from "./objects/Flower";
import Torus from "./objects/Torus";
import Node from "./objects/Node";
import InputBar from "./objects/InputBar";
import Aniobj from "./objects/Aniobj";
import GraphAssembler from "./objects/GraphAssembler";
import { OrbitControls, Text, Billboard } from "@react-three/drei";
import { AmbientLight, SpotLight, MOUSE, TOUCH, TextureLoader } from "three";
import { A11yAnnouncer, A11y } from "@react-three/a11y";

const MainScene = () => {

    const placeholder = `[
        {
            id: "node1",
            position: [-3, 0, 0],
            title: "First Node",
            text: "Description",
            color: "red",
            args: [2, 1],
            edges: ["node2"]
        },...]`;

    const [nodesData, setNodesData] = useState([
        {
            id: "nod1",
            position: [-3, 0, 0],
            title: "First Node",
            text: "This is the description for the first node",
            color: "red",
            edges: ["nod2"]
        },
        {
            id: "nod2",
            position: [3, 0, 0],
            title: "Second Node",
            text: "This is the second node",
            color: "red",
            edges: []
        }
    ]);

    const handleSubmit = (text) => {
        try {
            // Parse the JSON input
            const parsedData = JSON.parse(text);

            // Validate it's an array
            if (Array.isArray(parsedData)) {
                setNodesData(parsedData);
            } else {
                console.error("Input must be an array of nodes");
                alert("Input must be an array of nodes");
            }
        } catch (error) {
            console.error("Invalid JSON:", error);
            alert("Invalid JSON format. Please enter valid JSON.");
        }
    };

    return (
        <div style={{ width: "100%", height: "100vh", overflow: "hidden", cursor: "default" }}>
            <Canvas shadows eventPrefix="client" style={{ width: "100%", height: "100%" }} camera={{ rotation: [0, 0, 0], position: [0, 2.65, 76], near: 0.1, far: 100 }}>

                {/* Invisible overlay to reset cursor */}
                <mesh
                    position={[0, 0, -10]}
                    onPointerOver={(e) => {
                        e.stopPropagation();
                        document.body.style.cursor = 'default';
                    }}
                    onPointerOut={(e) => {
                        e.stopPropagation();
                        document.body.style.cursor = 'default';
                    }}
                >
                    <planeGeometry args={[100, 100]} />
                    <meshBasicMaterial transparent opacity={0} />
                </mesh>

                <InputBar
                    placeholder={placeholder}
                    onSubmit={handleSubmit}
                />

                <group position={[0, 0, 0]}>
                    <GraphAssembler nodesData={nodesData} padding={5} />
                </group>

                <color attach="background" args={["#15141f"]} />
                <ambientLight intensity={0.5} color="white" />
                <directionalLight
                    castShadow
                    position={[1, 1, 5]}
                    intensity={5}
                />


                <OrbitControls
                    makeDefault                // sets this as the default camera control
                    enableDamping              // smooth inertial motion
                    dampingFactor={0.12}
                    enablePan={true}
                    enableZoom={true}
                    enableRotate={true}
                    rotateSpeed={1.0}
                    zoomSpeed={1.2}
                    panSpeed={0.8}

                    // map mouse buttons (use THREE.MOUSE constants)
                    mouseButtons={{
                        LEFT: MOUSE.ROTATE,   // left = rotate/orbit
                        MIDDLE: MOUSE.DOLLY,  // middle wheel = zoom
                        RIGHT: MOUSE.PAN      // right = pan
                    }}

                    // map touch gestures (use THREE.TOUCH constants)
                    touches={{
                        ONE: TOUCH.ROTATE,    // one-finger touch = rotate
                        TWO: TOUCH.DOLLY_PAN  // two-finger = zoom + pan
                    }}

                    minPolarAngle={0}            // limit vertical rotation (radians)
                    maxPolarAngle={Math.PI}      // full 0..PI allowed
                    minDistance={0.5}            // zoom limits
                    maxDistance={80}
                    onChange={(e) => { /* optional: run when camera changes */ }}
                />
            </Canvas>
            <A11yAnnouncer />

        </div>
    );
};

export default MainScene;