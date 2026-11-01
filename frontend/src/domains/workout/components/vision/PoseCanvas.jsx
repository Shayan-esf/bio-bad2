/**
 * frontend/src/components/vision/PoseCanvas.jsx
 * Canvas 2D overlay:
 * 1. Full-body skeleton lines + keypoint dots
 * 2. Live joint angle badge / trunk-tilt axis at the measured segment
 * 3. No-pose silhouette guide
 */

import { useEffect, useRef, useCallback } from 'react';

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
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const W = canvas.width || 640;
    const H = canvas.height || 480;

    // Normalized landmark → canvas pixels, with the selfie flip folded in.
    const X = p => (mirrored ? 1 - p.x : p.x) * W;
    const Y = p => p.y * H;

    const isTracked = (p, min = 0.4) => !!p && (p.visibility == null || p.visibility > min);

    // ── No pose: silhouette guide ──────────────────────────────────
    if (!landmarks || landmarks.length < 25) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      GUIDE_SILHOUETTE.forEach(seg => {
        ctx.beginPath();
        if (seg.circle) {
          ctx.arc(seg.from[0] * W, seg.from[1] * H, seg.circle * Math.min(W, H), 0, 2 * Math.PI);
        } else {
          ctx.moveTo(seg.from[0] * W, seg.from[1] * H);
          ctx.lineTo(seg.to[0] * W, seg.to[1] * H);
        }
        ctx.stroke();
      });
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.textAlign = 'center';
      ctx.fillText('در کادر بایست تا ردیابی شروع شود', W / 2, H * 0.96);
      ctx.restore();
      return;
    }

    // ── Skeleton lines ─────────────────────────────────────────────
    ctx.save();
    ctx.lineWidth = 3.5;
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

    // ── Joint dots ─────────────────────────────────────────────────
    const trunkMode = focus === 'trunk';
    landmarks.forEach((p, idx) => {
      if (!isTracked(p)) return;
      if (idx > 0 && idx < 11) return; // skip face micro-points
      // In trunk mode the four corners of the torso are the landmarks that matter.
      const isVertex = trunkMode ? TRUNK_JOINTS.includes(idx) : idx === activeJoints[1];
      ctx.beginPath();
      ctx.arc(X(p), Y(p), isVertex ? 8 : 4.5, 0, 2 * Math.PI);
      if (isVertex) {
        ctx.fillStyle = hasFault ? '#ef4444' : '#10b981';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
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

    // ── AI tracking banner ─────────────────────────────────────────
    ctx.save();
    ctx.font = 'bold 10px monospace, sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.beginPath();
    ctx.roundRect(12, 12, 148, 24, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,185,129,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(22, 24, 3.5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('AI POSE TRACKING · ON', 32, 28);
    ctx.restore();

  }, [landmarks, currentAngle, targetAngle, activeJoints, hasFault, syncSize, focus, mirrored]);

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
      }}
    />
  );
}
