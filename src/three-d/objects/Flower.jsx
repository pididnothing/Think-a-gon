import React from 'react'
import { Edges } from '@react-three/drei'
import { PerObjectDepthMaterial } from './PerObjectDepthMaterial'

function Flower({ args = [0.3, 0.2, 64, 8, 20, 1], nearColor = "red", farColor = "black" }) {
    const meshRef = React.useRef();
    return (
        <mesh ref={meshRef}>
            <torusKnotGeometry args={args} />
            <PerObjectDepthMaterial meshRef={meshRef} power={1.1} padding={0.05} nearColor={nearColor} farColor={farColor} />
            <Edges color="black" threshold={30} />
        </mesh>
    )
}

export default Flower