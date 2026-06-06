const BAR_COUNT = 12;

export default function WaveBars({ levels = [] }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
        height: '48px',
      }}
    >
      {Array.from({ length: BAR_COUNT }, (_, index) => {
        const level = levels[index] ?? 0;
        const height = Math.max(8, (level / 255) * 44);

        return (
          <div
            key={index}
            style={{
              width: '6px',
              height: `${height}px`,
              backgroundColor: '#00c9a7',
              borderRadius: '3px',
              transition: 'height 0.08s ease-out',
            }}
          />
        );
      })}
    </div>
  );
}
