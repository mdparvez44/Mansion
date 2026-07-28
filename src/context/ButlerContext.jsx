/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";

const ButlerContext = createContext();

export const ButlerProvider = ({ children }) => {

    const [aiState, setAiState] = useState({
        message: "Welcome to the master's mansion. I'm bulter Zyvora",
        action: "none",
        animation: "idle",
        camera: "move_camera_hall",
        lighting: "change_lighting_warm",
    });

    const [isSpeaking, setIsSpeaking] = useState(false);

    return (
        <ButlerContext.Provider value={{ aiState, setAiState, isSpeaking, setIsSpeaking }}>
            {children}
        </ButlerContext.Provider>
    );
};

export const useButler = () => useContext(ButlerContext);