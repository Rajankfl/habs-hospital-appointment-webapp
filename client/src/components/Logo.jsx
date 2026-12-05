// HABS mark: a white cross on a rhododendron-red tile
export default function Logo({ size = 34 }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size }}
      className="flex flex-none items-center justify-center rounded-[9px] bg-rhodo">
      <svg width={size * 0.47} height={size * 0.47} viewBox="0 0 16 16" fill="none">
        <path d="M8 2v12M2 8h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}
