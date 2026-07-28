import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Gate/Gate.css";

export default function Gate() {

    const navigate = useNavigate();

    const [playTeleport, setPlayTeleport] = useState(false);
    const [enterMansion, setEnterMansion] = useState(false);

    const bellRef = useRef(null);
    const timerRef = useRef(null);

    useEffect(() => {
        const audio = new Audio("/sounds/bell.mp3");
        audio.volume = 0.8;
        bellRef.current = audio;

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
            audio.pause();
            audio.currentTime = 0;
        };
    }, []);

    const handleBellClick = () => {
        bellRef.current?.play().catch(() => {});
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setPlayTeleport(true), 3000);
    };

    useEffect(() => {
        if (enterMansion) {
            navigate("/hall");
        }
    }, [enterMansion, navigate]);

    return (
        <div className="gateScene" onClick={handleBellClick}>
            <div className="mansionBg" />

            {playTeleport && (
                <div className="teleportOverlay">
                    <video
                        autoPlay
                        playsInline
                        className="teleportVideo"
                        onEnded={() => setEnterMansion(true)}
                    >
                        <source src="/videos/start.mp4" type="video/mp4" />
                    </video>
                </div>
            )}
        </div>
    );
}