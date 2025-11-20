import React from 'react';
import { A11y } from "@react-three/a11y";
import Node from "./Node";
import BackgroundPlaneWithCutouts from "./BackgroundPlaneWithCutouts";

function GraphAssembler({ nodesData = [], padding = 5 }) {
    // Extract edges from nodes data
    const connections = nodesData.flatMap(node =>
        (node.edges || []).map(targetId => [node.id, targetId])
    );

    return (
        <BackgroundPlaneWithCutouts
            padding={padding}
            connections={connections}
        >
            {nodesData.map((nodeData) => (
                <A11y
                    key={nodeData.id}
                    role="button"
                    tabIndex={0}
                    description={nodeData.title || "Node"}
                    focusCall={() => { }}
                    position={nodeData.position}
                    nodeId={nodeData.id}
                >
                    <Node
                        args={nodeData.args || [2, 1]}
                        nearColor={nodeData.color || "red"}
                        title={nodeData.title || "Hi"}
                        text={nodeData.text || ""}
                    />
                </A11y>
            ))}
        </BackgroundPlaneWithCutouts>
    );
}

export default GraphAssembler;