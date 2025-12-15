// Crop Icons - SVG icons for different agricultural products

interface CropIconProps {
  crop: string;
  className?: string;
}

// Rice icon - ข้าว
const RiceIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="32" cy="48" rx="20" ry="8" fill="#F5DEB3"/>
    <path d="M32 8 C32 8 28 20 28 32 C28 44 32 48 32 48 C32 48 36 44 36 32 C36 20 32 8 32 8Z" fill="#FFD700"/>
    <path d="M20 16 C20 16 18 26 20 36 C22 42 26 46 26 46" stroke="#DAA520" strokeWidth="2" fill="none"/>
    <path d="M44 16 C44 16 46 26 44 36 C42 42 38 46 38 46" stroke="#DAA520" strokeWidth="2" fill="none"/>
    <circle cx="20" cy="14" r="3" fill="#FFD700"/>
    <circle cx="44" cy="14" r="3" fill="#FFD700"/>
    <circle cx="32" cy="6" r="3" fill="#FFD700"/>
    <circle cx="26" cy="10" r="2" fill="#FFD700"/>
    <circle cx="38" cy="10" r="2" fill="#FFD700"/>
  </svg>
);

// Corn icon - ข้าวโพด
const CornIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 56 C24 56 18 44 18 28 C18 12 24 4 32 4 C40 4 46 12 46 28 C46 44 40 56 32 56Z" fill="#FFD700"/>
    <path d="M18 28 C18 12 24 4 32 4" stroke="#DAA520" strokeWidth="1"/>
    <g fill="#FFA500">
      <circle cx="26" cy="16" r="3"/><circle cx="32" cy="14" r="3"/><circle cx="38" cy="16" r="3"/>
      <circle cx="24" cy="24" r="3"/><circle cx="30" cy="22" r="3"/><circle cx="36" cy="22" r="3"/><circle cx="40" cy="24" r="3"/>
      <circle cx="24" cy="32" r="3"/><circle cx="30" cy="30" r="3"/><circle cx="36" cy="30" r="3"/><circle cx="40" cy="32" r="3"/>
      <circle cx="24" cy="40" r="3"/><circle cx="30" cy="38" r="3"/><circle cx="36" cy="38" r="3"/><circle cx="40" cy="40" r="3"/>
      <circle cx="26" cy="48" r="3"/><circle cx="32" cy="46" r="3"/><circle cx="38" cy="48" r="3"/>
    </g>
    <path d="M32 4 C32 4 38 0 44 4 C48 6 50 10 50 10" stroke="#228B22" strokeWidth="3" fill="none"/>
    <path d="M32 4 C32 4 26 0 20 4 C16 6 14 10 14 10" stroke="#228B22" strokeWidth="3" fill="none"/>
  </svg>
);

// Cassava icon - มันสำปะหลัง
const CassavaIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="32" cy="40" rx="12" ry="20" fill="#D2691E"/>
    <ellipse cx="32" cy="40" rx="8" ry="16" fill="#F4A460"/>
    <path d="M32 20 L32 8" stroke="#228B22" strokeWidth="3"/>
    <path d="M32 8 C32 8 24 4 20 8" stroke="#228B22" strokeWidth="2" fill="none"/>
    <path d="M32 8 C32 8 40 4 44 8" stroke="#228B22" strokeWidth="2" fill="none"/>
    <path d="M32 8 C32 8 32 2 32 0" stroke="#228B22" strokeWidth="2" fill="none"/>
    <ellipse cx="20" cy="44" rx="6" ry="14" fill="#D2691E" transform="rotate(-20 20 44)"/>
    <ellipse cx="44" cy="44" rx="6" ry="14" fill="#D2691E" transform="rotate(20 44 44)"/>
  </svg>
);

// Sugarcane icon - อ้อย
const SugarcaneIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="28" y="8" width="8" height="52" rx="2" fill="#90EE90"/>
    <rect x="28" y="8" width="8" height="52" rx="2" fill="url(#sugarcane-grad)"/>
    <line x1="28" y1="18" x2="36" y2="18" stroke="#228B22" strokeWidth="2"/>
    <line x1="28" y1="28" x2="36" y2="28" stroke="#228B22" strokeWidth="2"/>
    <line x1="28" y1="38" x2="36" y2="38" stroke="#228B22" strokeWidth="2"/>
    <line x1="28" y1="48" x2="36" y2="48" stroke="#228B22" strokeWidth="2"/>
    <path d="M32 8 C32 8 24 2 18 4" stroke="#228B22" strokeWidth="2" fill="none"/>
    <path d="M32 8 C32 8 40 2 46 4" stroke="#228B22" strokeWidth="2" fill="none"/>
    <path d="M32 8 L32 2" stroke="#228B22" strokeWidth="2"/>
    <defs>
      <linearGradient id="sugarcane-grad" x1="28" y1="8" x2="36" y2="8">
        <stop offset="0%" stopColor="#98FB98"/>
        <stop offset="50%" stopColor="#90EE90"/>
        <stop offset="100%" stopColor="#7CCD7C"/>
      </linearGradient>
    </defs>
  </svg>
);

// Durian icon - ทุเรียน
const DurianIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="32" cy="36" rx="22" ry="24" fill="#9ACD32"/>
    <path d="M32 12 L34 20 L32 18 L30 20 Z" fill="#556B2F"/>
    <path d="M18 18 L22 26 L20 24 L18 26 Z" fill="#556B2F"/>
    <path d="M46 18 L44 26 L46 24 L48 26 Z" fill="#556B2F"/>
    <path d="M12 32 L18 36 L16 34 L18 32 Z" fill="#556B2F"/>
    <path d="M52 32 L46 36 L48 34 L46 32 Z" fill="#556B2F"/>
    <path d="M16 46 L22 48 L20 48 L20 50 Z" fill="#556B2F"/>
    <path d="M48 46 L42 48 L44 48 L44 50 Z" fill="#556B2F"/>
    <path d="M28 54 L30 58 L32 56 L34 58 L36 54" fill="#556B2F"/>
    <path d="M32 4 L32 12" stroke="#8B4513" strokeWidth="3"/>
    <ellipse cx="32" cy="36" rx="14" ry="16" fill="#BDB76B" opacity="0.3"/>
  </svg>
);

// Longan icon - ลำไย
const LonganIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="36" r="20" fill="#DEB887"/>
    <circle cx="32" cy="36" r="16" fill="#F5DEB3"/>
    <circle cx="32" cy="36" r="10" fill="#FFEFD5"/>
    <circle cx="32" cy="36" r="6" fill="#2F1810"/>
    <circle cx="34" cy="34" r="2" fill="#4A3520"/>
    <path d="M32 16 C32 16 32 8 32 4" stroke="#228B22" strokeWidth="2"/>
    <path d="M32 8 C32 8 26 6 22 8" stroke="#228B22" strokeWidth="2" fill="none"/>
    <path d="M32 8 C32 8 38 6 42 8" stroke="#228B22" strokeWidth="2" fill="none"/>
  </svg>
);

// Rubber icon - ยางพารา
const RubberIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="28" y="20" width="8" height="40" fill="#8B4513"/>
    <ellipse cx="32" cy="16" rx="16" ry="12" fill="#228B22"/>
    <ellipse cx="24" cy="14" rx="8" ry="6" fill="#32CD32"/>
    <ellipse cx="40" cy="14" rx="8" ry="6" fill="#32CD32"/>
    <ellipse cx="32" cy="10" rx="10" ry="7" fill="#3CB371"/>
    <path d="M36 30 L40 40 L38 42" stroke="#F5F5DC" strokeWidth="2" fill="none"/>
    <ellipse cx="39" cy="44" rx="3" ry="4" fill="#F5F5DC"/>
  </svg>
);

// Palm icon - ปาล์ม
const PalmIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="32" cy="50" rx="14" ry="10" fill="#FF6347"/>
    <ellipse cx="32" cy="50" rx="10" ry="7" fill="#FF7F50"/>
    <circle cx="28" cy="48" r="3" fill="#FFD700"/>
    <circle cx="36" cy="48" r="3" fill="#FFD700"/>
    <circle cx="32" cy="52" r="3" fill="#FFD700"/>
    <path d="M32 40 L32 30" stroke="#228B22" strokeWidth="3"/>
    <path d="M32 30 C32 30 20 24 14 28" stroke="#228B22" strokeWidth="3" fill="none"/>
    <path d="M32 30 C32 30 44 24 50 28" stroke="#228B22" strokeWidth="3" fill="none"/>
    <path d="M32 30 C32 30 32 18 32 12" stroke="#228B22" strokeWidth="3" fill="none"/>
    <path d="M32 30 C32 30 24 20 18 18" stroke="#228B22" strokeWidth="2" fill="none"/>
    <path d="M32 30 C32 30 40 20 46 18" stroke="#228B22" strokeWidth="2" fill="none"/>
  </svg>
);

// Generic plant icon - อื่นๆ
const PlantIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 56 L32 28" stroke="#228B22" strokeWidth="3"/>
    <ellipse cx="32" cy="20" rx="12" ry="16" fill="#32CD32"/>
    <ellipse cx="24" cy="24" rx="8" ry="12" fill="#228B22" transform="rotate(-30 24 24)"/>
    <ellipse cx="40" cy="24" rx="8" ry="12" fill="#228B22" transform="rotate(30 40 24)"/>
    <ellipse cx="32" cy="16" rx="6" ry="10" fill="#3CB371"/>
  </svg>
);

// Main export function
export const CropIcon = ({ crop, className = "w-8 h-8" }: CropIconProps) => {
  const cropName = crop; // Thai text - no lowercase needed

  // Match by crop name - order matters! More specific patterns first
  // ข้าวโพด must come BEFORE ข้าว (because ข้าวโพด contains ข้าว)
  if (cropName.includes('ข้าวโพด')) {
    return <CornIcon className={className} />;
  }
  // All rice varieties: ข้าวหอมมะลิ, ข้าวเปลือกเจ้า, ข้าวเหนียว, etc.
  if (cropName.includes('ข้าว')) {
    return <RiceIcon className={className} />;
  }
  // Cassava - มันสำปะหลัง
  if (cropName.includes('มันสำปะหลัง') || cropName.includes('มัน')) {
    return <CassavaIcon className={className} />;
  }
  // Sugarcane - อ้อย
  if (cropName.includes('อ้อย')) {
    return <SugarcaneIcon className={className} />;
  }
  // Durian - ทุเรียน
  if (cropName.includes('ทุเรียน')) {
    return <DurianIcon className={className} />;
  }
  // Longan - ลำไย
  if (cropName.includes('ลำไย')) {
    return <LonganIcon className={className} />;
  }
  // Mango - มะม่วง (currently uses default, could add specific icon later)
  if (cropName.includes('มะม่วง')) {
    return <PlantIcon className={className} />;
  }
  // Rubber - ยางพารา
  if (cropName.includes('ยาง')) {
    return <RubberIcon className={className} />;
  }
  // Oil Palm - ปาล์ม
  if (cropName.includes('ปาล์ม')) {
    return <PalmIcon className={className} />;
  }

  // Default plant icon
  return <PlantIcon className={className} />;
};

export default CropIcon;
