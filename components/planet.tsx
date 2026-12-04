// Glowing gradient planet with a thin tilted ring (styles in globals.css: .planet, .planet-ring)
export function Planet({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className} style={{ perspective: "800px" }}>
      <div className="planet h-full w-full" />
      <div className="planet-ring absolute -inset-[18%]" />
    </div>
  )
}
