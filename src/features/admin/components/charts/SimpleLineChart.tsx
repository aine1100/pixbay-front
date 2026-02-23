"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Point {
    date: string;
    value: number;
}

interface SimpleLineChartProps {
    data: Point[];
    height?: number;
    className?: string;
    stroke?: string;
    fill?: string;
}

const CHART_PADDING = { top: 14, right: 14, bottom: 22, left: 14 };

const formatDateLabel = (rawDate: string) => {
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return rawDate;
    return format(parsed, "MMM d");
};

export function SimpleLineChart({
    data,
    height = 160,
    className,
    stroke = "#111827",
    fill = "rgba(17, 24, 39, 0.08)"
}: SimpleLineChartProps) {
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
        const values = points.map((point) => point.value);
        const minValue = Math.min(...values, 0);
        const maxValue = Math.max(...values, 0);
        const range = maxValue - minValue || 1;

        const xForIndex = (index: number) =>
            CHART_PADDING.left + (index / Math.max(1, points.length - 1)) * innerWidth;
        const yForValue = (value: number) =>
            CHART_PADDING.top + (1 - (value - minValue) / range) * innerHeight;

        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i += 1) {
            const y = CHART_PADDING.top + (i / 4) * innerHeight;
            ctx.beginPath();
            ctx.moveTo(CHART_PADDING.left, y);
            ctx.lineTo(width - CHART_PADDING.right, y);
            ctx.stroke();
        }

        ctx.beginPath();
        points.forEach((point, index) => {
            const x = xForIndex(index);
            const y = yForValue(point.value);
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        // Build area by replaying points so fill follows the line cleanly.
        const areaPath = new Path2D();
        points.forEach((point, index) => {
            const x = xForIndex(index);
            const y = yForValue(point.value);
            if (index === 0) areaPath.moveTo(x, y);
            else areaPath.lineTo(x, y);
        });
        areaPath.lineTo(width - CHART_PADDING.right, height - CHART_PADDING.bottom);
        areaPath.lineTo(CHART_PADDING.left, height - CHART_PADDING.bottom);
        areaPath.closePath();

        ctx.fillStyle = fill;
        ctx.fill(areaPath);

        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        points.forEach((point, index) => {
            const x = xForIndex(index);
            const y = yForValue(point.value);
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        points.forEach((point, index) => {
            const x = xForIndex(index);
            const y = yForValue(point.value);
            ctx.beginPath();
            ctx.fillStyle = "#ffffff";
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });

        if (hoverIndex !== null && hoverIndex >= 0 && hoverIndex < points.length) {
            const hoverPoint = points[hoverIndex];
            const x = xForIndex(hoverIndex);
            const y = yForValue(hoverPoint.value);

            ctx.beginPath();
            ctx.strokeStyle = "rgba(100,116,139,0.45)";
            ctx.lineWidth = 1;
            ctx.moveTo(x, CHART_PADDING.top);
            ctx.lineTo(x, height - CHART_PADDING.bottom);
            ctx.stroke();

            ctx.beginPath();
            ctx.fillStyle = stroke;
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.fillStyle = "#ffffff";
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }, [fill, height, hoverIndex, points, stroke, width]);

    if (!points || points.length === 0) {
        return (
            <div className={cn("h-[160px] flex items-center justify-center text-sm text-slate-400", className)}>
                No data available.
            </div>
        );
    }

    const innerWidth = Math.max(1, width - CHART_PADDING.left - CHART_PADDING.right);
    const hoverX = hoverIndex !== null
        ? CHART_PADDING.left + (hoverIndex / Math.max(1, points.length - 1)) * innerWidth
        : 0;

    const first = points[0];
    const middle = points[Math.floor((points.length - 1) / 2)];
    const last = points[points.length - 1];

    return (
        <div className={cn("w-full", className)}>
            <div
                ref={wrapperRef}
                className="relative h-[160px] rounded-2xl bg-slate-50/60 border border-slate-100"
                onMouseLeave={() => setHoverIndex(null)}
                onMouseMove={(event) => {
                    if (!wrapperRef.current || points.length === 0) return;
                    const bounds = wrapperRef.current.getBoundingClientRect();
                    const x = event.clientX - bounds.left;
                    const normalized = (x - CHART_PADDING.left) / Math.max(1, bounds.width - CHART_PADDING.left - CHART_PADDING.right);
                    const index = Math.round(normalized * Math.max(0, points.length - 1));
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
