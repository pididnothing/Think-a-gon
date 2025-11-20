import React from 'react'

function Sphere({ args = [0.1, 32, 32], color = "yellow" }) {
    return (
        <mesh>
            <sphereGeometry args={args} />
            <meshStandardMaterial color={color} />
        </mesh>
    )
}

export default Sphere