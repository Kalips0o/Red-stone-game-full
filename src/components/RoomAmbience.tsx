export function RoomAmbience() {
  return (
    <>
      <div className="room-glow" aria-hidden="true" />
      <div className="room-embers" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <span key={index} className="room-ember" />
        ))}
      </div>
    </>
  )
}
