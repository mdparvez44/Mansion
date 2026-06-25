"use client"

import { createContext, useContext, useState } from "react";

const ButlerContext = createContext();

export const ButlerProvider = ({ children }) => {

    const [aiState, setAiState] = useState({
        message: "Welcome to the mansion, Master.",
        action: "none",
        animation: "idle",
        camera: "move_camera_hall",
        lighting: "change_lighting_warm",
    });

    return (
        <ButlerContext.Provider value={{ aiState, setAiState }}>
            {children}
        </ButlerContext.Provider>
    );
};

export const useButler = () => useContext(ButlerContext);