import React, { useState, useRef } from 'react';
import { Html } from '@react-three/drei';

function InputBar({
    placeholder = "Type here...",
    onSubmit = () => { }
}) {
    const [inputText, setInputText] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const textareaRef = useRef(null);
    const containerRef = useRef(null);

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handleSubmit();
            e.preventDefault();
        }
    };

    const handleSubmit = () => {
        if (inputText.trim()) {
            onSubmit(inputText);
            setInputText("");
        }
    };

    const handleFocus = () => {
        setIsFocused(true);
    };

    const handleBlur = () => {
        setIsFocused(false);
    };

    return (
        <Html
            position={[0, 0, 70]}
            center
            distanceFactor={10}
            transform={false}
            style={{
                width: '400px',
                pointerEvents: 'auto',
                height: 'auto'
            }}
            // Stop propagation to prevent canvas interactions when focused
            onPointerDown={(e) => isFocused && e.stopPropagation()}
            onPointerMove={(e) => isFocused && e.stopPropagation()}
            onWheel={(e) => isFocused && e.stopPropagation()}
        >
            <div
                ref={containerRef}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    backgroundColor: '#000000ff',
                    padding: '10px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #000000',
                    fontFamily: 'Roboto Mono',
                    fontWeight: 'bold',
                }}
                onMouseDown={(e) => e.stopPropagation()}
                onWheel={(e) => e.stopPropagation()}
                onMouseEnter={(e) => {
                    e.stopPropagation();
                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.2)';
                }}
                onMouseLeave={(e) => {
                    e.stopPropagation();
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)';
                }}
            >
                <style>{`
                    textarea::placeholder {
                        color: #000000;
                        opacity: 1;
                    }
                `}</style>
                <h1
                    style={{
                        color: 'white',
                        fontWeight: 'normal',
                        fontSize: '24px',
                        margin: '0 0 10px 0',
                        userSelect: 'none'
                    }}
                >Think-a-gon</h1>
                <p>Visit the Think-a-Gon GPT to explore structured thought prompting and visualise them through Think-a-Gon.
                    <a href="https://chatgpt.com/g/g-691eef73e5408191a049ca34c7eb5288-think-a-gon" target="_blank" rel="noopener noreferrer" style={{ color: '#00aaff', textDecoration: 'none' }}><br></br>Think-a-gonGPT</a>
                </p>
                <textarea
                    ref={textareaRef}
                    value={inputText}
                    onChange={(e) => {
                        e.stopPropagation();
                        setInputText(e.target.value);
                    }}
                    onKeyDown={(e) => {
                        e.stopPropagation();
                        handleKeyPress(e);
                    }}
                    onFocus={(e) => {
                        e.target.style.boxShadow = '3px 4px 4px rgba(216, 64, 4, 0.35)';
                        handleFocus();
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onWheel={(e) => e.stopPropagation()}
                    placeholder={placeholder}
                    onMouseEnter={(e) => {
                        e.stopPropagation();
                        e.currentTarget.style.boxShadow = '3px 4px 4px #752100ff';
                    }}
                    onMouseLeave={(e) => {
                        e.stopPropagation();
                        e.currentTarget.style.boxShadow = '0px 0px 0px #d84004';
                    }}
                    style={{
                        width: '94%',
                        minHeight: '200px',
                        maxHeight: '300px',
                        padding: '10px',
                        fontSize: '16px',
                        fontFamily: 'Roboto Mono',
                        fontWeight: 'bold',
                        border: '1px solid #d84004',
                        borderRadius: '4px',
                        outline: 'none',
                        resize: 'vertical',
                        overflow: 'auto',
                        backgroundColor: '#d84004',
                        boxShadow: '3px 2px 4px #d84004',
                    }}
                />
                <button
                    onClick={handleSubmit}
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                        height: '40px',
                        width: '100%',
                        padding: '10px 20px',
                        fontSize: '16px',
                        backgroundColor: '#15141f',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        boxShadow: '0 4px 8px rgba(0,102,255,0.2)',
                        transition: 'background-color 150ms ease, box-shadow 150ms ease'
                    }}
                    onMouseEnter={(e) => {
                        e.stopPropagation();
                        e.target.style.backgroundColor = '#0052cc';
                        e.target.style.boxShadow = '0 8px 16px rgba(0,102,255,0.3)';
                    }}
                    onMouseLeave={(e) => {
                        e.stopPropagation();
                        e.target.style.backgroundColor = '#15141f';
                        e.target.style.boxShadow = '0 4px 8px rgba(0,102,255,0.2)';
                    }}
                >
                    Generate Graph
                </button>
            </div>
        </Html>
    );
}

export default InputBar;
