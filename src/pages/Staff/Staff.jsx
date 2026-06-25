"use client";

import {
    useFBX,
    useAnimations,
} from "@react-three/drei";

import {
    useEffect,
    useRef,
    useState,
} from "react";


import { useButler } from "../../context/ButlerContext.jsx";

export const Staff = (props) => {

    const group = useRef();

    const { aiState } = useButler();

    // =========================
    // LOAD MODEL
    // =========================

    const maid = useFBX(
        "/models/maid/rp_carla_rigged_001_yup_a.fbx"
    );

    // =========================
    // LOAD ANIMATIONS
    // =========================

    const idle = useFBX(
        "/animations/Idle.fbx"
    );

    const bow = useFBX(
        "/animations/bow.fbx"
    );

    const walk = useFBX(
        "/animations/Walking.fbx"
    );

    const wave = useFBX(
        "/animations/Waving.fbx"
    );

    // =========================
    // RENAME ANIMATIONS
    // =========================

    idle.animations[0].name = "Idle";

    bow.animations[0].name = "Bow";

    walk.animations[0].name = "Walk";

    wave.animations[0].name = "Wave";

    // =========================
    // COMBINE ALL
    // =========================

    const { actions } = useAnimations(
        [
            idle.animations[0],
            bow.animations[0],
            walk.animations[0],
            wave.animations[0],
        ],
        group
    );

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

    const visemes = [
        "A",
        "E",
        "O",
        "U",
        "M",
    ];

    const [mouth, setMouth] =
        useState("M");

    useEffect(() => {

        if (!aiState.message) return;

        let i = 0;

        const interval = setInterval(() => {

            setMouth(
                visemes[i % visemes.length]
            );

            i++;

        }, 120);

        setTimeout(() => {

            clearInterval(interval);

            setMouth("M");

        }, 4000);

    }, [aiState.message]);

    // =========================
    // FACE ANIMATION
    // =========================

    useEffect(() => {

        maid.traverse((child) => {

            if (
                child.isMesh &&
                child.morphTargetDictionary
            ) {

                const dict =
                    child.morphTargetDictionary;

                const influences =
                    child.morphTargetInfluences;

                Object.keys(dict).forEach(
                    (key) => {

                        influences[
                            dict[key]
                        ] = 0;

                    }
                );

                // blink

                if (
                    blink &&
                    dict["Blink"] !== undefined
                ) {

                    influences[
                        dict["Blink"]
                    ] = 1;

                }

                // mouth

                const mouthName =
                    `mouth_${mouth}`;

                if (
                    dict[mouthName] !==
                    undefined
                ) {

                    influences[
                        dict[mouthName]
                    ] = 1;

                }
            }
        });

    }, [
        blink,
        mouth,
        maid,
    ]);

    // =========================
    // PLAY ANIMATIONS
    // =========================

    useEffect(() => {

        if (!actions) return;

        Object.values(actions).forEach(
            (action) => action.stop()
        );

        // default
        actions["Idle"]?.play();

        // AI animations

        if (
            aiState.animation ===
            "play_bow_animation"
        ) {

            actions["Bow"]
                ?.reset()
                .fadeIn(0.5)
                .play();
        }

        if (
            aiState.animation ===
            "play_walk_animation"
        ) {

            actions["Walk"]
                ?.reset()
                .fadeIn(0.5)
                .play();
        }

        if (
            aiState.animation ===
            "wave"
        ) {

            actions["Wave"]
                ?.reset()
                .fadeIn(0.5)
                .play();
        }

    }, [
        aiState.animation,
        actions,
    ]);

    // =========================
    // MODEL SHADOWS
    // =========================

    maid.traverse((child) => {

        if (child.isMesh) {

            child.castShadow = true;

            child.receiveShadow = true;
        }
    });

    return (
        <group
            ref={group}
            {...props}
        >
            <primitive object={maid} />
        </group>
    );
};