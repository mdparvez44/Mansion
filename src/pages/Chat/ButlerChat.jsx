"use client";

import { useState } from "react";

import { useButler } from "../../context/ButlerContext.jsx";

import { askButler } from "../../api/butlerApi.js";

export const ButlerChat = () => {

    const [input, setInput] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const {
        aiState,
        setAiState,
    } = useButler();

    const handleAskButler =
        async () => {

            if (!input.trim()) return;

            try {

                setLoading(true);

                const data =
                    await askButler(input);

                console.log(data);

                setAiState(data);

                // Browser TTS

                speechSynthesis.cancel();

                const speech =
                    new SpeechSynthesisUtterance(
                        data.message
                    );

                speech.rate = 0.92;
                speech.pitch = 0.9;
                speech.volume = 1;

                speechSynthesis.speak(
                    speech
                );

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

    return (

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
                    background:
                        "rgba(0,0,0,0.75)",

                    color: "white",

                    padding: 12,

                    borderRadius: 10,

                    minHeight: 80,

                    backdropFilter:
                        "blur(6px)",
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
                    onChange={(e) =>
                        setInput(
                            e.target.value
                        )
                    }
                    onKeyDown={
                        handleKeyDown
                    }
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
                    onClick={
                        handleAskButler
                    }
                    disabled={loading}
                    style={{
                        padding:
                            "12px 18px",

                        borderRadius: 10,

                        border: "none",

                        cursor:
                            loading
                                ? "not-allowed"
                                : "pointer",

                        opacity:
                            loading
                                ? 0.6
                                : 1,
                    }}
                >

                    {loading
                        ? "..."
                        : "Send"}

                </button>

            </div>

        </div>
    );
};