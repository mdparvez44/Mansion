import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { useButler } from "../../context/ButlerContext.jsx";

import { askButler } from "../../api/butlerApi.js";

export const ButlerChat = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [input, setInput] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const {
        aiState,
        setAiState,
        setIsSpeaking,
    } = useButler();

    // Reactive SpeechSynthesis TTS that controls the isSpeaking state
    useEffect(() => {
        if (!aiState.message) return;

        let isMounted = true;
        speechSynthesis.cancel();
        const speech = new SpeechSynthesisUtterance(aiState.message);
        speech.rate = 0.92;
        speech.pitch = 0.9;
        speech.volume = 1;

        speech.onstart = () => {
            if (isMounted) setIsSpeaking(true);
        };

        const handleNavigation = () => {
            if (!isMounted) return;
            setIsSpeaking(false);
            if (aiState.action === "go_to_masterroom") {
                setAiState((prev) => ({
                    ...prev,
                    animation: "play_walk_animation",
                }));
                navigate("/room");
            } else if (aiState.action === "go_to_hall") {
                navigate("/hall");
            }
        };

        speech.onend = handleNavigation;
        speech.onerror = handleNavigation;

        speechSynthesis.speak(speech);

        return () => {
            isMounted = false;
            speechSynthesis.cancel();
            setIsSpeaking(false);
        };
    }, [aiState.message, aiState.action, setIsSpeaking, setAiState, navigate]);

    const handleAskButler =
        async () => {

            if (!input.trim()) return;

            try {

                setLoading(true);

                const data =
                    await askButler(input);

                console.log(data);

                setAiState(data);
                setInput("");

            } catch (error) {

                console.error(error);

                setAiState({

                    message:
                        "Apologies, Master. I am unable to respond at the moment.",

                    action: "none",

                    animation: "idle",

                    camera:
                        "move_camera_hall",

                    lighting:
                        "change_lighting_dark",

                });

            } finally {

                setLoading(false);

            }

        };

    const handleKeyDown =
        (e) => {

            if (
                e.key === "Enter" &&
                !loading
            ) {
                handleAskButler();
            }

        };

    const handleSuggestionClick = async (option) => {
        if (loading) return;

        let query = option;
        if (option === "Summary") query = "Summary of my Master's background";
        else if (option === "Experience") query = "Tell me about your Master's work experience";
        else if (option === "Education") query = "Tell me about your Master's education";
        else if (option === "Projects") query = "What projects has your Master built?";
        else if (option === "Achievements") query = "What are your Master's main achievements?";
        else if (option === "Contact") query = "How can I contact your Master?";
        else if (option === "See You Later") query = "See You Later";

        setInput(query);
        try {
            setLoading(true);
            const data = await askButler(query);
            console.log(data);
            setAiState(data);
            setInput("");
        } catch (error) {
            console.error(error);
            setAiState({
                message: "Apologies, Honored Guest. I am unable to respond at the moment.",
                action: "none",
                animation: "idle",
                camera: "move_camera_hall",
                lighting: "change_lighting_dark",
            });
        } finally {
            setLoading(false);
        }
    };

    const isRoom = location.pathname === "/room";

    const suggestions = isRoom
        ? [
            "Summary",
            "Experience",
            "Education",
            "Projects",
            "Achievements",
            "Contact",
            "See You Later",
          ]
        : [
            "Tell me about your Master",
            "Who built this mansion?",
            "Introduce yourself",
          ];

    return (
        <>
            {/* 💬 CHAT BOX (Bottom Left) */}
            <div
                style={{
                    position: "fixed",
                    bottom: 20,
                    left: 20,
                    zIndex: 9999,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    width: 350,
                }}
            >
                <div
                    style={{
                        background: "rgba(0,0,0,0.75)",
                        color: "white",
                        padding: 12,
                        borderRadius: 10,
                        minHeight: 80,
                        backdropFilter: "blur(6px)",
                    }}
                >
                    {loading
                        ? "The Butler is thinking..."
                        : aiState.message}
                </div>

                <div
                    style={{
                        display: "flex",
                        gap: 10,
                    }}
                >
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Speak to Butler..."
                        disabled={loading}
                        style={{
                            flex: 1,
                            padding: 12,
                            borderRadius: 10,
                            border: "none",
                            outline: "none",
                        }}
                    />

                    <button
                        onClick={handleAskButler}
                        disabled={loading}
                        style={{
                            padding: "12px 18px",
                            borderRadius: 10,
                            border: "none",
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.6 : 1,
                        }}
                    >
                        {loading ? "..." : "Send"}
                    </button>
                </div>
            </div>

            {/* 💡 SUGGESTION BOX (Top Right) */}
            <div
                style={{
                    position: "fixed",
                    top: 20,
                    right: 20,
                    zIndex: 9999,
                    width: 300,
                    background: "rgba(0, 0, 0, 0.75)",
                    backdropFilter: "blur(8px)",
                    color: "white",
                    padding: 16,
                    borderRadius: 12,
                    boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    fontFamily: "system-ui, -apple-system, sans-serif"
                }}
            >
                <div style={{ fontWeight: "bold", fontSize: 13, marginBottom: 12, letterSpacing: "0.8px", opacity: 0.9 }}>
                    SUGGESTIONS FOR GUESTS
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {suggestions.map((s, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSuggestionClick(s)}
                            disabled={loading}
                            style={{
                                background: "rgba(255, 255, 255, 0.08)",
                                color: "white",
                                border: "none",
                                borderRadius: 8,
                                padding: "10px 12px",
                                textAlign: "left",
                                fontSize: 13,
                                cursor: loading ? "not-allowed" : "pointer",
                                transition: "all 0.2s ease",
                                outline: "none",
                            }}
                            onMouseEnter={(e) => { if (!loading) e.target.style.background = "rgba(255, 255, 255, 0.18)" }}
                            onMouseLeave={(e) => { if (!loading) e.target.style.background = "rgba(255, 255, 255, 0.08)" }}
                        >
                            💬 {s}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
};