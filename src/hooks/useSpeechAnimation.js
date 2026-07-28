import { useEffect } from "react";

export const useSpeechAnimation = (
  speaking,
  setMouth
) => {

  useEffect(() => {

    if (!speaking) return;

    const mouths = [
      "A",
      "E",
      "O",
      "U",
      "M",
    ];

    let i = 0;

    const interval = setInterval(() => {

      setMouth(
        mouths[i % mouths.length]
      );

      i++;

    }, 120);

    return () =>
      clearInterval(interval);

  }, [speaking, setMouth]);
};