import { useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraControls, Environment, Gltf, Preload, Loader } from "@react-three/drei";

import { useButler } from "../../context/ButlerContext.jsx";

import { ButlerChat } from "../Chat/ButlerChat.jsx";
import { Staff } from "../Staff/Staff.jsx";

/* ===================== CONFIGURATIONS ===================== */
const HALL_ROOM_SRC = "/models/hall.glb";
const HALL_ROOM_POSITION = [-34, -10, 40];
const HALL_MAID_POSITION = [-5, -5, -2];
const HALL_MAID_SCALE = 0.05;
const HALL_MAID_ROTATION = [0, 1, 0];
const HALL_CAMERA_POS = [0, 2, 8];
const HALL_CAMERA_TARGET = [0, 0, 0];

/* ===================== MAIN ===================== */

export default function Hall() {
    const [videoDone, setVideoDone] = useState(false);

    return (
        <div style={{ width: "100vw", height: "100vh", position: "relative" }}>

            {/* 🎬 VIDEO OVERLAY */}
            {!videoDone && (
                <div className="teleportOverlay">
                    <video
                        autoPlay
                        muted
                        playsInline
                        className="teleportVideo"
                        onEnded={() => setVideoDone(true)}
                    >
                        <source src="/videos/end.mp4" type="video/mp4" />
                    </video>
                </div>
            )}

            {/* 🎮 CANVAS ALWAYS MOUNTED */}
            <Canvas
                shadows
                camera={{ position: [0, 2, 5] }}
                style={{
                    height: "100vh",
                    width: "100%",
                    opacity: videoDone ? 1 : 0,
                    transition: "opacity 0.8s ease",
                }}
            >
                <CameraManager />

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
                    position={HALL_MAID_POSITION}
                    scale={HALL_MAID_SCALE}
                    rotation={HALL_MAID_ROTATION}
                />
                <Gltf src={HALL_ROOM_SRC} position={HALL_ROOM_POSITION} />

                <Preload all />
            </Canvas>

            <Loader />

            {/* 🧠 Chat ONLY AFTER VIDEO */}
            {videoDone && <ButlerChat />}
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
                true
            );
        } else if (aiState.camera === "move_camera_projects") {
            controls.current.setLookAt(-12, 3, 6, 0, 0, 0, true);
        } else if (aiState.camera === "move_camera_lab") {
            controls.current.setLookAt(10, 4, 6, 0, 0, 0, true);
        }
    }, [aiState]);

    return (
        <CameraControls
            ref={controls}
            makeDefault
            minDistance={0.1}
            maxDistance={100}
            smoothTime={1.2}
        />
    );
}