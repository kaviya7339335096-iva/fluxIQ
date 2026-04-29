'use client';
import React from 'react';
import { Zap, Cpu, Fingerprint, Pencil, Settings2, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { FeatureCard } from '@/components/ui/grid-feature-cards';

const features = [
	{
		title: 'Skill Demand Mapping',
		icon: Zap,
		description: 'Aggregate and analyze real-world hiring trends to identify the most sought-after industry skills in real-time.',
	},
	{
		title: 'Curriculum Evaluation',
		icon: Cpu,
		description: 'Contrast high-demand skills against current educational programs to identify critical learning gaps.',
	},
	{
		title: 'Trend Forecasting',
		icon: Fingerprint,
		description: 'Predict emerging skill requirements before they become mainstream using historical data patterns.',
	},
	{
		title: 'Industry Insights',
		icon: Pencil,
		description: 'Get deep-dive reports on specific sectors, from tech and engineering to healthcare and creative industries.',
	},
	{
		title: 'Gap Analysis',
		icon: Settings2,
		description: 'Intuitive visualizations that highlight exactly where curriculum updates are needed most urgently.',
	},
	{
		title: 'Data-Driven Growth',
		icon: Sparkles,
		description: 'Empower educational institutions to evolve their offerings based on concrete evidence, not intuition.',
	},
];

export default function DemoOne() {
	return (
		<section id="features" className="py-16 md:py-32 w-full">
			<div className="mx-auto w-full max-w-5xl space-y-8 px-4">
				<AnimatedContainer className="mx-auto max-w-3xl text-center">
					<h2 className="text-3xl font-bold tracking-wide text-balance md:text-4xl lg:text-5xl xl:font-extrabold text-white">
						Data-Powered <span className="text-amber-500">Curriculum Evolution.</span>
					</h2>
					<p className="text-neutral-400 mt-4 text-sm tracking-wide text-balance md:text-base">
						FluxIQ provides the analytical engine needed to ensure that what is taught today matches what the world needs tomorrow.
					</p>
				</AnimatedContainer>

				<AnimatedContainer
					delay={0.4}
					className="grid grid-cols-1 divide-x divide-y divide-dashed divide-white/10 border border-dashed border-white/10 sm:grid-cols-2 md:grid-cols-3"
				>
					{features.map((feature, i) => (
						<FeatureCard key={i} feature={feature} />
					))}
				</AnimatedContainer>
			</div>
		</section>
	);
}

type ViewAnimationProps = {
	delay?: number;
	className?: React.ComponentProps<typeof motion.div>['className'];
	children: React.ReactNode;
};

function AnimatedContainer({ className, delay = 0.1, children }: ViewAnimationProps) {
	const shouldReduceMotion = useReducedMotion();

	if (shouldReduceMotion) {
		return <div className={className}>{children}</div>;
	}

	return (
		<motion.div
			initial={{ filter: 'blur(4px)', translateY: -8, opacity: 0 }}
			whileInView={{ filter: 'blur(0px)', translateY: 0, opacity: 1 }}
			viewport={{ once: true }}
			transition={{ delay, duration: 0.8 }}
			className={className}
		>
			{children}
		</motion.div>
	);
}
