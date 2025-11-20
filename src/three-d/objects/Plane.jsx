import React from 'react'

function Plane({ args = [10, 10, 2, 2], color = 'lightblue', ...props }) {
    return (
        <mesh {...props}>
            <planeGeometry args={args} />
            <meshPhongMaterial color={color} />
        </mesh>
    )
}

export default Plane