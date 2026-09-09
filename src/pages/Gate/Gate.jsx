import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGLTF, useFBX } from "@react-three/drei";
import "../Gate/Gate.css";

// Preload Hall component chunk for seamless route navigation
import("../Hall/Hall");

// Preload Hall page 3D models in background as soon as Gate page is mounted/loaded
useGLTF.preload("/models/hall.glb");
useFBX.preload("/models/maid/rp_carla_rigged_001_yup_a.fbx");

export default function Gate() {
    const navigate = useNavigate();
    const bellRef = useRef(null);
    const hasTriggered = useRef(false);
    const timeoutRef = useRef(null);
    const [showStartVideo, setShowStartVideo] = useState(false);

    useEffect(() => {
        const audio = new Audio("/sounds/bell.mp3");
        audio.volume = 0.8;
        bellRef.current = audio;

        return () => {
            if (bellRef.current) {
                bellRef.current.onended = null;
                bellRef.current.pause();
                bellRef.current.currentTime = 0;
                bellRef.current = null;
            }
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const startTransitionVideo = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setShowStartVideo(true);
    };

    const handleGateClick = () => {
        if (hasTriggered.current) return;
        hasTriggered.current = true;

        const audio = bellRef.current;
        if (!audio) {
            startTransitionVideo();
            return;
        }

        // Trigger start video ONLY after bell audio completely finishes playing
        audio.onended = () => {
            startTransitionVideo();
        };

        // Fallback timer in case audio.ended fails or is blocked
        timeoutRef.current = setTimeout(() => {
            startTransitionVideo();
        }, 4000);

        // Play bell sound once
        audio.play().catch(() => {
            startTransitionVideo();
        });
    };

    const handleVideoEnd = () => {
        navigate("/hall");
    };

    return (
        <div className="gateScene" onClick={handleGateClick} style={{ cursor: "pointer" }}>
            <div className="mansionBg" />

            {/* 📜 Signboard */}
            <img
                src="/images/signboard.png"
                className="signBoard"
                alt="MD. Parvez Mansion"
            />

            {/* 🔔 Static Bell Container */}
            <div className="bellContainer">
                <img
                    src="/images/bell.png"
                    className="bellImage"
                    alt="Ring Mansion Bell"
                />
                <div className="bellText">
                    Ring Bell to Enter
                </div>
            </div>

            {/* 🎬 Start Transition Overlay */}
            {showStartVideo && (
                <div className="teleportOverlay">
                    <video
                        src="/videos/start.mp4"
                        autoPlay
                        playsInline
                        onEnded={handleVideoEnd}
                        className="teleportVideo"
                    />
                </div>
            )}
        </div>
    );
}