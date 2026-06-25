import { useGLTF } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Intro/Intro.css";


useGLTF.preload("/models/hall.glb");

function Intro() {
    const navigate = useNavigate();
    const audioStarted = useRef(false);
    const audioRef = useRef(null);

    useEffect(() => {
        const startExperience = () => {
            if (audioStarted.current) return;
            audioStarted.current = true;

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

            setTimeout(() => {
                audioRef.current?.forEach((a) => {
                    a.pause();
                    a.currentTime = 0;
                });

                navigate("/gate");
            }, 5000);
        };

        window.addEventListener("click", startExperience);

        return () => {
            window.removeEventListener("click", startExperience);
            audioRef.current?.forEach((a) => a.pause());
        };
    }, [navigate]);

    return (
        <>
            {/* Background */}
            <div className="bgLayer">
                <img src="/images/scene1.jpeg" className="bgImage" alt="bg" />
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
            </div>
        </>
    );
}

export default Intro;