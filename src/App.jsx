import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import './App.css'
import MainScene from './three-d/main-scene'
import GraphDemo from './three-d/graph-demo'

const App = () => {
  const data = {
    nodes: [
      { id: "A", color: "#ff4d4d" },
      { id: "B", color: "#4dff88" },
      { id: "C", color: "#4db4ff" },
      { id: "D", color: "#ffd24d" }
    ],
    links: [
      { source: "A", target: "B" },
      { source: "A", target: "C" },
      { source: "B", target: "D" },
    ]
  };

  return (
    <>
      <MainScene />
      {/* <GraphDemo data={data} /> */}
    </>
  )
}

export default App
