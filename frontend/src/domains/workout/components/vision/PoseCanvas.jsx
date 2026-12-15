/**
 * frontend/src/components/vision/PoseCanvas.jsx
 * Canvas 2D overlay:
 * 1. Full-body skeleton lines + keypoint dots
 * 2. Live joint angle badge / trunk-tilt axis at the measured segment
 * 3. No-pose silhouette guide
 */

import { useEffect, useRef, useCallback } from 'react';
import { drawMuscles } from './lib/muscle-overlay.js';

const SKELETON_CONNECTIONS = [
  [11, 12], // shoulders
  [11, 13], [13, 15], // left arm
  [12, 14], [14, 16], // right arm
  [11, 23], [12, 24], // torso sides
  [23, 24], // hips
  [23, 25], [25, 27], // left leg
  [24, 26], [26, 28], // right leg
];

// The four landmarks a side bend is measured from: both shoulders and both hips.
const TRUNK_JOINTS = [11, 12, 23, 24];

// Normalized [0-1] silhouette shown when no pose is detected
const GUIDE_SILHOUETTE = [
  { circle: 0.045, from: [0.5, 0.08] },
  { from: [0.38, 0.18], to: [0.62, 0.18] },
  { from: [0.38, 0.18], to: [0.42, 0.45] },
  { from: [0.62, 0.18], to: [0.58, 0.45] },
  { from: [0.42, 0.45], to: [0.58, 0.45] },
  { from: [0.38, 0.18], to: [0.28, 0.33] },
  { from: [0.28, 0.33], to: [0.24, 0.48] },
  { from: [0.62, 0.18], to: [0.72, 0.33] },
  { from: [0.72, 0.33], to: [0.76, 0.48] },
  { from: [0.42, 0.45], to: [0.40, 0.68] },
  { from: [0.40, 0.68], to: [0.39, 0.90] },
  { from: [0.58, 0.45], to: [0.60, 0.68] },
  { from: [0.60, 0.68], to: [0.61, 0.90] },
];

export default function PoseCanvas({
  primary = [], secondary = [], side, pulse, pose, body = 'male', athleteProfile = null,
  landmarks,
  currentAngle,
  targetAngle = null,
  activeJoints = [23, 25, 27],
  hasFault = false,
  className = '',
  videoRef = null,
  // 'joint' draws the angle badge over the measured joint; 'trunk' draws the torso axis
  // the side-bend rule measures, with the vertical it is compared against.
  focus = 'joint',
  // The front camera is shown mirrored (a selfie reads like a mirror). The geometry is
  // flipped here rather than with a CSS transform, because flipping the element would also
  // mirror the angle text drawn on it.
  mirrored = false,
  fitMode = 'cover',
  anchorX = null,
  anchorDrift = 0,
}) {
  const canvasRef = useRef(null);

  const syncSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const video = videoRef?.current;
    if (video && video.videoWidth > 0 && video.videoHeight > 0) {
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
    }
  }, [videoRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    syncSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const W = canvas.width || 640;
    const H = canvas.height || 480;

    // Normalized landmark → canvas pixels, with the selfie flip folded in.
    const X = p => (mirrored ? 1 - p.x : p.x) * W;
    const Y = p => p.y * H;

    const isTracked = (p, min = 0.4) => !!p && (p.visibility == null || p.visibility > min);

    // ── No pose: silhouette guide ──────────────────────────────────
    if (!landmarks || landmarks.length < 25) {
      // A calm, undistorted full-body outline centred in the frame. Instructions live in the
      // HTML overlay (VisionViewfinder), so no text is painted here to collide with it.
      const s = H * 0.84;
      const px = x => W / 2 + (x - 0.5) * s * 0.9;
      const py = y => H * 0.08 + y * s;
      ctx.save();
      ctx.strokeStyle = 'rgba(125,211,252,0.34)';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.setLineDash([7, 8]);
      GUIDE_SILHOUETTE.forEach(seg => {
        ctx.beginPath();
        if (seg.circle) {
          ctx.arc(px(seg.from[0]), py(seg.from[1]), seg.circle * s, 0, 2 * Math.PI);
        } else {
          ctx.moveTo(px(seg.from[0]), py(seg.from[1]));
          ctx.lineTo(px(seg.to[0]), py(seg.to[1]));
        }
        ctx.stroke();
      });
      ctx.restore();
      return;
    }

    // ── Skeleton lines ─────────────────────────────────────────────
    ctx.save();
    if (primary.length && !hasFault) ctx.globalAlpha = .18;
    ctx.lineWidth = primary.length && !hasFault ? 2.5 : 3.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = hasFault ? 'rgba(239,68,68,0.75)' : 'rgba(59,130,246,0.65)';
    SKELETON_CONNECTIONS.forEach(([i, j]) => {
      const p1 = landmarks[i];
      const p2 = landmarks[j];
      if (isTracked(p1) && isTracked(p2)) {
        ctx.beginPath();
        ctx.moveTo(X(p1), Y(p1));
        ctx.lineTo(X(p2), Y(p2));
        ctx.stroke();
      }
    });
    ctx.restore();

    // ── Reference vertical alignment line (locked at set start) ────
    const trunkMode = focus === 'trunk';
    if (!trunkMode && Number.isFinite(anchorX)) {
      const ax = (mirrored ? 1 - anchorX : anchorX) * W;
      const drifting = anchorDrift > 0.065;
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = drifting ? 'rgba(251,191,36,0.72)' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = drifting ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(ax, H * 0.14);
      ctx.lineTo(ax, H * 0.86);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 10px sans-serif';
      ctx.fillStyle = drifting ? 'rgba(251,191,36,0.9)' : 'rgba(226,232,240,0.65)';
      ctx.textAlign = 'center';
      ctx.fillText('خط مرجع', ax, H * 0.89);
      ctx.restore();
    }

    // ── Anatomical muscle overlay & joint dots ─────────────────────
    if (pose) drawMuscles(ctx, pose, primary, side, mirrored, pulse, videoRef?.current, body, secondary, athleteProfile);
    landmarks.forEach((p, idx) => {
      if (!isTracked(p)) return;
      if (idx > 0 && idx < 11) return; // skip face micro-points
      // In trunk mode the four corners of the torso are the landmarks that matter.
      const isVertex = trunkMode ? TRUNK_JOINTS.includes(idx) : idx === activeJoints[1];
      ctx.beginPath();
      ctx.arc(X(p), Y(p), isVertex ? 7.5 : (primary.length ? 3.2 : 4.5), 0, 2 * Math.PI);
      if (isVertex) {
        ctx.fillStyle = hasFault ? '#ef4444' : '#10b981';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = primary.length ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.9)';
        ctx.fill();
      }
    });

    // ── Trunk axis (side bends) ────────────────────────────────────
    // Draws the line the rep counter is actually measuring — hip midline up to shoulder
    // midline — against the vertical it is compared with, so "did that count?" is visible
    // on screen instead of being an opaque number.
    let badgePoint = null;
    if (trunkMode) {
      const [lSh, rSh, lHip, rHip] = [landmarks[11], landmarks[12], landmarks[23], landmarks[24]];
      if ([lSh, rSh, lHip, rHip].every(p => isTracked(p))) {
        const sx = (X(lSh) + X(rSh)) / 2;
        const sy = (Y(lSh) + Y(rSh)) / 2;
        const hx = (X(lHip) + X(rHip)) / 2;
        const hy = (Y(lHip) + Y(rHip)) / 2;
        const len = Math.hypot(sx - hx, sy - hy);
        if (len > 1) {
          const colour = hasFault ? '#ef4444' : '#10b981';

          // Vertical reference the tilt is measured against
          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx, hy - len);
          ctx.stroke();
          ctx.restore();

          // Torso axis
          ctx.save();
          ctx.strokeStyle = colour;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(sx, sy);
          ctx.stroke();
          ctx.restore();

          // Arc between the vertical and the axis
          const axisAngle = Math.atan2(sy - hy, sx - hx);
          ctx.save();
          ctx.strokeStyle = colour;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(hx, hy, Math.min(len * 0.4, 56), -Math.PI / 2, axisAngle, axisAngle < -Math.PI / 2);
          ctx.stroke();
          ctx.restore();

          badgePoint = { x: sx, y: sy };
        }
      }
    }

    // ── Angle badge + Target Ghost indicator ────────────────────────
    const vertex = badgePoint ||
      (trunkMode ? null : (isTracked(landmarks[activeJoints[1]]) ? landmarks[activeJoints[1]] : null));
    if (vertex && currentAngle != null) {
      const vx = badgePoint ? badgePoint.x : X(vertex);
      const vy = badgePoint ? badgePoint.y : Y(vertex);
      const bx = vx + 16;
      const by = vy - 10;
      const badgeW = targetAngle ? (trunkMode ? 120 : 96) : (trunkMode ? 74 : 54);
      ctx.save();
      ctx.font = 'bold 13px monospace, sans-serif';
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.beginPath();
      ctx.roundRect(bx - 4, by - 14, badgeW, 22, 6);
      ctx.fill();
      ctx.strokeStyle = hasFault ? '#ef4444' : '#10b981';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = hasFault ? '#f87171' : '#34d399';
      ctx.fillText(`${currentAngle}°`, bx + 4, by + 2);
      if (targetAngle) {
        ctx.font = 'bold 10px monospace, sans-serif';
        ctx.fillStyle = 'rgba(148,163,184,0.9)';
        ctx.fillText(`/ ${targetAngle}°`, bx + 36, by + 1);
      }
      if (trunkMode) {
        ctx.font = 'bold 9px sans-serif';
        ctx.fillStyle = 'rgba(226,232,240,0.85)';
        ctx.fillText('TILT', bx + (targetAngle ? 84 : 46), by + 1);
      }
      ctx.restore();
    }

    // ── Hands-free finish gesture ring anchored on raised hand ─────
    const gesture = pose?.gesture;
    if (gesture?.active && gesture.point) {
      const gx = X(gesture.point);
      const gy = Y(gesture.point);
      const r = Math.max(22, Math.min(34, W * 0.052));
      ctx.save();
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(gx, gy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.05, gesture.progress));
      ctx.strokeStyle = gesture.progress >= 0.85 ? '#34d399' : '#38bdf8';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(gesture.progress * 100)}%`, gx, gy);
      ctx.restore();
    }

  }, [landmarks, currentAngle, targetAngle, activeJoints, hasFault, syncSize, focus, mirrored, anchorX, anchorDrift, pose, primary, secondary, side, pulse, body, athleteProfile, videoRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`pose-canvas ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        objectFit: fitMode,
      }}
    />
  );
}
