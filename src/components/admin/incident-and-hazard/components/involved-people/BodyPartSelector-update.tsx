import { useState } from 'react'

const BodyPartSelector = () => {
  const [selectedPart, setSelectedPart] = useState<string | null>(null)

  const bodyParts = [
    {
      id: 'head',
      name: 'Head & Neck',
      src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6oFnRZEICgYYQoQYZxw8wgeIwIJlu7Rkb8w&s',
      style: { top: '0%', left: '45%', width: '10%', height: '15%' },
    },
    {
      id: 'left-hand',
      name: 'Left Hand',
      src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6oFnRZEICgYYQoQYZxw8wgeIwIJlu7Rkb8w&s',
      style: { top: '17%', left: '30%', width: '10%', height: '40%' },
    },
    {
      id: 'right-hand',
      name: 'Right Hand',
      src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6oFnRZEICgYYQoQYZxw8wgeIwIJlu7Rkb8w&s',
      style: { top: '17%', right: '30%', width: '10%', height: '40%' },
    },
    {
      id: 'left-leg',
      name: 'Left Leg',
      src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6oFnRZEICgYYQoQYZxw8wgeIwIJlu7Rkb8w&s',
      style: { top: '53%', left: '41%', width: '8%', height: '47%' },
    },
    {
      id: 'right-leg',
      name: 'Right Leg',
      src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6oFnRZEICgYYQoQYZxw8wgeIwIJlu7Rkb8w&s',
      style: { top: '53%', left: '51%', width: '8%', height: '47%' },
    },
    {
      id: 'stomach',
      name: 'Body',
      src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6oFnRZEICgYYQoQYZxw8wgeIwIJlu7Rkb8w&s',
      style: { top: '17%', left: '42%', width: '16%', height: '35%' },
    },
  ]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '1rem',
      }}
    >
      <h1
        style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          marginBottom: '1rem',
        }}
      >
        Select Area of Injury
      </h1>
      <div style={{ position: 'relative' }}>
        {/* Background Human Image from the SVG URL */}
        <img
          src="https://www.svgrepo.com/show/76394/standing-human-body-silhouette.svg"
          alt="Human Body"
          style={{ width: '300px', height: 'auto' }}
        />

        {/* Clickable SVG Areas */}
        {bodyParts.map((part) => (
          <img
            key={part.id}
            src={part.src}
            alt={part.name}
            style={{
              position: 'absolute',
              cursor: 'pointer',
              opacity: selectedPart === part.id ? 1 : 0.6,
              ...part.style,
              transition:
                'opacity 0.2s ease-in-out, transform 0.2s ease-in-out',
              transform: selectedPart === part.id ? 'scale(1.1)' : 'scale(1)',
            }}
            onMouseEnter={() => setSelectedPart(part.id)}
            onMouseLeave={() => setSelectedPart(null)}
            onClick={() => setSelectedPart(part.id)}
            title={part.name}
          />
        ))}
      </div>

      {/* Display Selected Part */}
      <div style={{ marginTop: '1rem' }}>
        {selectedPart && (
          <span>
            Selected Part:{' '}
            {bodyParts.find((part) => part.id === selectedPart)?.name}
          </span>
        )}
      </div>
    </div>
  )
}

export default BodyPartSelector
