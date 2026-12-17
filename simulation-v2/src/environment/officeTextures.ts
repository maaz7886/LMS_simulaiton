import * as THREE from 'three';

export interface WoodPbrMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export function createLightOakWoodMaps(): WoodPbrMaps {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d')!;

  const tones = ['#DEC29B', '#D6B78E', '#E3CA9F', '#CFAF85', '#DFC59C'];
  const plankH = 48;

  for (let row = 0; row < Math.ceil(size / plankH); row++) {
    const y = row * plankH;
    const offset = (row % 3) * 85;
    for (let col = -1; col < 4; col++) {
      const x = col * 170 + offset;
      ctx.fillStyle = tones[(row * 3 + Math.abs(col)) % tones.length];
      ctx.fillRect(x, y, 168, plankH - 1.5);

      bctx.fillStyle = '#909090';
      bctx.fillRect(x, y, 168, plankH - 1.5);

      // Fine wood grain lines
      ctx.strokeStyle = 'rgba(130, 92, 54, 0.11)';
      ctx.lineWidth = 1;
      bctx.strokeStyle = 'rgba(110, 110, 110, 0.25)';
      bctx.lineWidth = 1;
      for (let g = 0; g < 5; g++) {
        const gy = y + 6 + g * 8;
        ctx.beginPath();
        ctx.moveTo(x + 2, gy);
        ctx.bezierCurveTo(x + 55, gy + 1.5, x + 115, gy - 1.5, x + 166, gy);
        ctx.stroke();

        bctx.beginPath();
        bctx.moveTo(x + 2, gy);
        bctx.lineTo(x + 166, gy);
        bctx.stroke();
      }
      // Vertical plank joint
      ctx.fillStyle = 'rgba(105, 72, 42, 0.28)';
      ctx.fillRect(x + 168, y, 2, plankH);
      bctx.fillStyle = '#303030';
      bctx.fillRect(x + 168, y, 2, plankH);
    }
    // Horizontal plank seam
    ctx.fillStyle = 'rgba(105, 72, 42, 0.26)';
    ctx.fillRect(0, y + plankH - 1.5, size, 1.5);
    bctx.fillStyle = '#303030';
    bctx.fillRect(0, y + plankH - 1.5, size, 1.5);
  }

  const map = new THREE.CanvasTexture(albedo);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(7, 5.5);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(7, 5.5);

  return { map, bumpMap };
}

export function createDaytimeSkyscraperTexture(
  baseHex: string,
  windowHex = 'rgba(241, 245, 249, 0.55)'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 18; y < 490; y += 20) {
    for (let x = 14; x < 242; x += 24) {
      ctx.fillStyle =
        (x + y) % 7 === 0 ? 'rgba(255, 255, 255, 0.72)' : windowHex;
      ctx.fillRect(x, y, 16, 12);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type ScreenTheme =
  | 'crm_cluttered'
  | 'crm_clean'
  | 'code'
  | 'design'
  | 'security'
  | 'presentation';

export function createScreenTexture(theme: ScreenTheme): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  if (theme === 'code') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 46, 160);
    const colors = ['#34D399', '#38BDF8', '#FBBF24', '#A78BFA'];
    for (let i = 0; i < 11; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(58 + (i % 3) * 14, 16 + i * 12, 60 + ((i * 29) % 90), 6);
    }
  } else if (theme === 'design') {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#EDE9FE';
    ctx.fillRect(14, 14, 110, 132);
    ctx.fillStyle = '#DDD6FE';
    ctx.fillRect(136, 14, 106, 62);
    ctx.fillStyle = '#A7F3D0';
    ctx.fillRect(136, 86, 106, 60);
  } else if (theme === 'security') {
    ctx.fillStyle = '#064E3B';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(18, 22, 220, 22);
    ctx.fillStyle = '#ECFDF5';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(18, 58 + i * 22, 180, 10);
    }
  } else if (theme === 'presentation') {
    ctx.fillStyle = '#064E3B';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#FFD43B';
    ctx.fillRect(20, 20, 130, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(20, 52, 95, 80);
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(130, 52, 106, 80);
  } else if (theme === 'crm_cluttered') {
    // 3 overlapping browser tabs + warning rows
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(8, 8, 72, 18);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(86, 8, 72, 18);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(164, 8, 72, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(12, 34, 232, 114);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#FDE68A' : '#E2E8F0';
      ctx.fillRect(20, 44 + i * 20, 210, 12);
    }
  } else {
    // crm_clean: crisp 3-card AI summary
    ctx.fillStyle = '#F0FDF4';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#064E3B';
    ctx.fillRect(0, 0, 256, 28);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(12 + i * 78, 40, 72, 104);
      ctx.fillStyle = '#10B981';
      ctx.fillRect(18 + i * 78, 48, 44, 10);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWisprLogoBoardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  // Dark charcoal architectural plaque with cream border
  ctx.fillStyle = '#17211C';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#FFFDF5';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  // Wispr Flow waveform bars (left badge)
  ctx.fillStyle = '#E9D5FF';
  const heights = [34, 62, 86, 54, 30];
  heights.forEach((h, i) => {
    const x = 48 + i * 18;
    const y = 96 - h / 2;
    ctx.beginPath();
    ctx.roundRect(x, y, 11, h, 5);
    ctx.fill();
  });

  // Wordmark
  ctx.fillStyle = '#FFFDF5';
  ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
  ctx.fillText('Wispr Flow', 158, 98);

  // Subtitle
  ctx.fillStyle = '#FFD43B';
  ctx.font = '600 18px monospace';
  ctx.fillText('AI-NATIVE VOICE · HQ', 160, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNorthstarLogoBoardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#FFD43B';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  // Northstar 4-point star emblem
  ctx.fillStyle = '#FFD43B';
  ctx.beginPath();
  ctx.moveTo(86, 42);
  ctx.lineTo(98, 84);
  ctx.lineTo(140, 96);
  ctx.lineTo(98, 108);
  ctx.lineTo(86, 150);
  ctx.lineTo(74, 108);
  ctx.lineTo(32, 96);
  ctx.lineTo(74, 84);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('Sahyadri Tech', 156, 92);

  ctx.fillStyle = '#34D399';
  ctx.font = '600 16px monospace';
  ctx.fillText('NORTHSTAR DELIVERY CENTRE', 158, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
