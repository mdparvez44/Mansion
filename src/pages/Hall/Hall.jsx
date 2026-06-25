import { useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraControls, Environment, Gltf, Preload } from "@react-three/drei";

import { ButlerProvider, useButler } from "../../context/ButlerContext.jsx";
import { ButlerChat } from "../Chat/ButlerChat.jsx";
import { Staff } from "../Staff/Staff.jsx";

/* ===================== MAIN ===================== */

export default function Hall() {
    const [videoDone, setVideoDone] = useState(false);

    return (
        <ButlerProvider>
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
                    <directionalLight position={[5, 10, 5]} intensity={2} castShadow />

                    <Staff
                        model="maid"
                        position={[-5, -5, -2]}
                        scale={0.05}
                        rotation={[0, 1, 0]}
                    />

                    <Gltf src="/models/hall.glb" position={[-34, -10, 40]} />

                    <Preload all />
                </Canvas>

                {/* 🧠 Chat ONLY AFTER VIDEO */}
                {videoDone && <ButlerChat />}
            </div>
        </ButlerProvider>
    );
}

/* ===================== CAMERA ===================== */

function CameraManager() {
    const controls = useRef();
    const { aiState } = useButler();

    useEffect(() => {
        if (!controls.current) return;

        if (aiState.camera === "move_camera_hall") {
            controls.current.setLookAt(0, 2, 8, 0, 0, 0, true);
        }

        if (aiState.camera === "move_camera_projects") {
            controls.current.setLookAt(-12, 3, 6, 0, 0, 0, true);
        }

        if (aiState.camera === "move_camera_lab") {
            controls.current.setLookAt(10, 4, 6, 0, 0, 0, true);
        }
    }, [aiState]);

    return (
        <CameraControls
            ref={controls}
            makeDefault
            minDistance={3}
            maxDistance={8}
            smoothTime={1.2}
        />
    );
}