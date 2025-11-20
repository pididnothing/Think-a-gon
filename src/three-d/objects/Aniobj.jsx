import React from 'react'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

/**
 * Aniobj
 * - Wraps any mesh element or component in a `group` and applies simple animations.
 * - Props:
 *   - `mesh`: a React element (e.g. `<Cube />` or `<Plane />`) OR a component (e.g. `Cube`) - if a component is provided, pass props via `meshProps`.
 *   - `meshProps`: props forwarded to the mesh component when `mesh` is a component type.
 *   - `animation`: 'spin' | 'bob' | 'spin-bob' (default 'spin-bob')
 *   - `speed`: animation speed multiplier
 *   - `amplitude`: bob amplitude for vertical motion
 *   - `position`: initial group position
 */
const Aniobj = ({ mesh, meshProps = {}, children, animation = 'spin-bob', speed = 1, amplitude = 0.5, position = [0, 0, 0], ...props }) => {
    const group = useRef()

    useFrame((state, delta) => {
        if (!group.current) return
        const t = state.clock.elapsedTime * speed
        if (animation === 'spin') {
            group.current.rotation.y += 0.02 * speed
        } else if (animation === 'bob') {
            group.current.position.y = position[1] + Math.sin(t) * amplitude
        } else if (animation === 'spin-bob') {
            group.current.rotation.y += 0.02 * speed
            group.current.position.y = position[1] + Math.sin(t) * amplitude
        } else if (animation === 'multi-spin') {
            group.current.rotation.x += 0.013 * speed
            group.current.rotation.y += 0.023 * speed
        } else if (animation === 'z-spin') {
            group.current.rotation.z += 0.02 * speed
        } else if (animation === 'none') {

        }
    })

    let content = null
    if (children) {
        content = children
    } else if (React.isValidElement(mesh)) {
        content = mesh
    } else if (typeof mesh === 'function') {
        const MeshComp = mesh
        content = <MeshComp {...meshProps} />
    } else {
        return null
    }

    return (
        <group ref={group} position={position} {...props}>
            {content}
        </group>
    )
}

export default Aniobj