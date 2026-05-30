/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef,useEffect, useState } from 'react';
import { ComboGiftBox, Language, TRANSLATIONS } from '../types';
import { Play, RotateCw, Sparkles, AlertCircle } from 'lucide-react';

interface ThreeComboBoxProps {
  giftBox: ComboGiftBox;
  language: Language;
}

export const ThreeComboBox: React.FC<ThreeComboBoxProps> = ({ giftBox, language }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [yaw, setYaw] = useState(-0.5); // Rotation angle
  const [pitch, setPitch] = useState(0.4); // Tilt angle
  const [isRotating, setIsRotating] = useState(true);
  const t = TRANSLATIONS[language];

  // Mouse drag control parameters
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let rotationAngle = yaw;
    let lidTransition = isOpen ? 1 : 0; // 0 = closed, 1 = open

    // Adjust canvas resolution for high-DPI screens
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 3D Point conversion projection (Isometric / Perspective mix)
    const project = (x: number, y: number, z: number, currentYaw: number, currentPitch: number, width: number, height: number) => {
      // Rotate around Y axis (Yaw)
      const cosY = Math.cos(currentYaw);
      const sinY = Math.sin(currentYaw);
      let x1 = x * cosY - z * sinY;
      let z1 = x * sinY + z * cosY;

      // Rotate around X axis (Pitch)
      const cosP = Math.cos(currentPitch);
      const sinP = Math.sin(currentPitch);
      let y2 = y * cosP - z1 * sinP;
      let z2 = y * sinP + z1 * cosP;

      // Perspective projection
      const depth = 450;
      const scale = depth / (depth + z2);
      const centerX = width / 2;
      const centerY = height / 2;

      // Shift slightly to the left to balance layout
      return {
        x: centerX + x1 * scale * 1.5,
        y: centerY + y2 * scale * 1.5,
        z: z2
      };
    };

    // Draw Polygons with lighting gradients
    const drawPolygon = (
      points: { x: number; y: number }[],
      baseColor: string,
      brightnessScale: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.closePath();

      // Simple flat shading based on brightness scale
      ctx.fillStyle = adjustBrightness(baseColor, brightnessScale);
      ctx.fill();
      ctx.strokeStyle = adjustBrightness(baseColor, brightnessScale - 20);
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    // Helper to dim/brighten colors for robust 3D shading
    const adjustBrightness = (hex: string, amount: number): string => {
      let usePound = false;
      if (hex[0] === "#") {
        hex = hex.slice(1);
        usePound = true;
      }
      const num = parseInt(hex, 16);
      let r = (num >> 16) + amount;
      let g = ((num >> 8) & 0x00ff) + amount;
      let b = (num & 0x0000ff) + amount;

      r = Math.max(0, Math.min(255, r));
      g = Math.max(0, Math.min(255, g));
      b = Math.max(0, Math.min(255, b));

      return (usePound ? "#" : "") + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    };

    // Helper to wrap text for plates/cards
    const wrapText = (context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
      const words = text.split(' ');
      let line = '';
      let currentY = y;

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
          context.fillText(line, x, currentY);
          line = words[n] + ' ';
          currentY += lineHeight;
        } else {
          line = testLine;
        }
      }
      context.fillText(line, x, currentY);
    };

    const render = () => {
      if (!canvas || !ctx) return;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Subtle shadow backdrop under the box
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2 + 70, 110, 40, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fill();

      // Update lid transition animation
      if (isOpen && lidTransition < 1) {
        lidTransition += 0.04;
        if (lidTransition > 1) lidTransition = 1;
      } else if (!isOpen && lidTransition > 0) {
        lidTransition -= 0.04;
        if (lidTransition < 0) lidTransition = 0;
      }

      // Live rotation
      if (isRotating && !isDragging.current) {
        rotationAngle += 0.006;
      } else if (isDragging.current) {
        rotationAngle = yaw;
      }

      // Box dimensions
      const boxSize = 75; // Half width
      const boxHeight = 65;

      // Define 8 vertices of the primary crate base
      const vertices = [
        { x: -boxSize, y: boxHeight, z: -boxSize }, // 0: Bottom-Front-Left
        { x: boxSize, y: boxHeight, z: -boxSize },  // 1: Bottom-Front-Right
        { x: boxSize, y: boxHeight, z: boxSize },   // 2: Bottom-Back-Right
        { x: -boxSize, y: boxHeight, z: boxSize },  // 3: Bottom-Back-Left
        { x: -boxSize, y: -boxHeight / 2, z: -boxSize }, // 4: Top-Front-Left
        { x: boxSize, y: -boxHeight / 2, z: -boxSize },  // 5: Top-Front-Right
        { x: boxSize, y: -boxHeight / 2, z: boxSize },   // 6: Top-Back-Right
        { x: -boxSize, y: -boxHeight / 2, z: boxSize },  // 7: Top-Back-Left
      ];

      // Project vertices to 2D
      const pts = vertices.map(v => project(v.x, v.y, v.z, rotationAngle, pitch, width, height));

      // Color Schemes
      const crateBg = "#F5E6D3"; // Luxury wood/linen beige
      const pinkAccent = giftBox.boxColor || "#FF0055"; // Pink-red customizable ribbon hex

      // Face drawings (Back face, bottom first to protect drawing order / Painters algorithm)
      // Bottom
      drawPolygon([pts[0], pts[1], pts[2], pts[3]], crateBg, -20);
      // Back-Left
      drawPolygon([pts[3], pts[2], pts[6], pts[7]], crateBg, -15);
      // Back-Right
      drawPolygon([pts[1], pts[2], pts[6], pts[5]], crateBg, -10);

      // --- SELECTED GIFT MINIATURES (Renders inside the crate if open) ---
      giftBox.items.forEach((item, index) => {
        // Distribute items in circular positions inside box
        const angle = (index / (giftBox.items.length || 1)) * Math.PI * 2 + rotationAngle;
        const radius = isOpen ? 35 * lidTransition : 0;
        const itemX = Math.cos(angle) * radius;
        const itemZ = Math.sin(angle) * radius;
        const itemY = -15 - Math.sin(Date.now() / 300 + index) * 5 * lidTransition; // floating bob

        const giftPt = project(itemX, itemY, itemZ, rotationAngle, pitch, width, height);

        if (isOpen && lidTransition > 0.2) {
          ctx.save();
          // Draw a soft glowing pedestal under each floating item
          ctx.beginPath();
          ctx.ellipse(giftPt.x, giftPt.y + 15, 12 * lidTransition, 5 * lidTransition, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(231, 84, 128, 0.2)';
          ctx.fill();

          // Try rendering product image if available
          if (item.productImage) {
            const img = new Image();
            img.src = item.productImage;
            if (img.complete) {
              ctx.beginPath();
              ctx.arc(giftPt.x, giftPt.y, 14, 0, Math.PI * 2);
              ctx.clip(); // Clip image to circle
              ctx.drawImage(img, giftPt.x - 14, giftPt.y - 14, 28, 28);
              ctx.restore();
              ctx.save();
            } else {
              ctx.beginPath();
              ctx.arc(giftPt.x, giftPt.y, 14, 0, Math.PI * 2);
              ctx.fillStyle = item.category === 'dresses' ? '#990000' : item.category === 'beauty' ? '#FF1493' : '#FF7F50';
              ctx.fill();
            }
          } else {
            ctx.beginPath();
            ctx.arc(giftPt.x, giftPt.y, 14, 0, Math.PI * 2);
            ctx.fillStyle = item.category === 'dresses' ? '#990000' : item.category === 'beauty' ? '#FF1493' : '#FF7F50';
            ctx.fill();
          }

          // Icon rendering fallback/overlay
          ctx.beginPath();
          ctx.arc(giftPt.x, giftPt.y, 14, 0, Math.PI * 2);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Render first characters of category for cute miniature look
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px Inter';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const char = item.category === 'dresses' ? '👗' : item.category === 'beauty' ? '🧴' : '🍯';
          ctx.fillText(char, giftPt.x, giftPt.y);
          ctx.restore();
        }
      });

      // Front-Left Face
      drawPolygon([pts[0], pts[3], pts[7], pts[4]], crateBg, 15);
      // Front-Right Face
      drawPolygon([pts[0], pts[1], pts[5], pts[4]], crateBg, 25);

      // Draw Ribbon Bands on the Front-Right Face
      const ribbonL1 = project(-boxSize + 10, boxHeight, -boxSize, rotationAngle, pitch, width, height);
      const ribbonL2 = project(-boxSize + 25, boxHeight, -boxSize, rotationAngle, pitch, width, height);
      const ribbonL3 = project(-boxSize + 25, -boxHeight / 2, -boxSize, rotationAngle, pitch, width, height);
      const ribbonL4 = project(-boxSize + 10, -boxHeight / 2, -boxSize, rotationAngle, pitch, width, height);
      drawPolygon([ribbonL1, ribbonL2, ribbonL3, ribbonL4], pinkAccent, 10);

      const ribbonR1 = project(boxSize - 25, boxHeight, -boxSize, rotationAngle, pitch, width, height);
      const ribbonR2 = project(boxSize - 10, boxHeight, -boxSize, rotationAngle, pitch, width, height);
      const ribbonR3 = project(boxSize - 10, -boxHeight / 2, -boxSize, rotationAngle, pitch, width, height);
      const ribbonR4 = project(boxSize - 25, -boxHeight / 2, -boxSize, rotationAngle, pitch, width, height);
      drawPolygon([ribbonR1, ribbonR2, ribbonR3, ribbonR4], pinkAccent, 10);

      // --- ENGRAVED CUSTOM CUSTOMER NAME ON BOX (Real-time on Front-Right Face) ---
      if (giftBox.customName) {
        // Project a text center coordinates on the front-right face
        const textCenterPt = project(0, -boxHeight / 5, -boxSize - 0.2, rotationAngle, pitch, width, height);
        
        ctx.save();
        ctx.translate(textCenterPt.x, textCenterPt.y);
        // Correct text tilt relative to rotation angle
        const rotateFactor = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
        ctx.rotate(rotateFactor);

        // Ensure text is only visible when the front face faces the camera (based on yaw)
        // Cos of angle determines side visibility
        const normAngle = (rotationAngle % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const isFaceVisible = normAngle > Math.PI * 0.95 && normAngle < Math.PI * 1.95;

        if (isFaceVisible) {
          ctx.shadowColor = 'rgba(0,0,0,0.3)';
          ctx.shadowBlur = 1;
          ctx.shadowOffsetY = 1;
          ctx.fillStyle = '#111111'; // Dark burn engraving color
          ctx.font = 'bold 9px Space Grotesk, Inter';
          ctx.textAlign = 'center';
          ctx.fillText(`👑 ${giftBox.customName.toUpperCase()} 👑`, 0, 0);
        }
        ctx.restore();
      }

      // --- BOX LIDS ANIMATION (Double flapped or lift-off lid) ---
      // We render an elegant dynamic lift-off lid floating above the box depending on open state
      const lidHeightOffset = -boxHeight / 2 - (45 * lidTransition);
      const lidAngleTilt = lidTransition * 0.45; // rotate lid slightly to simulate hanging open

      // Lids vertices
      const lidVertices = [
        { x: -boxSize - 4, y: lidHeightOffset, z: -boxSize - 4 },
        { x: boxSize + 4, y: lidHeightOffset, z: -boxSize - 4 },
        { x: boxSize + 4, y: lidHeightOffset, z: boxSize + 4 },
        { x: -boxSize - 4, y: lidHeightOffset, z: boxSize + 4 },
      ];

      // Rotate lid if open
      const lidPts = lidVertices.map(v => {
        // Tilt lid around Z-axis slightly when open
        const cosT = Math.cos(lidAngleTilt);
        const sinT = Math.sin(lidAngleTilt);
        const ry = v.y * cosT - v.x * sinT;
        const rx = v.y * sinT + v.x * cosT;
        return project(v.x, ry, v.z, rotationAngle, pitch, width, height);
      });

      // Draw Lid Base
      drawPolygon(lidPts, crateBg, 35);

      // Draw beautiful large satin bow knot on the lid
      const lidCenter = lidPts.reduce((acc, p) => ({ x: acc.x + p.x / 4, y: acc.y + p.y / 4 }), { x: 0, y: 0 });
      ctx.save();
      ctx.beginPath();
      ctx.arc(lidCenter.x, lidCenter.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = pinkAccent;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Beautiful ribbon loops (infinity-loop shape or cute ribbon star)
      ctx.beginPath();
      ctx.ellipse(lidCenter.x - 15, lidCenter.y - 5, 12, 6, -0.3, 0, Math.PI * 2);
      ctx.ellipse(lidCenter.x + 15, lidCenter.y + 5, 12, 6, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = adjustBrightness(pinkAccent, 15);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(lidCenter.x - 5, lidCenter.y + 15, 6, 12, 0.4, 0, Math.PI * 2);
      ctx.ellipse(lidCenter.x + 5, lidCenter.y - 15, 6, 12, 0.4, 0, Math.PI * 2);
      ctx.fillStyle = adjustBrightness(pinkAccent, -15);
      ctx.fill();

      // Golden seal at the center
      ctx.beginPath();
      ctx.arc(lidCenter.x, lidCenter.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD700'; // Gold
      ctx.fill();
      ctx.restore();

      // --- WISH GREETING CARD (Flipping / Floating next to the Box) ---
      const cardX = 140; // Shift to right
      const cardY = -35 + Math.sin(Date.now() / 400) * 8; // gentle float bob
      const cardZ = -50;
      const cardW = 45;
      const cardH = 60;

      // CardVertices
      const cardVerts = [
        { x: cardX - cardW, y: cardY - cardH, z: cardZ },
        { x: cardX + cardW, y: cardY - cardH, z: cardZ },
        { x: cardX + cardW, y: cardY + cardH, z: cardZ },
        { x: cardX - cardW, y: cardY + cardH, z: cardZ }
      ];

      // Project Card Points with matching slow yaw rotation
      const cardPts = cardVerts.map(v => project(v.x, v.y, v.z, rotationAngle * 0.5, pitch * 0.6, width, height));

      // Draw Card shadow
      ctx.beginPath();
      ctx.ellipse(cardPts[2].x - 10, cardPts[2].y + 40, 40, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fill();

      // Draw Card Base (Crisp elegant Pink Wedding-like greeting card)
      drawPolygon(cardPts, "#FFF0F5", 40); // LavenderBlush elegant clean pink

      // Draw delicate rose border around the card
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cardPts[0].x, cardPts[0].y);
      for (let i = 1; i < cardPts.length; i++) {
        ctx.lineTo(cardPts[i].x, cardPts[i].y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#FFC0CB'; // Pink
      ctx.lineWidth = 3;
      ctx.stroke();

      // Card Header
      const cardCenter = cardPts.reduce((acc, p) => ({ x: acc.x + p.x / 4, y: acc.y + p.y / 4 }), { x: 0, y: 0 });
      ctx.fillStyle = '#990000';
      ctx.font = 'bold 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("ZYLO WISH CARD", cardCenter.x, cardPts[0].y + 16);

      // Gold divider line
      ctx.beginPath();
      ctx.moveTo(cardPts[0].x + 10, cardPts[0].y + 24);
      ctx.lineTo(cardPts[1].x - 10, cardPts[1].y + 24);
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw Note contents word-wrapped inside the card with golden handwriting font
      if (giftBox.wishCardNote) {
        ctx.fillStyle = '#333333';
        ctx.font = 'italic 7px system-ui, Arial, sans-serif';
        wrapText(ctx, giftBox.wishCardNote, cardCenter.x, cardPts[0].y + 35, (cardW * 2) - 15, 10);
      } else {
        // Placeholder
        ctx.fillStyle = '#999999';
        ctx.font = 'italic 7px system-ui, Arial, sans-serif';
        ctx.fillText(language === 'ta' ? "(வாழ்த்து அட்டை குறிப்பு)" : "(Write wish card note...)", cardCenter.x, cardCenter.y + 10);
      }

      ctx.restore();

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [giftBox, isOpen, yaw, pitch, isRotating, language]);

  // Handle Drag Controls for immersive rotating action
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const { x, y } = previousMousePosition.current;
    const deltaX = e.clientX - x;
    const deltaY = e.clientY - y;

    setYaw(prev => prev + deltaX * 0.015);
    setPitch(prev => Math.max(-0.2, Math.min(1.2, prev + deltaY * 0.015)));

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    isDragging.current = true;
    const touch = e.touches[0];
    previousMousePosition.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const touch = e.touches[0];
    const { x, y } = previousMousePosition.current;
    const deltaX = touch.clientX - x;
    const deltaY = touch.clientY - y;

    setYaw(prev => prev + deltaX * 0.015);
    setPitch(prev => Math.max(-0.2, Math.min(1.2, prev + deltaY * 0.015)));

    previousMousePosition.current = { x: touch.clientX, y: touch.clientY };
  };

  return (
    <div id="three_combo_box_card" className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-sans font-bold text-lg text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-red-500 animate-spin-slow" />
            {t.preview3D}
          </h3>
          <p className="text-xs text-slate-500 font-mono mt-1">
            {language === 'ta' ? 'பெட்டியை சுழற்ற இழுக்கவும் • 3D முப்பரிமாண வடிவமைப்பு' : 'Click & drag your cursor to spin 3D canvas freely'}
          </p>
        </div>

        {/* Custom Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="toggle_lid_btn"
            onClick={() => setIsOpen(!isOpen)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-300 ${
              isOpen 
                ? 'bg-red-500 text-white shadow-sm' 
                : 'bg-black text-white hover:bg-slate-800'
            }`}
          >
            {isOpen 
              ? (language === 'ta' ? 'மூடவும் (Close Box)' : 'Close Box') 
              : (language === 'ta' ? 'திறக்கவும் (Open Box)' : 'Open Box')
            }
          </button>
          
          <button
            id="toggle_auto_rotate_btn"
            onClick={() => setIsRotating(!isRotating)}
            className={`p-2 rounded-full border transition-colors ${
              isRotating ? 'border-red-500 bg-red-50 text-red-500' : 'border-slate-250 hover:bg-slate-50 text-slate-600'
            }`}
            title={language === 'ta' ? 'தானியங்கி சுழற்சி' : 'Toggle Auto-Rotation'}
          >
            <RotateCw className={`w-4 h-4 ${isRotating ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Render Canvas Frame */}
      <div className="relative bg-gradient-to-b from-slate-50/50 to-white border border-slate-100 rounded-2xl overflow-hidden aspect-square sm:aspect-video max-h-[400px] flex items-center justify-center cursor-grab active:cursor-grabbing shadow-inner">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
          className="w-full h-full max-h-[400px] object-contain transition-all duration-300"
        />

        {/* Hover Hint Info Overlay */}
        <div className="absolute bottom-3 left-3 bg-black/80 text-white rounded-xl px-3 py-1.5 text-[10px] uppercase tracking-wider font-mono flex items-center gap-1.5 pointer-events-none">
          <Play className="w-3 h-3 fill-current pl-0.5 text-pink-400" />
          <span>Pitch: {pitch.toFixed(1)}° | Yaw: {yaw.toFixed(1)}°</span>
        </div>

        {/* Box State Indicator Tag */}
        <div className="absolute top-3 right-3 bg-red-50 border border-red-100 text-red-600 rounded-full px-3 py-1 text-xs font-bold font-mono tracking-wide">
          {isOpen ? (language === 'ta' ? '📦 திறந்துள்ளது' : '📦 OPENED') : (language === 'ta' ? '🔒 மூடியுள்ளது' : '🔒 SECURED')}
        </div>
      </div>

      {/* Summary Box stats */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50/70 rounded-2xl p-4 border border-slate-100/50">
        <div>
          <span className="text-[10px] uppercase font-mono text-slate-400 block">{t.boxEngraving}</span>
          <span className="font-sans font-bold text-slate-800 text-sm overflow-hidden block text-ellipsis whitespace-nowrap">
            {giftBox.customName || '—'}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-mono text-slate-400 block">{t.ribbonColor}</span>
          <span className="flex items-center gap-1.5 font-sans font-bold text-slate-800 text-sm">
            <span className="w-3.5 h-3.5 rounded-full border border-slate-350 shrink-0" style={{ backgroundColor: giftBox.boxColor }} />
            {giftBox.boxColor}
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">{t.wishCardNoteText}</span>
          <span className="font-sans text-xs text-slate-600 block line-clamp-1 overflow-hidden">
            {giftBox.wishCardNote || '—'}
          </span>
        </div>
      </div>

      {giftBox.items.length === 0 && (
        <div className="mt-4 bg-amber-50 border border-amber-100/60 rounded-2xl p-3 flex items-start gap-2.5 text-amber-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
          <div className="text-xs">
            <p className="font-bold">{t.emptyBox}</p>
            <p className="mt-0.5 text-[11px] opacity-90">
              {language === 'ta' 
                ? 'பரிசுப் பெட்டியில் பொருட்களைச் சேர்க்க கீழே உள்ள கடைப் பிரிவுகளில் "Add to Combo Box" பொத்தானை அழுத்தவும்!' 
                : 'Click "Add to Combo Box" inside any product cards in Shop section below!'
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
