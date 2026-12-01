import { useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { AxisBottom, AxisLeft, AxisRight } from "@visx/axis";
import { localPoint } from "@visx/event";
import { GridColumns, GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { ParentSize } from "@visx/responsive";
import { scaleLinear } from "@visx/scale";
import type { LineState } from "@/types/cpet";
import type { Point } from "@/lib/analysis";
import { extent, roundDownTo, roundUpTo } from "@/lib/analysis";

export interface ScatterChartProps {
  points: Point[];
  points2?: Point[];
  xLabel: string;
  yLabel: string;
  y2Label?: string;
  pointColor: string;
  point2Color?: string;
  point2Filled?: boolean;
  /** px-per-Y-unit = yRatio × px-per-X-unit (visual unit ratio between axes) */
  yRatio?: number;
  roundStep?: number;
  xMaxOverride?: number;
  yMaxOverride?: number;
  yTicks?: number[];
  lines: LineState[];
  onLinesChange: (lines: LineState[]) => void;
  onLinesCommit: (lines: LineState[]) => void;
  breakpointX?: number | null;
  onBreakpointChange?: (x: number | null) => void;
  onBreakpointCommit?: (x: number | null) => void;
  window?: { x1: number; x2: number } | null;
  onWindowChange?: (w: { x1: number; x2: number }) => void;
  onWindowCommit?: (w: { x1: number; x2: number }) => void;
  height?: number;
  lineColor?: string;
}

const MARGIN = { top: 12, right: 44, bottom: 38, left: 52 };
const HIT_RADIUS = 10;

type DragTarget =
  | { kind: "endpoint"; lineIndex: number; end: 0 | 1 }
  | { kind: "body"; lineIndex: number; lastY: number }
  | { kind: "breakpoint" }
  | { kind: "win-edge"; edge: 0 | 1 }
  | { kind: "win-move"; lastX: number }
  | { kind: "brush"; anchorX: number };

const dist = (x1: number, y1: number, x2: number, y2: number) =>
  Math.hypot(x1 - x2, y1 - y2);

/** Screen-space distance from point to segment. */
function pointToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return dist(px, py, x1, y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return dist(px, py, x1 + t * dx, y1 + t * dy);
}

export function ScatterChart(props: ScatterChartProps) {
  return (
    <ParentSize
      className="w-full"
      parentSizeStyles={{ height: props.height ?? 300 }}
    >
      {({ width }) => (
        <ScatterChartInner {...props} width={Math.max(width, 280)} />
      )}
    </ParentSize>
  );
}

function ScatterChartInner(
  props: ScatterChartProps & { width: number },
) {
  const {
    points,
    points2,
    xLabel,
    yLabel,
    y2Label,
    pointColor,
    point2Color = "#2563eb",
    point2Filled = true,
    yRatio,
    roundStep,
    xMaxOverride,
    yMaxOverride,
    yTicks,
    lines,
    onLinesChange,
    onLinesCommit,
    breakpointX,
    onBreakpointChange,
    onBreakpointCommit,
    window: windowProp,
    onWindowChange,
    onWindowCommit,
    height = 300,
    lineColor = "#dc2626",
  } = props;

  const editableWindow = windowProp != null && onWindowChange != null;

  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<DragTarget | null>(null);
  const [, setTick] = useState(0);
  const rerender = () => setTick((n) => n + 1);

  const innerW = props.width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;

  const { xScale, yScale, xDomain, yDomain } = useMemo(() => {
    const [xMinRaw, xMaxRaw] = extent(points.length ? points : [{ x: 0, y: 0 }], "x");
    const allY = [...points, ...(points2 ?? [])];
    const [yMinRaw, yMaxRaw] = extent(allY.length ? allY : [{ x: 0, y: 0 }], "y");
    const step = roundStep ?? 0;
    const xMin = step > 0 ? roundDownTo(xMinRaw, step) : Math.min(0, xMinRaw);
    const xMax = xMaxOverride ?? (step > 0 ? roundUpTo(xMaxRaw, step) : xMaxRaw);
    let yMin = step > 0 ? roundDownTo(Math.min(0, yMinRaw), step) : Math.min(0, yMinRaw);
    let yMax = step > 0 ? roundUpTo(yMaxRaw, step) : yMaxRaw;
    if (yMaxOverride !== undefined) yMax = Math.max(yMaxOverride, yMaxRaw);
    if (yRatio && yRatio > 0) {
      // expand yMax so that px-per-Y-unit = yRatio * px-per-X-unit
      const pxPerX = innerW / (xMax - xMin);
      const neededYMax = yMin + innerH / (yRatio * pxPerX);
      if (neededYMax > yMax) yMax = neededYMax;
    }
    const xScale = scaleLinear({ domain: [xMin, xMax], range: [0, innerW] });
    const yScale = scaleLinear({ domain: [yMin, yMax], range: [innerH, 0] });
    return { xScale, yScale, xDomain: [xMin, xMax] as [number, number], yDomain: [yMin, yMax] as [number, number] };
  }, [points, points2, roundStep, xMaxOverride, yMaxOverride, yRatio, innerW, innerH]);

  const toData = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0, px: 0, py: 0 };
    const p = localPoint(svg, e.nativeEvent);
    const px0 = p?.x ?? 0;
    const py0 = p?.y ?? 0;
    return {
      x: xScale.invert(px0 - MARGIN.left),
      y: yScale.invert(py0 - MARGIN.top),
      px: px0 - MARGIN.left,
      py: py0 - MARGIN.top,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture(e.pointerId);
    const { x, y, px, py } = toData(e);
    // endpoints first
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const e1 = { px: xScale(l.x1), py: yScale(l.y1) };
      const e2 = { px: xScale(l.x2), py: yScale(l.y2) };
      if (dist(px, py, e1.px, e1.py) <= HIT_RADIUS) {
        dragRef.current = { kind: "endpoint", lineIndex: i, end: 0 };
        rerender();
        return;
      }
      if (dist(px, py, e2.px, e2.py) <= HIT_RADIUS) {
        dragRef.current = { kind: "endpoint", lineIndex: i, end: 1 };
        rerender();
        return;
      }
    }
    // line bodies (vertical translation)
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (
        pointToSegment(px, py, xScale(l.x1), yScale(l.y1), xScale(l.x2), yScale(l.y2)) <=
        HIT_RADIUS
      ) {
        dragRef.current = { kind: "body", lineIndex: i, lastY: y };
        rerender();
        return;
      }
    }
    // breakpoint line
    if (breakpointX !== null && breakpointX !== undefined && onBreakpointChange) {
      if (Math.abs(px - xScale(breakpointX)) <= HIT_RADIUS) {
        dragRef.current = { kind: "breakpoint" };
        rerender();
        return;
      }
    }
    // editable fit window: edges, body move, otherwise start a new brush
    if (editableWindow && windowProp && onWindowChange) {
      const w1 = xScale(windowProp.x1);
      const w2 = xScale(windowProp.x2);
      if (Math.abs(px - w1) <= HIT_RADIUS) {
        dragRef.current = { kind: "win-edge", edge: 0 };
        rerender();
        return;
      }
      if (Math.abs(px - w2) <= HIT_RADIUS) {
        dragRef.current = { kind: "win-edge", edge: 1 };
        rerender();
        return;
      }
      if (px > w1 && px < w2) {
        dragRef.current = { kind: "win-move", lastX: x };
        rerender();
        return;
      }
      dragRef.current = { kind: "brush", anchorX: x };
      onWindowChange({ x1: x, x2: x });
      rerender();
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { x, y } = toData(e);
    if (drag.kind === "endpoint") {
      const next = lines.map((l, i) => {
        if (i !== drag.lineIndex) return l;
        return drag.end === 0 ? { ...l, x1: x, y1: y } : { ...l, x2: x, y2: y };
      });
      onLinesChange(next);
    } else if (drag.kind === "body") {
      const dy = y - drag.lastY;
      const next = lines.map((l, i) =>
        i === drag.lineIndex ? { ...l, y1: l.y1 + dy, y2: l.y2 + dy } : l,
      );
      drag.lastY = y;
      onLinesChange(next);
    } else if (drag.kind === "breakpoint") {
      onBreakpointChange?.(x);
    } else if (drag.kind === "win-edge" && windowProp && onWindowChange) {
      const gap = (xDomain[1] - xDomain[0]) * 0.01;
      const w = { ...windowProp };
      if (drag.edge === 0) w.x1 = Math.min(Math.max(x, xDomain[0]), w.x2 - gap);
      else w.x2 = Math.max(Math.min(x, xDomain[1]), w.x1 + gap);
      onWindowChange(w);
    } else if (drag.kind === "win-move" && windowProp && onWindowChange) {
      const range = windowProp.x2 - windowProp.x1;
      let x1 = windowProp.x1 + (x - drag.lastX);
      x1 = Math.min(Math.max(x1, xDomain[0]), xDomain[1] - range);
      onWindowChange({ x1, x2: x1 + range });
      drag.lastX = x;
    } else if (drag.kind === "brush" && onWindowChange) {
      const x1 = Math.min(drag.anchorX, x);
      const x2 = Math.max(drag.anchorX, x);
      onWindowChange({
        x1: Math.max(x1, xDomain[0]),
        x2: Math.min(x2, xDomain[1]),
      });
    }
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (drag?.kind === "breakpoint") onBreakpointCommit?.(breakpointX ?? null);
    else if (drag && (drag.kind === "win-edge" || drag.kind === "win-move" || drag.kind === "brush"))
      onWindowCommit?.(windowProp ?? { x1: 0, x2: 0 });
    else if (drag) onLinesCommit(lines);
    dragRef.current = null;
    rerender();
  };

  const handleKeyDown = (
    e: ReactKeyboardEvent<SVGCircleElement>,
    lineIndex: number,
    end: 0 | 1,
  ) => {
    const [xMin, xMax] = xDomain;
    const [yMin, yMax] = yDomain;
    const sx = (xMax - xMin) / 200;
    const sy = (yMax - yMin) / 200;
    const l = lines[lineIndex];
    let next: LineState = l;
    const translate = e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown");
    if (e.key === "ArrowLeft") next = { ...l, [end === 0 ? "x1" : "x2"]: (end === 0 ? l.x1 : l.x2) - sx };
    else if (e.key === "ArrowRight") next = { ...l, [end === 0 ? "x1" : "x2"]: (end === 0 ? l.x1 : l.x2) + sx };
    else if (e.key === "ArrowUp") next = translate ? { ...l, y1: l.y1 + sy, y2: l.y2 + sy } : { ...l, [end === 0 ? "y1" : "y2"]: (end === 0 ? l.y1 : l.y2) + sy };
    else if (e.key === "ArrowDown") next = translate ? { ...l, y1: l.y1 - sy, y2: l.y2 - sy } : { ...l, [end === 0 ? "y1" : "y2"]: (end === 0 ? l.y1 : l.y2) - sy };
    else return;
    e.preventDefault();
    const updated = lines.map((li, i) => (i === lineIndex ? next : li));
    onLinesChange(updated);
    onLinesCommit(updated);
  };

  const dragging = dragRef.current !== null;

  return (
    <svg
      ref={svgRef}
      width={props.width}
      height={height}
      role="img"
      style={{ cursor: dragging ? "grabbing" : "default", touchAction: "none" }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <Group left={MARGIN.left} top={MARGIN.top}>
        <GridRows scale={yScale} width={innerW} stroke="var(--border)" strokeOpacity={0.5} />
        <GridColumns scale={xScale} height={innerH} stroke="var(--border)" strokeOpacity={0.5} />
        <AxisBottom
          top={innerH}
          scale={xScale}
          label={xLabel}
          numTicks={6}
          labelProps={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          tickLabelProps={{ fill: "var(--muted-foreground)", fontSize: 10 }}
        />
        <AxisLeft
          scale={yScale}
          label={yLabel}
          numTicks={yTicks ? yTicks.length : 6}
          tickValues={yTicks}
          labelProps={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          tickLabelProps={{ fill: "var(--muted-foreground)", fontSize: 10 }}
        />
        {y2Label && (
          <AxisRight
            scale={yScale}
            label={y2Label}
            numTicks={6}
            labelProps={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickLabelProps={{ fill: point2Color, fontSize: 10 }}
          />
        )}
        {editableWindow && windowProp && (
          <>
            {/* brush overlay: click-drag on empty plot starts a new selection */}
            <rect
              x={0}
              y={0}
              width={innerW}
              height={innerH}
              fill="transparent"
              style={{ cursor: "crosshair" }}
            />
            {/* selection: pale emerald, move cursor, all-arrow badge on hover */}
            <g className="group/sel">
              <rect
                x={xScale(windowProp.x1)}
                y={0}
                width={Math.max(xScale(windowProp.x2) - xScale(windowProp.x1), 0)}
                height={innerH}
                fill="#a7f3d0"
                fillOpacity={0.5}
                stroke="#10b981"
                strokeOpacity={0.8}
                strokeWidth={2}
                style={{ cursor: "move" }}
              />
              <g
                className="opacity-0 transition-opacity group-hover/sel:opacity-100"
                pointerEvents="none"
              >
                <circle
                  cx={(xScale(windowProp.x1) + xScale(windowProp.x2)) / 2}
                  cy={innerH / 2}
                  r={10}
                  fill="var(--background)"
                  stroke="#10b981"
                />
                <text
                  x={(xScale(windowProp.x1) + xScale(windowProp.x2)) / 2}
                  y={innerH / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={12}
                  fill="#10b981"
                >
                  ✥
                </text>
              </g>
            </g>
            {[windowProp.x1, windowProp.x2].map((wx, edge) => (
              <g key={edge} className="group/grip">
                <line
                  x1={xScale(wx)}
                  x2={xScale(wx)}
                  y1={0}
                  y2={innerH}
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeOpacity={0.8}
                  pointerEvents="none"
                />
                <g transform={`translate(${xScale(wx)}, ${innerH / 2})`}>
                  <rect
                    x={-4.5}
                    y={-10}
                    width={9}
                    height={20}
                    rx={2}
                    fill="#f2f2f2"
                    stroke="#999999"
                    strokeWidth={1}
                    style={{ cursor: "ew-resize", outline: "none" }}
                  />
                  <line x1={-1.5} y1={-6} x2={-1.5} y2={6} stroke="#999999" strokeWidth={1} pointerEvents="none" />
                  <line x1={1.5} y1={-6} x2={1.5} y2={6} stroke="#999999" strokeWidth={1} pointerEvents="none" />
                  <g
                    className="opacity-0 transition-opacity group-hover/grip:opacity-100"
                    pointerEvents="none"
                  >
                    <circle cx={0} cy={-24} r={10} fill="var(--background)" stroke="#10b981" />
                    <text
                      x={0}
                      y={-24}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={12}
                      fill="#10b981"
                    >
                      ↔
                    </text>
                  </g>
                </g>
              </g>
            ))}
          </>
        )}
        {!editableWindow && windowProp && (
          <>
            <line
              x1={xScale(windowProp.x1)}
              x2={xScale(windowProp.x1)}
              y1={0}
              y2={innerH}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
            />
            <line
              x1={xScale(windowProp.x2)}
              x2={xScale(windowProp.x2)}
              y1={0}
              y2={innerH}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
            />
          </>
        )}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={xScale(p.x)}
            cy={yScale(p.y)}
            r={3}
            fill="none"
            stroke={pointColor}
            strokeWidth={1.5}
          />
        ))}
        {points2?.map((p, i) => (
          <circle
            key={i}
            cx={xScale(p.x)}
            cy={yScale(p.y)}
            r={3}
            fill={point2Filled ? point2Color : "none"}
            stroke={point2Color}
            strokeWidth={1.5}
          />
        ))}
        {lines.map((l, i) => {
          const midX = (xScale(l.x1) + xScale(l.x2)) / 2;
          const midY = (yScale(l.y1) + yScale(l.y2)) / 2;
          return (
          <g key={i} className="group/line">
            <line
              x1={xScale(l.x1)}
              y1={yScale(l.y1)}
              x2={xScale(l.x2)}
              y2={yScale(l.y2)}
              stroke={lineColor}
              strokeWidth={2}
              pointerEvents="none"
            />
            <line
              x1={xScale(l.x1)}
              y1={yScale(l.y1)}
              x2={xScale(l.x2)}
              y2={yScale(l.y2)}
              stroke="transparent"
              strokeWidth={14}
              pointerEvents="stroke"
              style={{ cursor: "ns-resize" }}
            />
            <g
              className="opacity-0 transition-opacity group-hover/line:opacity-100"
              pointerEvents="none"
            >
              <circle cx={midX} cy={midY} r={10} fill="var(--background)" stroke={lineColor} />
              <text
                x={midX}
                y={midY}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12}
                fill={lineColor}
              >
                ↔
              </text>
            </g>
            {([0, 1] as const).map((end) => {
              const ex = end === 0 ? l.x1 : l.x2;
              const ey = end === 0 ? l.y1 : l.y2;
              return (
                <circle
                  key={end}
                  cx={xScale(ex)}
                  cy={yScale(ey)}
                  r={HIT_RADIUS}
                  fill="transparent"
                  stroke={lineColor}
                  strokeWidth={dragRef.current?.kind === "endpoint" && dragRef.current.lineIndex === i && dragRef.current.end === end ? 2 : 0}
                  style={{ cursor: "move", outline: "none" }}
                  tabIndex={0}
                  role="slider"
                  aria-label={`line ${i + 1} endpoint ${end + 1}`}
                  onKeyDown={(e) => handleKeyDown(e, i, end)}
                >
                  <circle r={4} fill={lineColor} pointerEvents="none" />
                </circle>
              );
            })}
          </g>
          );
        })}
        {breakpointX !== null && breakpointX !== undefined && (
          <g className="group/bp">
            <line
              x1={xScale(breakpointX)}
              x2={xScale(breakpointX)}
              y1={0}
              y2={innerH}
              stroke="#7c3aed"
              strokeWidth={2}
              strokeDasharray="6 4"
              pointerEvents="none"
            />
            <rect
              x={xScale(breakpointX) - 6}
              y={0}
              width={12}
              height={innerH}
              fill="transparent"
              role="slider"
              tabIndex={0}
              aria-label="Drag to adjust breakpoint"
              aria-valuemin={xDomain[0]}
              aria-valuemax={xDomain[1]}
              aria-valuenow={breakpointX}
              style={{ cursor: "ew-resize", outline: "none" }}
              onKeyDown={(e) => {
                const step = (xDomain[1] - xDomain[0]) / 200;
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const next = breakpointX + (e.key === "ArrowRight" ? step : -step);
                  onBreakpointChange?.(next);
                  onBreakpointCommit?.(next);
                }
              }}
            />
            <g
              className="opacity-0 transition-opacity group-hover/bp:opacity-100"
              pointerEvents="none"
            >
              <circle cx={xScale(breakpointX)} cy={innerH / 2} r={10} fill="var(--background)" stroke="#7c3aed" />
              <text
                x={xScale(breakpointX)}
                y={innerH / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12}
                fill="#7c3aed"
              >
                ↔
              </text>
            </g>
          </g>
        )}
      </Group>
    </svg>
  );
}
