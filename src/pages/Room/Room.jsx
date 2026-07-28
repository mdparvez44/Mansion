import { useRef, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraControls, Environment, Gltf, Preload, Loader } from "@react-three/drei";
import { useButler } from "../../context/ButlerContext.jsx";
import { ButlerChat } from "../Chat/ButlerChat.jsx";
import { Staff } from "../Staff/Staff.jsx";

/* ===================== CONFIGURATIONS ===================== */
const MASTERROOM_ROOM_SRC = "/models/masterroom.glb";
const MASTERROOM_ROOM_POSITION = [0, -1.8, -9];
const MASTERROOM_ROOM_SCALE = 1.0;

const MASTERROOM_MAID_POSITION = [0, -1.75, -6.5];
const MASTERROOM_MAID_SCALE = 0.01;
const MASTERROOM_MAID_ROTATION = [0, 0, 0]; // Facing the guest

const MASTERROOM_CAMERA_POS = [0, -1.0, -4.5]; // Eye position of sitting guest
const MASTERROOM_CAMERA_TARGET = [0, -1.0, -6.5]; // Looking at maid's face
const MASTERROOM_CAMERA_STAND_POS = [0, -0.2, -4.0]; // Standing position before sitting

/* ===================== MAIN ===================== */

export default function Room() {
    const { setAiState } = useButler();
    const [stage, setStage] = useState("video"); // "video" | "flash" | "revealed"
    const videoRef = useRef(null);
    const flashTimerRef = useRef(null);

    // Handle when video ends
    const handleVideoEnd = () => {
        setStage("flash");
        
        // Trigger the slow fade-out after a very short delay to establish the white screen
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        flashTimerRef.current = setTimeout(() => {
            setStage("revealed");
        }, 150);
    };

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        };
    }, []);

    // When room is revealed, set the initial butler dialogue
    useEffect(() => {
        if (stage === "revealed") {
            setAiState({
                message: "What do you want to know about my master?",
                action: "none",
                animation: "idle",
                camera: "move_camera_masterroom",
                lighting: "change_lighting_warm",
            });
        }
    }, [stage, setAiState]);

    return (
        <div style={{ width: "100vw", height: "100vh", position: "relative", background: "#ffffff" }}>
            
            {/* 🎥 INTRO POV VIDEO */}
            {stage === "video" && (
                <div style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    zIndex: 100,
                    background: "#000000"
                }}>
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        src="/videos/stair.mp4"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onEnded={handleVideoEnd}
                        onError={() => {
                            console.log("Stair video not found or failed to load. Skipping to transition.");
                            handleVideoEnd();
                        }}
                    />
                </div>
            )}

            {/* ⚪ FLASH OF LIGHT TRANSITION OVERLAY */}
            {stage !== "video" && (
                <div style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    zIndex: 99,
                    background: "#ffffff",
                    opacity: stage === "flash" ? 1 : 0,
                    transition: "opacity 1.8s cubic-bezier(0.25, 1, 0.5, 1)", // Premium shine decay easing
                    pointerEvents: "none",
                }} />
            )}

            {/* 🎮 CANVAS (Pre-loads in background behind overlays, and fades in) */}
            <div style={{
                width: "100%",
                height: "100%",
                opacity: stage === "revealed" ? 1 : 0,
                transition: "opacity 1.2s ease-in-out",
                background: "#000000"
            }}>
                <Canvas
                    shadows
                    camera={{ position: [0, 2, 5] }}
                    style={{
                        height: "100vh",
                        width: "100%",
                    }}
                >
                    <CameraManager stage={stage} />

                    <Environment preset="sunset" />

                    <ambientLight intensity={1} />
                    <directionalLight
                        position={[5, 10, 5]}
                        intensity={2}
                        castShadow
                        shadow-mapSize-width={1024}
                        shadow-mapSize-height={1024}
                    />

                    <Staff
                        model="maid"
                        position={MASTERROOM_MAID_POSITION}
                        scale={MASTERROOM_MAID_SCALE}
                        rotation={MASTERROOM_MAID_ROTATION}
                        isRoom={true}
                    />
                    <Gltf src={MASTERROOM_ROOM_SRC} position={MASTERROOM_ROOM_POSITION} scale={MASTERROOM_ROOM_SCALE} />

                    <Preload all />
                </Canvas>
            </div>

            <Loader />

            {stage === "revealed" && <ButlerChat />}
        </div>
    );
}

/* ===================== CAMERA ===================== */

function CameraManager({ stage }) {
    const controls = useRef();
    const [isSitting, setIsSitting] = useState(false);

    useEffect(() => {
        if (!controls.current) return;

        if (stage === "revealed") {
            // 1. Immediately position camera standing
            controls.current.setLookAt(
                MASTERROOM_CAMERA_STAND_POS[0],
                MASTERROOM_CAMERA_STAND_POS[1],
                MASTERROOM_CAMERA_STAND_POS[2],
                MASTERROOM_CAMERA_TARGET[0],
                MASTERROOM_CAMERA_TARGET[1],
                MASTERROOM_CAMERA_TARGET[2],
                false // Instant jump to standing
            );

            // 2. Schedule sitting transition (moves down to the chair)
            const timeout = setTimeout(() => {
                setIsSitting(true);
            }, 300);

            return () => clearTimeout(timeout);
        } else {
            const timeout = setTimeout(() => {
                setIsSitting(false);
            }, 0);
            return () => clearTimeout(timeout);
        }
    }, [stage]);

    useEffect(() => {
        if (isSitting && controls.current) {
            // 3. Smooth transition to sitting height
            controls.current.setLookAt(
                MASTERROOM_CAMERA_POS[0],
                MASTERROOM_CAMERA_POS[1],
                MASTERROOM_CAMERA_POS[2],
                MASTERROOM_CAMERA_TARGET[0],
                MASTERROOM_CAMERA_TARGET[1],
                MASTERROOM_CAMERA_TARGET[2],
                true // Smoothly animate camera sinking into the chair
            );
        }
    }, [isSitting]);

    return (
        <CameraControls
            ref={controls}
            makeDefault
            minDistance={isSitting ? 1.6 : 0.1}
            maxDistance={isSitting ? 2.0 : 10.0}
            azimuthRotateSpeed={0}
            polarRotateSpeed={0}
            truckSpeed={0}
            smoothTime={1.5}
        />
    );
}
