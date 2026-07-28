"use client";

/* eslint-disable react-hooks/immutability */

import * as THREE from "three";

import {
    useFBX,
    useAnimations,
} from "@react-three/drei";

import idleJson from "../../../public/animations/Idle.json";
import walkJson from "../../../public/animations/Walking.json";
import waveJson from "../../../public/animations/Waving.json";
import bowJson from "../../../public/animations/bow.json";
import sitStandJson from "../../../public/animations/sit_stand.json";

import {
    useMemo,
    useEffect,
    useRef,
    useState,
} from "react";

import { useFrame } from "@react-three/fiber";

import { useButler } from "../../context/ButlerContext.jsx";

const VISEMES = ["A", "E", "O", "U", "M"];

export const Staff = (props) => {
    const { isRoom, stage } = props;

    const group = useRef();

    const { aiState, setAiState, isSpeaking } = useButler();

    // =========================
    // LOAD MODEL
    // =========================

    const maid = useFBX(
        "/models/maid/rp_carla_rigged_001_yup_a.fbx"
    );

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

    // =========================
    // LOAD ANIMATIONS FROM JSON
    // =========================

    const animationClips = useMemo(() => [
        THREE.AnimationClip.parse(idleJson),
        THREE.AnimationClip.parse(bowJson),
        THREE.AnimationClip.parse(walkJson),
        THREE.AnimationClip.parse(waveJson),
        THREE.AnimationClip.parse(sitStandJson),
    ], []);

    const { actions, mixer } = useAnimations(animationClips, group);

    // =========================
    // BLINK SYSTEM
    // =========================

    const [blink, setBlink] =
        useState(false);

    useEffect(() => {

        const interval = setInterval(() => {

            setBlink(true);

            setTimeout(() => {
                setBlink(false);
            }, 150);

        }, 3000);

        return () =>
            clearInterval(interval);

    }, []);

    // =========================
    // TALKING MOUTH
    // =========================

    const [mouth, setMouth] =
        useState("M");

    useEffect(() => {

        if (!isSpeaking) {
            const timeout = setTimeout(() => {
                setMouth("M");
            }, 0);
            return () => clearTimeout(timeout);
        }

        let i = 0;

        const interval = setInterval(() => {

            setMouth(
                VISEMES[i % VISEMES.length]
            );

            i++;

        }, 120);

        return () => {
            clearInterval(interval);
        };

    }, [isSpeaking]);

    // =========================
    // FACE ANIMATION
    // =========================

    useFrame(() => {

        maid.traverse((child) => {

            if (
                child.isMesh &&
                child.morphTargetDictionary
            ) {

                const dict =
                    child.morphTargetDictionary;

                const influences =
                    child.morphTargetInfluences;

                // Reset only the viseme mouth target influences
                VISEMES.forEach((v) => {
                    const mouthName = `mouth_${v}`;
                    if (dict[mouthName] !== undefined) {
                        influences[dict[mouthName]] = 0;
                    }
                });

                // blink
                if (dict["Blink"] !== undefined) {
                    influences[dict["Blink"]] = blink ? 1 : 0;
                }

                // mouth
                const mouthName = `mouth_${mouth}`;
                if (dict[mouthName] !== undefined) {
                    influences[dict[mouthName]] = 1;
                }
            }
        });

    });

    const [hasPlayedArrival, setHasPlayedArrival] = useState(false);
    const activeActionRef = useRef(null);

    useEffect(() => {
        if (!isRoom) {
            const timeout = setTimeout(() => {
                setHasPlayedArrival(false);
            }, 0);
            return () => clearTimeout(timeout);
        }
    }, [isRoom]);

    // Timer to mark arrival as finished after 3 seconds of sitting
    useEffect(() => {
        if (isRoom && stage === "revealed" && isSpeaking && !hasPlayedArrival) {
            const timer = setTimeout(() => {
                setHasPlayedArrival(true);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isRoom, stage, isSpeaking, hasPlayedArrival]);

    // Cleanup all animations on unmount
    useEffect(() => {
        return () => {
            if (actions) {
                Object.values(actions).forEach((action) => {
                    action.stop();
                });
            }
        };
    }, [actions]);

    // Listen to animation finished events to return to idle smoothly
    useEffect(() => {
        if (!mixer) return;

        const handleFinished = (e) => {
            const finishedClipName = e.action.getClip().name;
            if (finishedClipName === "Bow" || finishedClipName === "Wave") {
                setAiState((prev) => ({
                    ...prev,
                    animation: "idle",
                }));
            }
        };

        mixer.addEventListener("finished", handleFinished);
        return () => {
            mixer.removeEventListener("finished", handleFinished);
        };
    }, [mixer, setAiState]);

    // =========================
    // PLAY ANIMATIONS
    // =========================

    useEffect(() => {
        if (!actions) return;

        let actionName = "Idle"; // Default global fallback

        if (isRoom) {
            if (stage !== "revealed") {
                // Keep walking active throughout the transition/video
                actionName = "Walk";
            } else {
                // revealed stage in Room
                if (!hasPlayedArrival) {
                    if (isSpeaking) {
                        actionName = "SitStand";
                    } else {
                        actionName = "Idle";
                    }
                } else {
                    // Already arrived, stay sitting clamped
                    actionName = "SitStand";
                }
            }
        } else {
            // In the Hall
            if (aiState.animation === "play_walk_animation") {
                actionName = "Walk";
            } else if (aiState.animation === "play_bow_animation") {
                actionName = "Bow";
            } else if (aiState.animation === "wave") {
                actionName = "Wave";
            } else if (aiState.animation === "sit_stand") {
                actionName = "SitStand";
            }
        }

        // If this animation is already playing, do not reset or restart it (prevents snapping/glitching)
        if (activeActionRef.current === actionName) {
            return;
        }

        const newAction = actions[actionName];
        const oldAction = actions[activeActionRef.current];

        // Smooth crossfade/blend transition
        if (oldAction) {
            oldAction.fadeOut(0.5);
        }

        if (newAction) {
            newAction.reset();
            if (actionName === "SitStand" || actionName === "Bow" || actionName === "Wave") {
                newAction.setLoop(THREE.LoopOnce);
                newAction.clampWhenFinished = true;
            } else {
                newAction.setLoop(THREE.LoopRepeat);
            }
            newAction.fadeIn(0.5);
            newAction.play();
        }

        activeActionRef.current = actionName;

    }, [
        aiState.animation,
        aiState.action,
        isRoom,
        stage,
        isSpeaking,
        hasPlayedArrival,
        actions,
    ]);

    return (
        <group
            ref={group}
            {...props}
        >
            <primitive object={maid} />
        </group>
    );
};