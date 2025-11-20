import { Text, Billboard, Text3D, Edges, Html, Float } from "@react-three/drei";
import { PerObjectDepthMaterial } from "./PerObjectDepthMaterial";
import { useRef } from "react";
import React from "react";
import { useA11y } from "@react-three/a11y";
import Aniobj from "./Aniobj";


function Node({ args = [2, 1], color = 'orange', nearColor = "red", farColor = "black", position = [0, 0, 0], title = "Hi", text = "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Porro explicabo a adipisci voluptatem necessitatibus sit fuga quae. Sequi fugiat aliquid mollitia. Dolorem quam impedit asperiores quas cum. Repellendus, minima quos.", textColor = "white", fontUrl = "Inter_Bold.json" }) {
    const textRef = useRef();
    const a11y = useA11y();
    const text2DRef = useRef();
    const [planeSize, setPlaneSize] = React.useState([text.length * 0.35, 0.6]);

    React.useLayoutEffect(() => {
        const mesh = text2DRef.current;
        if (mesh && mesh.geometry) {
            mesh.geometry.computeBoundingBox();
            const bb = mesh.geometry.boundingBox;
            const width = bb.max.x - bb.min.x;
            const height = bb.max.y - bb.min.y;
            const padding = 0.2; // adjust padding around text
            setPlaneSize([width + padding, height + padding]);
        }
    }, [text, fontUrl, args]);

    return (
        <group>

            <Aniobj
                mesh={
                    <group position={position}>
                        <mesh receiveShadow castShadow>
                            <icosahedronGeometry args={args} />
                            <meshToonMaterial color={a11y.focus ? "#0004ff" : nearColor} />
                            <Edges color="black" threshold={1} />
                        </mesh>
                        <Billboard follow={true}>
                            <group
                                position={[0.2, 0, args[0] + 0.05]}>
                                <Text3D
                                    castShadow
                                    curveSegments={32}
                                    bevelEnabled
                                    letterSpacing={-0.06}
                                    size={0.5}
                                    font={fontUrl}
                                    ref={textRef}
                                    position={[-0.5, 0, 0]}
                                >
                                    {title}
                                    <PerObjectDepthMaterial meshRef={textRef} power={1.5} padding={0.05} nearColor={textColor} />
                                    <Edges color="black" threshold={5} />
                                </Text3D>
                                {/* <mesh visible={a11y.focus} castShadow position={[0, -0.5, 0]} renderOrder={-1}>
                                    <planeGeometry args={[planeSize[0], planeSize[1]]} />
                                    <meshStandardMaterial color="white" />
                                </mesh> */}
                            </group>
                        </Billboard>
                    </group>
                }
                animation="multi-spin"
                position={[0, 0, 0]}
                speed={a11y.hover ? 0.2 : 0.1}
            />
            <Text
                ref={text2DRef}
                color={"#000000"}
                fontSize={0.3}
                position={[0, -2 * args[0] - 0.1, 0.5]}
                maxWidth={args[0] * 2}
                anchorX="center"
                visible={a11y.focus}
                renderOrder={1}
                castShadow
            >
                {text}
            </Text>
        </group>

    )
}

export default Node