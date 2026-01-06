
/**
 * A simple utility to convert basic SVG path data or point sets into a DXF string.
 * This is a minimal DXF implementation focused on ENTITIES section.
 */

export function generateDxf(paths: number[][][]): string {
  let dxf = "0\nSECTION\n2\nHEADER\n0\nENDSEC\n";
  dxf += "0\nSECTION\n2\nTABLES\n0\nENDSEC\n";
  dxf += "0\nSECTION\n2\nBLOCKS\n0\nENDSEC\n";
  dxf += "0\nSECTION\n2\nENTITIES\n";

  paths.forEach((path) => {
    if (path.length < 2) return;
    
    dxf += "0\nLWPOLYLINE\n";
    dxf += "100\nAcDbEntity\n";
    dxf += "8\n0\n"; // Layer 0
    dxf += "100\nAcDbPolyline\n";
    dxf += `90\n${path.length}\n`; // Number of vertices
    dxf += "70\n0\n"; // Open polyline (0) or Closed (1) - defaulting to open for generic paths

    path.forEach(([x, y]) => {
      // DXF coordinate system is typically Y-up, SVG is Y-down. 
      // We invert Y for better compatibility with CAD tools.
      dxf += `10\n${x.toFixed(4)}\n`;
      dxf += `20\n${-y.toFixed(4)}\n`;
    });
  });

  dxf += "0\nENDSEC\n0\nEOF";
  return dxf;
}

export function downloadFile(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Simple SVG Path to Points extractor (minimalistic for the demo)
export function parseSvgPathToPoints(svgString: string): number[][][] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, "image/svg+xml");
  const paths = doc.querySelectorAll('path');
  const results: number[][][] = [];

  paths.forEach((path) => {
    // In a production app, we'd use a robust path parser.
    // For this example, we extract the "d" attribute and try to get some coordinates.
    // We'll rely on Gemini returning clean 'L' commands or simplified shapes.
    const d = path.getAttribute('d') || '';
    const points: number[][] = [];
    // Fix: Explicitly type the commands array as string[] to avoid 'never' inference on empty match results
    const commands: string[] = d.match(/[a-df-z][^a-df-z]*/ig) || [];
    
    commands.forEach(cmd => {
      const type = cmd[0];
      // Fixed: Property 'slice' now correctly exists on cmd since it's typed as string
      const coords = cmd.slice(1).trim().split(/[\s,]+/).map(Number);
      for (let i = 0; i < coords.length; i += 2) {
        if (!isNaN(coords[i]) && !isNaN(coords[i+1])) {
          points.push([coords[i], coords[i+1]]);
        }
      }
    });
    
    if (points.length > 0) results.push(points);
  });

  return results;
}
