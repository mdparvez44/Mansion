import { useGLTF } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Intro/Intro.css";


useGLTF.preload("/models/hall.glb");
// Preload Gate component chunk to ensure smooth transition without suspense fallback
import("../Gate/Gate");

function Intro() {
    const navigate = useNavigate();
    const audioStarted = useRef(false);
    const audioRef = useRef(null);
    const timeoutRef = useRef(null);
    const [isZooming, setIsZooming] = useState(false);

    const stopAudio = () => {
        if (audioRef.current) {
            audioRef.current.forEach((track) => {
                track.pause();
                track.currentTime = 0;
            });
            audioRef.current = null;
        }
    };

    useEffect(() => {
        let isMounted = true;

        const startExperience = () => {
            if (audioStarted.current) return;
            audioStarted.current = true;

            // Trigger slow cinematic background zoom
            setIsZooming(true);

            const wind = new Audio("/sounds/wind.mp3");
            const birds = new Audio("/sounds/birds.mp3");
            const ambience = new Audio("/sounds/ambience.mp3");

            wind.volume = 0.4;
            birds.volume = 0.2;
            ambience.volume = 0.3;

            wind.loop = true;
            birds.loop = true;
            ambience.loop = true;

            wind.play().catch(() => { });
            birds.play().catch(() => { });
            ambience.play().catch(() => { });

            audioRef.current = [wind, birds, ambience];

            // Wait 3 seconds for cinematic zoom and sound transition before navigating
            timeoutRef.current = setTimeout(() => {
                if (isMounted) {
                    stopAudio();
                    navigate("/gate");
                }
            }, 3000);
        };

        window.addEventListener("click", startExperience);
        window.addEventListener("touchstart", startExperience);
        window.addEventListener("keydown", startExperience);

        return () => {
            isMounted = false;
            audioStarted.current = false;
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            stopAudio();
            window.removeEventListener("click", startExperience);
            window.removeEventListener("touchstart", startExperience);
            window.removeEventListener("keydown", startExperience);
        };
    }, [navigate]);

    return (
        <div style={{ width: "100vw", height: "100vh", position: "relative", cursor: "pointer" }}>
            {/* Background */}
            <div className="bgLayer">
                <img
                    src="/images/scene1.jpeg"
                    className={`bgImage ${isZooming ? "zooming" : ""}`}
                    alt="bg"
                />
            </div>

            {/* DARK LAYER */}
            <div className="darkLayer" />

            {/* Fog */}
            <div className="fogSlow" />
            <div className="fogFast" />

            {/* TEXT */}
            <div className="centerText">
                <h1 className="title">MD. PARVEZ MANSION</h1>
                <h4 className="subtitle">
                    A personal portfolio guided by an AI Butler.
                </h4>
                <div className="enterHint">
                    [ Click anywhere to enter ]
                </div>
            </div>
        </div>
    );
}

export default Intro;