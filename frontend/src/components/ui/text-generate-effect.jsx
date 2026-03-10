"use client";

import { useEffect, useRef, useState } from "react";
import { motion, stagger, useAnimate } from "framer-motion";
import { cn } from "../../lib/utils";

export const TextGenerateEffect = ({
    words,
    className,
    filter = true,
    duration = 0.5,
}) => {
    const [scope, animate] = useAnimate();
    const containerRef = useRef(null);
    const [hasAnimated, setHasAnimated] = useState(false);
    let wordsArray = words.split(" ");

    useEffect(() => {
        if (!containerRef.current) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !hasAnimated) {
                    setHasAnimated(true);
                    animate(
                        "span",
                        {
                            opacity: 1,
                            filter: filter ? "blur(0px)" : "none",
                        },
                        {
                            duration: duration ? duration : 1,
                            delay: stagger(0.15),
                        }
                    );
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, [hasAnimated]);

    const renderWords = () => {
        return (
            <motion.div ref={scope}>
                {wordsArray.map((word, idx) => (
                    <motion.span
                        key={word + idx}
                        className="opacity-0"
                        style={{
                            filter: filter ? "blur(10px)" : "none",
                        }}
                    >
                        {word}{" "}
                    </motion.span>
                ))}
            </motion.div>
        );
    };

    return (
        <div ref={containerRef} className={cn("font-bold", className)}>
            <div className="mt-4">
                <div className="leading-snug tracking-wide">
                    {renderWords()}
                </div>
            </div>
        </div>
    );
};
