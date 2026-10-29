/**
 * frontend/src/components/vision/PoseCanvas.jsx
 * Canvas 2D overlay rendering:
 * 1. Full-body skeleton lines and keypoint vertexes
 * 2. Virtual Barbell (میله هالتر) with grip knurling, sleeves, and Olympic weight plates
 * 3. Live Bar Path Trajectory (رد مسیر میله هالتر و انحراف عمودی)
 * 4. Horizontal Level / Tilt Meter (تراز افقی میله)
 * 5. Joint Angle Badge and Biomechanical Fault Highlights
 */

import { useEffect, useRef } from 'react';

// Landmark connection pairs for drawing wireframe
const SKELETON_CONNECTIONS = [
  // Upper body
  [11, 12], // shoulder to shoulder
  [11, 13], [13, 15], // left arm
  [12, 14], [14, 16], // right arm
  // Torso
  [11, 23], [12, 24], // shoulders to hips
  [23, 24], // hip to hip
  // Lower body
  [23, 25], [25, 27], // left leg
  [24, 26], [26, 28], // right leg
];

export default function PoseCanvas({
  landmarks,
  currentAngle,
  activeJoints = [23, 25, 27], // primary joint vertex is [1]
  hasFault = false,
  exerciseId = 'squat',
  width = 640,
  height = 480,
  className = '',
}) {
  const canvasRef = useRef(null);
  const barPathHistoryRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!landmarks || landmarks.length < 25) {
      // Clear path when no subject is visible
      barPathHistoryRef.current = [];
      return;
    }

    const W = canvas.width;
    const H = canvas.height;

    // ─────────────────────────────────────────────────────────────
    // 1. Draw Skeleton Lines
    // ─────────────────────────────────────────────────────────────
    ctx.save();
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = hasFault ? 'rgba(239, 68, 68, 0.75)' : 'rgba(59, 130, 246, 0.65)';

    SKELETON_CONNECTIONS.forEach(([i, j]) => {
      const p1 = landmarks[i];
      const p2 = landmarks[j];
      if (
        p1 &&
        p2 &&
        (p1.visibility == null || p1.visibility > 0.4) &&
        (p2.visibility == null || p2.visibility > 0.4)
      ) {
        ctx.beginPath();
        ctx.moveTo(p1.x * W, p1.y * H);
        ctx.lineTo(p2.x * W, p2.y * H);
        ctx.stroke();
      }
    });
    ctx.restore();

    // ─────────────────────────────────────────────────────────────
    // 2. Draw Skeleton Joint Dots
    // ─────────────────────────────────────────────────────────────
    landmarks.forEach((p, idx) => {
      if (!p || (p.visibility != null && p.visibility < 0.4)) return;
      if (idx > 0 && idx < 11) return; // Skip minor facial points

      const x = p.x * W;
      const y = p.y * H;
      const isVertex = idx === activeJoints[1];

      ctx.beginPath();
      ctx.arc(x, y, isVertex ? 8 : 4.5, 0, 2 * Math.PI);

      if (isVertex) {
        ctx.fillStyle = hasFault ? '#ef4444' : '#10b981';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fill();
      }
    });

    // ─────────────────────────────────────────────────────────────
    // 3. Virtual Barbell & Bar Path Tracking (میله هالتر و رد میله)
    // ─────────────────────────────────────────────────────────────
    const leftWrist = landmarks[15];
    const rightWrist = landmarks[16];
    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];

    const isSquat = exerciseId === 'squat';
    let barP1 = null;
    let barP2 = null;

    if (isSquat && leftShoulder && rightShoulder && (leftShoulder.visibility == null || leftShoulder.visibility > 0.35) && (rightShoulder.visibility == null || rightShoulder.visibility > 0.35)) {
      // For squat, barbell rests across shoulder girdle
      barP1 = { x: leftShoulder.x * W, y: (leftShoulder.y - 0.035) * H };
      barP2 = { x: rightShoulder.x * W, y: (rightShoulder.y - 0.035) * H };
    } else if (leftWrist && rightWrist && (leftWrist.visibility == null || leftWrist.visibility > 0.3) && (rightWrist.visibility == null || rightWrist.visibility > 0.3)) {
      // Both wrists detected: bar spans between hands
      barP1 = { x: leftWrist.x * W, y: leftWrist.y * H };
      barP2 = { x: rightWrist.x * W, y: rightWrist.y * H };
    } else if (leftWrist && (leftWrist.visibility == null || leftWrist.visibility > 0.4)) {
      // Side profile view (left)
      barP1 = { x: leftWrist.x * W - 60, y: leftWrist.y * H };
      barP2 = { x: leftWrist.x * W + 60, y: leftWrist.y * H };
    } else if (rightWrist && (rightWrist.visibility == null || rightWrist.visibility > 0.4)) {
      // Side profile view (right)
      barP1 = { x: rightWrist.x * W - 60, y: rightWrist.y * H };
      barP2 = { x: rightWrist.x * W + 60, y: rightWrist.y * H };
    }

    if (barP1 && barP2) {
      const dx = barP2.x - barP1.x;
      const dy = barP2.y - barP1.y;
      const barLen = Math.sqrt(dx * dx + dy * dy);

      if (barLen > 15) {
        const ux = dx / barLen;
        const uy = dy / barLen;
        const perpX = -uy;
        const perpY = ux;

        // Barbell extensions for sleeves & weight plates
        const extension = Math.max(35, barLen * 0.32);
        const extP1 = { x: barP1.x - ux * extension, y: barP1.y - uy * extension };
        const extP2 = { x: barP2.x + ux * extension, y: barP2.y + uy * extension };
        const barCenter = { x: (extP1.x + extP2.x) / 2, y: (extP1.y + extP2.y) / 2 };

        // Record Bar Path History (last 40 frames)
        const history = barPathHistoryRef.current;
        history.push({ x: barCenter.x, y: barCenter.y, time: Date.now() });
        if (history.length > 40) history.shift();

        // 3a. Draw Bar Path Trajectory (Glowing trajectory line)
        if (history.length > 2) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          // Reference Plumb Line (vertical laser line through initial X)
          const firstPoint = history[0];
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.moveTo(firstPoint.x, Math.min(...history.map(p => p.y)) - 25);
          ctx.lineTo(firstPoint.x, Math.max(...history.map(p => p.y)) + 25);
          ctx.stroke();
          ctx.setLineDash([]);

          // Glowing Bar Path Trail
          for (let k = 1; k < history.length; k++) {
            const alpha = (k / history.length) * 0.85;
            ctx.beginPath();
            ctx.strokeStyle = hasFault ? `rgba(239, 68, 68, ${alpha})` : `rgba(6, 182, 212, ${alpha})`;
            ctx.lineWidth = 3.5;
            ctx.shadowBlur = 8;
            ctx.shadowColor = hasFault ? '#ef4444' : '#06b6d4';
            ctx.moveTo(history[k - 1].x, history[k - 1].y);
            ctx.lineTo(history[k].x, history[k].y);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 3b. Draw Virtual Barbell Shaft (Metallic glowing bar)
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = hasFault ? '#ef4444' : '#06b6d4';

        // Outer glow shaft
        ctx.beginPath();
        ctx.strokeStyle = hasFault ? 'rgba(239, 68, 68, 0.9)' : 'rgba(6, 182, 212, 0.95)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.moveTo(extP1.x, extP1.y);
        ctx.lineTo(extP2.x, extP2.y);
        ctx.stroke();

        // Inner metallic silver core
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.moveTo(extP1.x, extP1.y);
        ctx.lineTo(extP2.x, extP2.y);
        ctx.stroke();
        ctx.restore();

        // 3c. Draw Grip Knurling Marks
        [barP1, barP2].forEach(p => {
          ctx.save();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(p.x - perpX * 7, p.y - perpY * 7);
          ctx.lineTo(p.x + perpX * 7, p.y + perpY * 7);
          ctx.stroke();
          ctx.restore();
        });

        // 3d. Draw Olympic Weight Plates (صفحه وزنه‌های هالتر در دو طرف)
        const plateHeight = 44;
        const plateWidth = 10;

        [extP1, extP2].forEach((p, plateIdx) => {
          ctx.save();
          ctx.translate(p.x, p.y);
          const angleRad = Math.atan2(dy, dx);
          ctx.rotate(angleRad);

          // Plate outer cylinder
          ctx.fillStyle = hasFault ? 'rgba(239, 68, 68, 0.9)' : 'rgba(13, 148, 136, 0.9)';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.shadowBlur = 6;
          ctx.shadowColor = '#000000';

          ctx.beginPath();
          ctx.roundRect(-plateWidth / 2, -plateHeight / 2, plateWidth, plateHeight, 3);
          ctx.fill();
          ctx.stroke();

          // Outer secondary bumper plate
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          const offsetSign = plateIdx === 0 ? -1 : 1;
          ctx.beginPath();
          ctx.roundRect(-plateWidth / 2 + offsetSign * 6, -plateHeight / 2 + 4, plateWidth * 0.6, plateHeight - 8, 2);
          ctx.fill();
          ctx.stroke();

          ctx.restore();
        });

        // 3e. Barbell Center Lock Crosshair Reticle (نشانه قفل میله)
        ctx.save();
        ctx.beginPath();
        ctx.arc(barCenter.x, barCenter.y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#06b6d4';
        ctx.fill();

        // Crosshairs
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(barCenter.x - 12, barCenter.y);
        ctx.lineTo(barCenter.x + 12, barCenter.y);
        ctx.moveTo(barCenter.x, barCenter.y - 12);
        ctx.lineTo(barCenter.x, barCenter.y + 12);
        ctx.stroke();
        ctx.restore();

        // 3f. Horizontal Tilt Meter (تراز و شیب افقی میله)
        const tiltDeg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
        const absTilt = Math.abs(tiltDeg);
        const isLevel = absTilt <= 4;

        ctx.save();
        ctx.font = 'bold 11px monospace, sans-serif';
        const tiltText = isLevel ? `تراز هالتر: ${absTilt}° ✓` : `شیب میله: ${absTilt}° ⚠️`;
        const badgeW = 96;
        const badgeH = 20;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.beginPath();
        ctx.roundRect(barCenter.x - badgeW / 2, barCenter.y - 32, badgeW, badgeH, 6);
        ctx.fill();

        ctx.strokeStyle = isLevel ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = isLevel ? '#34d399' : '#fbbf24';
        ctx.textAlign = 'center';
        ctx.fillText(tiltText, barCenter.x, barCenter.y - 18);
        ctx.restore();
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 4. Live Joint Angle Badge beside Active Vertex
    // ─────────────────────────────────────────────────────────────
    const vertex = landmarks[activeJoints[1]];
    if (vertex && currentAngle != null) {
      const vx = vertex.x * W;
      const vy = vertex.y * H;

      const badgeX = vx + 16;
      const badgeY = vy - 10;

      ctx.save();
      ctx.font = 'bold 14px monospace, sans-serif';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.beginPath();
      ctx.roundRect(badgeX - 4, badgeY - 14, 54, 22, 6);
      ctx.fill();

      ctx.strokeStyle = hasFault ? '#ef4444' : '#10b981';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = hasFault ? '#f87171' : '#34d399';
      ctx.fillText(`${currentAngle}°`, badgeX + 4, badgeY + 2);
      ctx.restore();
    }

    // ─────────────────────────────────────────────────────────────
    // 5. Vision AI HUD Tracker Banner (Top Left)
    // ─────────────────────────────────────────────────────────────
    ctx.save();
    ctx.font = 'bold 10px monospace, sans-serif';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.beginPath();
    ctx.roundRect(12, 12, 168, 24, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(22, 24, 3.5, 0, 2 * Math.PI);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('AI BARBELL LOCK · ACTIVE', 32, 28);
    ctx.restore();

  }, [landmarks, currentAngle, activeJoints, hasFault, exerciseId]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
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
