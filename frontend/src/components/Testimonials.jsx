'use client';

import React from 'react';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { Marquee } from './ui/marquee';

export function Highlight({
    children,
    className,
}) {
    return (
        <span
            className={cn(
                'bg-[#00ADB5]/10 p-1 py-0.5 font-bold text-[#00ADB5]',
                className,
            )}
        >
            {children}
        </span>
    );
}

export function TestimonialCard({
    description,
    name,
    img,
    role,
    className,
    ...props
}) {
    return (
        <div
            className={cn(
                'mb-4 flex w-full cursor-pointer break-inside-avoid flex-col items-center justify-between gap-6 rounded-xl p-6',
                // theme styles
                'border border-black/5 bg-white/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-md',
                // hover effect
                'transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(0,173,181,0.08)] hover:border-[#00ADB5]/20',
                className,
            )}
            {...props}
        >
            <div className="text-[#222831]/80 text-sm font-normal select-none leading-relaxed">
                {description}
                <div className="flex flex-row py-2">
                    {Array(5).fill(0).map((_, i) => (
                        <Star key={i} className="size-4 fill-[#00ADB5] text-[#00ADB5]" />
                    ))}
                </div>
            </div>

            <div className="flex w-full items-center justify-start gap-4 select-none pt-4 border-t border-black/5">
                <img
                    width={40}
                    height={40}
                    src={img || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`}
                    alt={name}
                    className="size-10 rounded-full ring-2 ring-[#00ADB5]/10 ring-offset-2"
                />

                <div className="min-w-0">
                    <p className="text-[#222831] font-bold truncate">{name}</p>
                    <p className="text-slate-500 text-xs font-medium truncate">{role}</p>
                </div>
            </div>
        </div>
    );
}

const testimonials = [
    {
        name: 'Arjun Mehta',
        role: 'Tech Enthusiast @arjdev',
        description: (
            <p>
                The Gemini-powered recommendations are scary accurate.
                <Highlight>
                    It found exactly what I was looking for based on just a few of my recent searches.
                </Highlight>{' '}
                Truly a next-gen shopping experience.
            </p>
        ),
    },
    {
        name: 'Sara Lin',
        role: 'Product Designer @sara.codes',
        description: (
            <p>
                I love how the dashboard tracks my preferences over time.
                <Highlight>
                    The personalized 'AI Picks' section has introduced me to some of my favorite brands.
                </Highlight>{' '}
                The UI is clean and super intuitive.
            </p>
        ),
    },
    {
        name: 'Devon Carter',
        role: 'E-commerce Manager @devninja',
        description: (
            <p>
                Implementing this recommendation engine was a breeze.
                <Highlight>
                    Our customer engagement metrics shot up by 40% in the first month.
                </Highlight>{' '}
                The AI reasoning helps users understand why they'd like a product.
            </p>
        ),
    },
    {
        name: 'Priya Shah',
        role: 'Software Engineer @priyacodes',
        description: (
            <p>
                The 'Smart Search' and 3D preview features are incredible.
                <Highlight>
                    It feels like every part of the site is tailored just for me.
                </Highlight>{' '}
                No more digging through irrelevant search results.
            </p>
        ),
    },
    {
        name: 'Leo Martin',
        role: 'Startup Founder @leobuilds',
        description: (
            <p>
                Found a trending item via the AI picks, checkout was seamless.
                <Highlight>
                    The recommendation quality is significantly better than other platforms I've used.
                </Highlight>{' '}
                This is the future of retail.
            </p>
        ),
    },
    {
        name: 'James Wilson',
        role: 'Digital Nomad @jwilson',
        description: (
            <p>
                Finally an e-commerce platform that doesn't feel cluttered.
                <Highlight>
                    The AI suggestions act like a personal shopper who actually knows me.
                </Highlight>{' '}
                I've saved so much time searching for winter gear.
            </p>
        ),
    },
    {
        name: 'Elena Rodriguez',
        role: 'UX Researcher @elena_ux',
        description: (
            <p>
                The accessibility and responsiveness are top-notch.
                <Highlight>
                    The 3D Grid Marquee makes product discovery visually stunning.
                </Highlight>{' '}
                It's rare to see aesthetics and performance coexist so well.
            </p>
        ),
    },
    {
        name: 'Michael Chen',
        role: 'Growth Lead @mchen_growth',
        description: (
            <p>
                Our average order value increased by 25% after integration.
                <Highlight>
                    The data-driven insights are a goldmine for understanding user intent.
                </Highlight>{' '}
                Best-in-class recommendation engine, hands down.
            </p>
        ),
    },
];

export default function Testimonials() {
    return (
        <section className="relative w-full py-24 overflow-hidden bg-[#EEEEEE]/30">
            {/* Decorative elements */}
            <div className="absolute top-20 -left-20 z-10 h-96 w-96 rounded-full bg-[#00ADB5]/5 blur-[120px]" />
            <div className="absolute -right-20 bottom-20 z-10 h-96 w-96 rounded-full bg-[#00ADB5]/5 blur-[120px]" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <p className="text-sm font-semibold uppercase tracking-widest text-[#00ADB5] mb-4">
                        Testimonials
                    </p>
                    <h2 className="text-4xl md:text-5xl font-bold text-[#222831] mb-6 tracking-tight">
                        What Our Users Are Saying
                    </h2>
                    <p className="text-slate-600 mx-auto max-w-2xl text-lg md:text-xl leading-relaxed">
                        Don't just take our word for it. Here's what{' '}
                        <span className="bg-gradient-to-r from-[#00ADB5] to-[#33BDC4] bg-clip-text text-transparent font-bold">
                            real users
                        </span>{' '}
                        are saying about our{' '}
                        <span className="font-semibold text-[#00ADB5]">AI-powered</span> experiences.
                    </p>
                </motion.div>

                <div className="relative mt-12 max-h-[800px] overflow-hidden rounded-3xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array(3)
                            .fill(0)
                            .map((_, i) => (
                                <Marquee
                                    vertical
                                    key={i}
                                    className={cn("hidden md:flex", {
                                        'md:flex': i < 2,
                                        'lg:flex': i < 3,
                                    })}
                                    duration={i === 0 ? "50s" : i === 1 ? "40s" : "60s"}
                                    reverse={i === 1}
                                >
                                    {/* Shuffle or just slice to create variety */}
                                    {[...testimonials, ...testimonials].slice(i * 3, (i + 1) * 3 + 2).map((card, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            viewport={{ once: true }}
                                            transition={{
                                                delay: Math.random() * 0.5,
                                                duration: 1,
                                            }}
                                        >
                                            <TestimonialCard {...card} />
                                        </motion.div>
                                    ))}
                                </Marquee>
                            ))}

                        {/* Mobile view - single vertical marquee */}
                        <div className="md:hidden">
                            <Marquee vertical className="[--duration:40s]">
                                {testimonials.map((card, idx) => (
                                    <TestimonialCard key={idx} {...card} />
                                ))}
                            </Marquee>
                        </div>
                    </div>

                    {/* Fades */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full bg-gradient-to-t from-[#EEEEEE] to-transparent z-30"></div>
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-40 w-full bg-gradient-to-b from-[#EEEEEE] to-transparent z-30"></div>
                </div>
            </div>
        </section>
    );
}
