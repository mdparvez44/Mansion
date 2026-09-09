import { useRef, useEffect, useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraControls, Environment, Gltf, Preload, useGLTF } from "@react-three/drei";

import { useButler } from "../../context/ButlerContext.jsx";

import { ButlerChat } from "../Chat/ButlerChat.jsx";
import { Staff } from "../Staff/Staff.jsx";

/* ===================== CONFIGURATIONS ===================== */
const HALL_ROOM_SRC = "/models/hall.glb";
useGLTF.preload(HALL_ROOM_SRC);
const HALL_ROOM_POSITION = [-34, -10, 40];

// Position A — Receiving / Welcoming Guest (UNCHANGED)
const RECEIVING_POSITION = [-5, -5, -2];
const RECEIVING_ROTATION = [0, 1, 0];

// Position B — Sending Off Guest (NEW CENTERED POSITION)
const FAREWELL_POSITION = [0, -5, 0];
const FAREWELL_ROTATION = [0, 0, 0];

const HALL_MAID_SCALE = 0.05;
const HALL_CAMERA_POS = [0, 2, 8];
const HALL_CAMERA_TARGET = [0, 0, 0];

/* Component rendered inside Canvas to signal when Three.js scene assets have loaded */
function SceneReadyNotifier({ onReady }) {
    useEffect(() => {
        onReady();
    }, [onReady]);
    return null;
}

/* ===================== MAIN ===================== */

export default function Hall() {
    const [videoEnded, setVideoEnded] = useState(false);
    const [modelsReady, setModelsReady] = useState(false);
    const { aiState, setAiState } = useButler();

    const isFarewellMode = aiState?.action === "farewell" || aiState?.isFarewellMode;
    // Bypasses transition video completely for direct farewell send-off
    const showEndOverlay = !isFarewellMode && !(videoEnded && modelsReady);

    const handleSceneReady = useCallback(() => {
        setModelsReady(true);
    }, []);

    const handleVideoEnded = useCallback(() => {
        setVideoEnded(true);
    }, []);

    useEffect(() => {
        if (aiState?.action === "farewell") {
            setAiState(prev => ({
                ...prev,
                action: "none",
                animation: "bow",
                isFarewellMode: true,
                camera: "move_camera_hall",
                lighting: "change_lighting_warm",
            }));
        }
    }, [aiState?.action, setAiState]);

    const staffPosition = isFarewellMode ? FAREWELL_POSITION : RECEIVING_POSITION;
    const staffRotation = isFarewellMode ? FAREWELL_ROTATION : RECEIVING_ROTATION;

    return (
        <div style={{ width: "100vw", height: "100vh", position: "relative" }}>

            {/* 🎮 CANVAS ALWAYS MOUNTED & RENDERING SCENE */}
            <Canvas
                shadows
                camera={{ position: [0, 2, 5] }}
                style={{
                    height: "100vh",
                    width: "100%",
                }}
            >
                <CameraManager />

                <Environment preset="sunset" />

                <ambientLight intensity={0.8} />
                <directionalLight
                    position={[5, 10, 5]}
                    intensity={1.8}
                    color="#fff4e6"
                    castShadow
                    shadow-bias={-0.0001}
                    shadow-mapSize-width={1024}
                    shadow-mapSize-height={1024}
                />

                <Staff
                    model="maid"
                    position={staffPosition}
                    scale={HALL_MAID_SCALE}
                    rotation={staffRotation}
                />
                <Gltf src={HALL_ROOM_SRC} position={HALL_ROOM_POSITION} />

                <SceneReadyNotifier onReady={handleSceneReady} />

                <Preload all />
            </Canvas>

            {/* 🎬 End Video Transition Overlay (bypassed on farewell) */}
            {showEndOverlay && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        zIndex: 9999,
                        backgroundColor: "black",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        overflow: "hidden",
                    }}
                >
                    <video
                        src="/videos/end.mp4"
                        autoPlay
                        playsInline
                        onEnded={handleVideoEnded}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                        }}
                    />
                </div>
            )}

            {/* 🧠 Chat Overlay */}
            {!showEndOverlay && <ButlerChat />}
        </div>
    );
}

/* ===================== CAMERA ===================== */

function CameraManager() {
    const controls = useRef();
    const { aiState } = useButler();

    useEffect(() => {
        if (!controls.current) return;

        if (aiState.camera === "move_camera_hall") {
            controls.current.setLookAt(
                HALL_CAMERA_POS[0],
                HALL_CAMERA_POS[1],
                HALL_CAMERA_POS[2],
                HALL_CAMERA_TARGET[0],
                HALL_CAMERA_TARGET[1],
                HALL_CAMERA_TARGET[2],
                false // Instant positioning without smooth lerp
            );
        } else if (aiState.camera === "move_camera_projects") {
            controls.current.setLookAt(-12, 3, 6, 0, 0, 0, false);
        } else if (aiState.camera === "move_camera_lab") {
            controls.current.setLookAt(10, 4, 6, 0, 0, 0, false);
        }
    }, [aiState]);

    return (
        <CameraControls
            ref={controls}
            makeDefault
            minDistance={0.1}
            maxDistance={100}
            smoothTime={0} // No camera movement easing
            restThreshold={0.001}
        />
    );
}