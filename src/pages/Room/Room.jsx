import { CameraControls, Environment, Gltf, Loader, Preload } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { useButler } from "../../context/ButlerContext.jsx";
import { ButlerChat } from "../Chat/ButlerChat.jsx";
import { Staff } from "../Staff/Staff.jsx";

/* ===================== CONFIGURATIONS ===================== */
const MASTERROOM_ROOM_SRC = "/models/masterroom.glb";
const MASTERROOM_ROOM_POSITION = [0, -1.8, -9];
const MASTERROOM_ROOM_SCALE = 1.0;

const MASTERROOM_MAID_POSITION = [-0.1, -1.75, -5.1];
const MASTERROOM_MAID_SCALE = 0.008;
const MASTERROOM_MAID_ROTATION = [0, 1.5, 0]; // Facing the guest

const MASTERROOM_CAMERA_POS = [1, -1.0, -4.5]; // Eye position of sitting guest
const MASTERROOM_CAMERA_TARGET = [0, -1.0, -6.5]; // Looking at maid's face

/* ===================== MAIN ===================== */

export default function Room() {
    const { setAiState } = useButler();

    // Set the initial butler dialogue on mount once seated
    useEffect(() => {
        setAiState({
            message: "Now that you're comfortably seated, what would you like to know about my master?",
            action: "none",
            animation: "idle",
            camera: "move_camera_masterroom",
            lighting: "change_lighting_warm",
        });
    }, [setAiState]);

    return (
        <div style={{ width: "100vw", height: "100vh", position: "relative", background: "#000000" }}>
            {/* 🎮 CANVAS INSTANTLY RENDERED */}
            <div style={{
                width: "100%",
                height: "100%",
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
                    <CameraManager />

                    <Environment preset="sunset" />

                    <ambientLight intensity={0.8} />
                    <directionalLight
                        position={[5, 10, 5]}
                        intensity={1.8}
                        color="#fff8e7"
                        castShadow
                        shadow-bias={-0.0001}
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

            <ButlerChat />
        </div>
    );
}

/* ===================== CAMERA ===================== */

function CameraManager() {
    const controls = useRef();

    useEffect(() => {
        if (!controls.current) return;

        // Immediately position camera at master room guest eye-level position
        controls.current.setLookAt(
            MASTERROOM_CAMERA_POS[0],
            MASTERROOM_CAMERA_POS[1],
            MASTERROOM_CAMERA_POS[2],
            MASTERROOM_CAMERA_TARGET[0],
            MASTERROOM_CAMERA_TARGET[1],
            MASTERROOM_CAMERA_TARGET[2],
            false // Instant jump, no smooth animation
        );
    }, []);

    return (
        <CameraControls
            ref={controls}
            makeDefault
            minDistance={1.6}
            maxDistance={2.0}
            azimuthRotateSpeed={0}
            polarRotateSpeed={0}
            truckSpeed={0}
            smoothTime={0} // Instant camera positioning
            restThreshold={0.001}
        />
    );
}
