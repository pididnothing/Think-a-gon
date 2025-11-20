import React from 'react'

function CenterPiece() {
    return (
        <group position={[0, 0, 0]} rotation={[1 * Math.PI / 4, 0, 0]}>
            <Aniobj
                mesh={<Flower color={"#ff0033"} />}
                animation="z-spin"
                amplitude={0.3}
                position={[0, 0, 0]}
                speed={0.3}
                rotation={[3 * Math.PI / 4, 0, 0]}
            />
            <Aniobj
                mesh={<Sphere color={"#fbff00"} args={[0.1, 7, 5]} />}
                animation="z-spin"
                position={[0, 0.2, 0.19]}
                rotation={[3 * Math.PI / 4, 0, 0]}
                speed={0.3}
            />
            <Aniobj
                mesh={<Torus nearColor={"#00ffea"} args={[1.3, 0.1, 10, 20]} />}
                animation="multi-spin"
                position={[0, 0, 0]}
                rotation={[3 * Math.PI / 4, 0, 0]}
                speed={0.3}
            />
            <Aniobj
                mesh={<Torus nearColor={"#00b144"} args={[2.3, 0.1, 10, 20]} />}
                animation="multi-spin"
                position={[0, 0, 0]}
                rotation={[3 * Math.PI / 4, 0, 0]}
                speed={-0.3}
            />
        </group>
    )
}

export default CenterPiece