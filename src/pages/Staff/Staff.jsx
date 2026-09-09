"use client";

/* eslint-disable react-hooks/immutability */

import * as THREE from "three";
import { useMemo, useEffect, useRef } from "react";
import { useFBX, useAnimations } from "@react-three/drei";
import sitStandJson from "../../../public/animations/sit_stand.json";
import idleJson from "../../../public/animations/Idle.json";
import bowJson from "../../../public/animations/bow.json";
import { useButler } from "../../context/ButlerContext.jsx";

const MAID_MODEL_SRC = "/models/maid/rp_carla_rigged_001_yup_a.fbx";
useFBX.preload(MAID_MODEL_SRC);

export const Staff = (props) => {
    const { isRoom } = props;
    const group = useRef();
    const { aiState, setAiState } = useButler();

    // =========================
    // LOAD 3D MODEL
    // =========================
    const maid = useFBX(MAID_MODEL_SRC);

    // =========================
    // ANIMATION CLIPS (SITTING, IDLE & BOW)
    // =========================
    const animationClips = useMemo(() => [
        THREE.AnimationClip.parse(sitStandJson),
        THREE.AnimationClip.parse(idleJson),
        THREE.AnimationClip.parse(bowJson),
    ], []);

    const { actions } = useAnimations(animationClips, group);

    useEffect(() => {
        if (!actions) return;

        if (isRoom) {
            Object.values(actions).forEach((a) => a?.stop());
            const sitAction = actions["SitStand"] || Object.values(actions)[0];
            if (sitAction) {
                sitAction.reset();
                sitAction.setLoop(THREE.LoopOnce, 1);
                sitAction.clampWhenFinished = true;
                sitAction.play();
            }
            return () => {
                if (sitAction) sitAction.stop();
            };
        } else if (aiState?.animation === "bow") {
            Object.values(actions).forEach((a) => a?.stop());
            const bowAction = actions["Bow"] || Object.values(actions)[2];
            if (bowAction) {
                bowAction.reset();
                bowAction.setLoop(THREE.LoopOnce, 1);
                bowAction.clampWhenFinished = true;
                bowAction.play();

                const clipDuration = bowAction.getClip()?.duration || 1.77;
                const timer = setTimeout(() => {
                    setAiState((prev) => ({
                        ...prev,
                        message: "It was a great day having you. Please come again.",
                        animation: "idle",
                        action: "none",
                        isFarewellMode: true,
                    }));
                }, clipDuration * 1000);

                return () => {
                    clearTimeout(timer);
                    if (bowAction) bowAction.stop();
                };
            }
        } else {
            Object.values(actions).forEach((a) => a?.stop());
            const idleAction = actions["Idle"] || Object.values(actions)[1];
            if (idleAction) {
                idleAction.reset();
                idleAction.setLoop(THREE.LoopRepeat, Infinity);
                idleAction.play();
            }
            return () => {
                if (idleAction) idleAction.stop();
            };
        }
    }, [isRoom, actions, aiState?.animation, setAiState]);

    // Set model shadows once when maid loads
    useEffect(() => {
        if (!maid) return;
        maid.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
    }, [maid]);

    // Memory cleanup on unmount
    useEffect(() => {
        return () => {
            if (!maid) return;
            maid.traverse((child) => {
                if (child.isMesh) {
                    child.geometry?.dispose();
                    if (child.material) {
                        const mats = Array.isArray(child.material) ? child.material : [child.material];
                        mats.forEach((m) => m.dispose());
                    }
                }
            });
        };
    }, [maid]);

    return (
        <group
            ref={group}
            {...props}
        >
            <primitive object={maid} />
        </group>
    );
};