// Glowing gradient planet: drifting cloud bands, a pulsing halo, a shimmering tilted ring and a
// satellite that orbits on the ring's plane (styles in globals.css)
export function Planet({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`parallax-far ${className}`} style={{ perspective: "800px" }}>
      <div className="planet-halo absolute -inset-[22%]" />
      <div className="planet relative z-[1] h-full w-full" />
      <div className="planet-ring absolute -inset-[18%] z-[2]" />
      <div className="orbit absolute -inset-[18%]">
        <div className="orbit-track">
          <span className="satellite" />
        </div>
      </div>
    </div>
  )
}
