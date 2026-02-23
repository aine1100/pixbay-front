"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface BarPoint {
    date: string;
    value: number;
}

interface SimpleBarChartProps {
    data: BarPoint[];
    height?: number;
    className?: string;
    color?: string;
}

const CHART_PADDING = { top: 14, right: 14, bottom: 24, left: 14 };

const formatDateLabel = (rawDate: string) => {
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return rawDate;
    return format(parsed, "MMM d");
};

export function SimpleBarChart({
    data,
    height = 140,
    className,
    color = "#2563eb"
}: SimpleBarChartProps) {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [width, setWidth] = useState(0);
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const points = useMemo(
        () =>
            (data || []).map((point) => ({
                date: point.date,
                value: Number(point.value || 0)
            })),
        [data]
    );

    useEffect(() => {
        if (!wrapperRef.current) return;

        const element = wrapperRef.current;
        const resize = () => setWidth(element.clientWidth);
        resize();

        const observer = new ResizeObserver(resize);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!canvasRef.current || width <= 0 || points.length === 0) return;

        const canvas = canvasRef.current;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const innerWidth = Math.max(1, width - CHART_PADDING.left - CHART_PADDING.right);
        const innerHeight = Math.max(1, height - CHART_PADDING.top - CHART_PADDING.bottom);
        const maxValue = Math.max(1, ...points.map((point) => point.value));
        const slotWidth = innerWidth / points.length;
        const barWidth = Math.max(4, Math.min(28, slotWidth * 0.65));

        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i += 1) {
            const y = CHART_PADDING.top + (i / 4) * innerHeight;
            ctx.beginPath();
            ctx.moveTo(CHART_PADDING.left, y);
            ctx.lineTo(width - CHART_PADDING.right, y);
            ctx.stroke();
        }

        points.forEach((point, index) => {
            const normalizedHeight = (point.value / maxValue) * innerHeight;
            const barHeight = Math.max(3, normalizedHeight);
            const x = CHART_PADDING.left + index * slotWidth + (slotWidth - barWidth) / 2;
            const y = height - CHART_PADDING.bottom - barHeight;

            const isHovered = hoverIndex === index;
            ctx.fillStyle = isHovered ? color : "rgba(37,99,235,0.35)";
            ctx.fillRect(x, y, barWidth, barHeight);
        });
    }, [color, height, hoverIndex, points, width]);

    if (!points || points.length === 0) {
        return (
            <div className={cn("h-[140px] flex items-center justify-center text-sm text-slate-400", className)}>
                No data available.
            </div>
        );
    }

    const innerWidth = Math.max(1, width - CHART_PADDING.left - CHART_PADDING.right);
    const slotWidth = points.length > 0 ? innerWidth / points.length : 0;
    const hoverX = hoverIndex !== null ? CHART_PADDING.left + hoverIndex * slotWidth + slotWidth / 2 : 0;

    const first = points[0];
    const middle = points[Math.floor((points.length - 1) / 2)];
    const last = points[points.length - 1];

    return (
        <div className={cn("w-full", className)}>
            <div
                ref={wrapperRef}
                className="relative h-[140px] rounded-2xl bg-slate-50/60 border border-slate-100"
                onMouseLeave={() => setHoverIndex(null)}
                onMouseMove={(event) => {
                    if (!wrapperRef.current || points.length === 0) return;
                    const bounds = wrapperRef.current.getBoundingClientRect();
                    const x = event.clientX - bounds.left;
                    const normalized = (x - CHART_PADDING.left) / Math.max(1, bounds.width - CHART_PADDING.left - CHART_PADDING.right);
                    const index = Math.floor(normalized * points.length);
                    const clamped = Math.max(0, Math.min(points.length - 1, index));
                    setHoverIndex(clamped);
                }}
            >
                <canvas ref={canvasRef} className="absolute inset-0 rounded-2xl" />
                {hoverIndex !== null && points[hoverIndex] && (
                    <div
                        className="pointer-events-none absolute -top-10 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm"
                        style={{ left: `${hoverX}px` }}
                    >
                        {formatDateLabel(points[hoverIndex].date)}: {Number(points[hoverIndex].value).toLocaleString()}
                    </div>
                )}
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span>{formatDateLabel(first.date)}</span>
                <span>{formatDateLabel(middle.date)}</span>
                <span>{formatDateLabel(last.date)}</span>
            </div>
        </div>
    );
}
