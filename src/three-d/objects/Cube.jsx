
const Cube = ({ position = [0, 0, 0], size = [1, 1, 1], color = "orange", text = "hi" }) => {
    return (
        <mesh position={position}>
            <boxGeometry args={size} />
            <meshStandardMaterial color={color} />
        </mesh>
    );
};

export default Cube;
