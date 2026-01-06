
export interface GeneratedAsset {
  id: string;
  timestamp: number;
  prompt: string;
  imageUrl?: string;
  svgData?: string;
  type: 'image' | 'vector' | 'both';
}

export interface DxfPoint {
  x: number;
  y: number;
}

export interface DxfEntity {
  type: 'LINE' | 'LWPOLYLINE' | 'CIRCLE';
  points?: DxfPoint[];
  center?: DxfPoint;
  radius?: number;
}
