import React from 'react'
import { Edges } from '@react-three/drei'
import { PerObjectDepthMaterial } from './PerObjectDepthMaterial'

function Torus({ color = "#ff6347", args = [1, 0.4, 10, 9], nearColor = "red", farColor = "black" }) {
    const meshRef = React.useRef();
    return (
        <mesh ref={meshRef}>
            <Edges color="white" threshold={1} />
            <torusGeometry args={args} />
            <meshStandardMaterial color={color} />
            <PerObjectDepthMaterial meshRef={meshRef} power={1.1} padding={0.05} nearColor={nearColor} farColor={farColor} />
        </mesh>
    )
}

export default Torus