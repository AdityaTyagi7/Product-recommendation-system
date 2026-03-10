"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

export const ThreeDMarquee = ({ images, className }) => {
    // Split images into 4 columns for the grid effect
    const columns = [
        images.slice(0, 3),
        images.slice(2, 5),
        images.slice(1, 4),
        [...images].reverse().slice(0, 3),
    ];

    return (
        <div
            className={cn(
                "relative flex h-[800px] w-full flex-col items-center justify-center overflow-hidden bg-[#EEEEEE]",
                className
            )}
        >
            {/* Background Grid Lines - Teal for light mode */}
            <div className="absolute inset-0 z-0">
                <GridLineHorizontal className="top-1/4" />
                <GridLineHorizontal className="top-1/2" />
                <GridLineHorizontal className="top-3/4" />
                <GridLineVertical className="left-1/4" />
                <GridLineVertical className="left-1/2" />
                <GridLineVertical className="left-3/4" />
            </div>

            <div
                className="relative flex w-full h-full items-center justify-center overflow-hidden"
                style={{
                    perspective: "1200px",
                }}
            >
                <div
                    className="flex gap-8 px-4"
                    style={{
                        transform: "rotateX(25deg) rotateZ(-15deg) translateY(-10%)",
                        transformStyle: "preserve-3d",
                    }}
                >
                    {columns.map((colImages, colIdx) => (
                        <div key={colIdx} className="flex flex-col gap-8">
                            <motion.div
                                animate={{
                                    y: colIdx % 2 === 0 ? ["0%", "-50%"] : ["-50%", "0%"],
                                }}
                                transition={{
                                    duration: 25 + colIdx * 5,
                                    repeat: Infinity,
                                    ease: "linear",
                                }}
                                className="flex flex-col gap-8"
                            >
                                {[...colImages, ...colImages, ...colImages].map((image, imgIdx) => (
                                    <Card key={`${colIdx}-${imgIdx}`} image={image} />
                                ))}
                            </motion.div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Overlays for depth - matching hero #EEEEEE */}
            <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#EEEEEE] via-transparent to-[#EEEEEE]" />
            <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#EEEEEE] via-transparent to-[#EEEEEE]" />

            {/* Horizontal Scan Lines - subtle light mode version */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_19px,#00ADB508_20px)] bg-[size:100%_20px] opacity-10"></div>
        </div>
    );
};

const Card = ({ image }) => {
    return (
        <div className="group relative h-64 w-80 flex-shrink-0 overflow-hidden rounded-2xl border border-black/5 bg-white/60 shadow-[0_20px_50px_rgba(0,0,0,0.05)] backdrop-blur-md transition-all duration-500 hover:scale-105 hover:border-[#00ADB5]/30 hover:shadow-[0_45px_100px_rgba(0,173,181,0.1)]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#00ADB5]/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="relative flex h-full w-full items-center justify-center p-8">
                <img
                    src={image}
                    alt="Product Showcase"
                    className="h-full w-full object-contain mix-blend-multiply opacity-70 grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110"
                />
            </div>
            {/* Decorative corners - teal */}
            <div className="absolute top-3 right-3 h-[1px] w-4 bg-[#00ADB5]/20" />
            <div className="absolute top-3 right-3 h-4 w-[1px] bg-[#00ADB5]/20" />
        </div>
    );
};

export const GridLineHorizontal = ({ className, offset }) => {
    return (
        <div
            className={cn(
                "absolute left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00ADB5]/10 to-transparent",
                className
            )}
            style={{
                top: offset,
            }}
        />
    );
};

export const GridLineVertical = ({ className, offset }) => {
    return (
        <div
            className={cn(
                "absolute top-0 h-full w-[1px] bg-gradient-to-b from-transparent via-[#00ADB5]/10 to-transparent",
                className
            )}
            style={{
                left: offset,
            }}
        />
    );
};
