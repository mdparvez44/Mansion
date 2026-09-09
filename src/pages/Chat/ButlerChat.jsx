import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { useButler } from "../../context/ButlerContext.jsx";

import { askButler } from "../../api/butlerApi.js";

// Preload Room component chunk for seamless navigation
import("../Room/Room");

export const ButlerChat = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const utteranceRef = useRef(null);

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showStairVideo, setShowStairVideo] = useState(false);
    const isTransitioningRef = useRef(false);

    const {
        aiState,
        setAiState,
        setIsSpeaking,
    } = useButler();

    // Reactive SpeechSynthesis TTS that controls the isSpeaking state
    useEffect(() => {
        if (!aiState.message || typeof window === "undefined" || !("speechSynthesis" in window)) return;

        let isMounted = true;
        let speechTimeout = null;
        let hasNavigated = false;

        window.speechSynthesis.cancel();
        const speech = new SpeechSynthesisUtterance(aiState.message);
        utteranceRef.current = speech; // Retain reference to prevent garbage collection sweeps in Chrome
        speech.rate = 0.92;
        speech.pitch = 0.9;
        speech.volume = 1;

        speech.onstart = () => {
            if (isMounted) setIsSpeaking(true);
        };

        const handleNavigation = () => {
            if (!isMounted || hasNavigated) return;
            hasNavigated = true;
            if (speechTimeout) clearTimeout(speechTimeout);
            setIsSpeaking(false);

            if (aiState.action === "go_to_masterroom") {
                if (location.pathname !== "/room" && !isTransitioningRef.current) {
                    isTransitioningRef.current = true;
                    setShowStairVideo(true);
                }
            } else if (aiState.action === "farewell" || aiState.action === "go_to_hall") {
                isTransitioningRef.current = true;
                if (location.pathname !== "/hall") {
                    navigate("/hall");
                } else {
                    setAiState(prev => ({
                        ...prev,
                        action: "none",
                        animation: "bow",
                        isFarewellMode: true,
                        camera: "move_camera_hall",
                        lighting: "change_lighting_warm",
                    }));
                }
            } else if (aiState.isFarewellMode && aiState.message?.includes("Please come again")) {
                isTransitioningRef.current = false;
                setAiState({
                    message: "Welcome to the master's mansion. I'm butler Zyvora",
                    action: "none",
                    animation: "idle",
                    camera: "move_camera_hall",
                    lighting: "change_lighting_warm",
                    isFarewellMode: false,
                });
                navigate("/");
            } else {
                isTransitioningRef.current = false;
            }
        };

        speech.onend = handleNavigation;
        speech.onerror = handleNavigation;

        try {
            window.speechSynthesis.speak(speech);
        } catch (err) {
            console.error("Speech synthesis failed:", err);
            handleNavigation();
        }

        // Fallback timer if speech API hangs or is blocked
        const isFinalFarewellMsg = aiState.isFarewellMode && aiState.message?.includes("Please come again");
        if ((aiState.action && aiState.action !== "none") || isFinalFarewellMsg) {
            const estimatedDuration = Math.max(3000, aiState.message.length * 90);
            speechTimeout = setTimeout(() => {
                handleNavigation();
            }, estimatedDuration);
        }

        return () => {
            isMounted = false;
            if (speechTimeout) clearTimeout(speechTimeout);
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        };
    }, [aiState.message, aiState.action, aiState.isFarewellMode, setIsSpeaking, setAiState, navigate, location.pathname]);

    const handleStairVideoEnd = () => {
        setShowStairVideo(false);
        isTransitioningRef.current = false;
        navigate("/room");
    };

    const historyRef = useRef([]);

    const submitQuery = async (queryText) => {
        if (!queryText.trim() || loading || showStairVideo || isTransitioningRef.current) return;

        try {
            setLoading(true);
            const currentHistory = [...historyRef.current];
            const data = await askButler(queryText, currentHistory, location.pathname);

            historyRef.current = [
                ...currentHistory,
                { sender: "user", text: queryText },
                { sender: "assistant", text: data.message }
            ].slice(-10);

            setAiState(data);
            setInput("");
        } catch (error) {
            console.error("Error asking butler:", error);
            setAiState({
                message: "Apologies, Guest. My connection to the mansion's archives is briefly quiet. How may I assist you further?",
                action: "none",
                animation: "idle",
                camera: "move_camera_hall",
                lighting: "change_lighting_dark",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleAskButler = () => {
        submitQuery(input);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !loading) {
            submitQuery(input);
        }
    };

    const handleSuggestionClick = async (option) => {
        if (loading) return;

        let query = option;
        if (option === "Summary") query = "Summary of my Master's background";
        else if (option === "Experience") query = "Tell me about your Master's work experience";
        else if (option === "Education") query = "Tell me about your Master's education";
        else if (option === "Projects") query = "What projects has your Master built?";
        else if (option === "ET Calculator") query = "Tell me about your Master's ET Calculator application";
        else if (option === "Achievements") query = "What are your Master's main achievements?";
        else if (option === "Resume & Contact") query = "Where can I view your Master's resume and contact details?";
        else if (option === "See You Later") query = "See You Later";

        submitQuery(query);
    };

    const isRoom = location.pathname === "/room";

    const suggestions = isRoom
        ? [
            "Summary",
            "Experience",
            "Education",
            "Projects",
            "ET Calculator",
            "Achievements",
            "Resume & Contact",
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
                    bottom: 24,
                    left: 24,
                    zIndex: 9999,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    width: "clamp(300px, 90vw, 380px)",
                }}
            >
                <div
                    style={{
                        background: "rgba(15, 18, 28, 0.82)",
                        color: "#f3f4f6",
                        padding: "16px 18px",
                        borderRadius: 14,
                        minHeight: 88,
                        backdropFilter: "blur(14px)",
                        border: "1px solid rgba(255, 255, 255, 0.12)",
                        boxShadow: "0 12px 36px rgba(0, 0, 0, 0.45)",
                        fontFamily: "system-ui, -apple-system, sans-serif",
                        fontSize: 14,
                        lineHeight: 1.5,
                    }}
                >
                    {loading ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 6, opacity: 0.9 }}>
                            <span style={{ fontStyle: "italic", fontSize: 13 }}>The Butler is contemplating...</span>
                        </div>
                    ) : (
                        <div>
                            <div>{aiState.message}</div>
                            {aiState.message?.toLowerCase().includes("resume") && (
                                <a
                                    href="/RESUME.pdf"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        marginTop: 10,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 6,
                                        padding: "8px 14px",
                                        borderRadius: 8,
                                        background: "rgba(59, 130, 246, 0.2)",
                                        color: "#93c5fd",
                                        fontSize: 12,
                                        fontWeight: "600",
                                        textDecoration: "none",
                                        border: "1px solid rgba(147, 197, 253, 0.3)",
                                    }}
                                >
                                    📄 View Master's PDF Resume
                                </a>
                            )}
                        </div>
                    )}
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
                            padding: "12px 16px",
                            borderRadius: 12,
                            border: "1px solid rgba(255, 255, 255, 0.15)",
                            outline: "none",
                            background: "rgba(15, 18, 28, 0.85)",
                            color: "white",
                            backdropFilter: "blur(10px)",
                            fontSize: 14,
                        }}
                    />

                    <button
                        onClick={handleAskButler}
                        disabled={loading}
                        style={{
                            padding: "12px 20px",
                            borderRadius: 12,
                            border: "1px solid rgba(255, 255, 255, 0.2)",
                            background: loading ? "rgba(255, 255, 255, 0.1)" : "linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.08))",
                            color: "white",
                            fontWeight: "600",
                            fontSize: 14,
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.6 : 1,
                            backdropFilter: "blur(10px)",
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
                    top: 24,
                    right: 24,
                    zIndex: 9999,
                    width: "clamp(260px, 85vw, 310px)",
                    background: "rgba(15, 18, 28, 0.82)",
                    backdropFilter: "blur(14px)",
                    color: "white",
                    padding: 18,
                    borderRadius: 14,
                    boxShadow: "0 12px 36px rgba(0, 0, 0, 0.45)",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                    fontFamily: "system-ui, -apple-system, sans-serif"
                }}
            >
                <div style={{ fontWeight: "600", fontSize: 12, marginBottom: 14, letterSpacing: "1px", opacity: 0.75, textTransform: "uppercase" }}>
                    Suggestions for Guests
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {suggestions.map((s, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSuggestionClick(s)}
                            disabled={loading}
                            style={{
                                background: "rgba(255, 255, 255, 0.06)",
                                color: "white",
                                border: "1px solid rgba(255, 255, 255, 0.08)",
                                borderRadius: 10,
                                padding: "10px 14px",
                                textAlign: "left",
                                fontSize: 13,
                                cursor: loading ? "not-allowed" : "pointer",
                                outline: "none",
                            }}
                        >
                            💬 {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* 🎬 Stair Video Transition Overlay */}
            {showStairVideo && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 99999,
                        background: "#000000",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <video
                        src="/videos/stair.mp4"
                        autoPlay
                        playsInline
                        onEnded={handleStairVideoEnd}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                        }}
                    />
                </div>
            )}
        </>
    );
};