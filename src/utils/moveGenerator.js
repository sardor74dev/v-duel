const moveNames = [
    'Osiris',
    'Borg',
    'Phoenix',
    'Titan',
    'Hydra',
    'Vortex',
    'Inferno',
    'Zephyr',
    'Atlas',
    'Nova',
    'Orion',
    'Draco',
    'Thunder',
    'Shadow',
    'Crystal',
    'Frost',
    'Blaze',
    'Aether',
    'Kraken',
    'Eclipse',
    'Specter',
    'Tempest',
    'Nebula',
    'Cosmos',
    'Venom',
    'Ragnar',
    'Mirage',
    'Obsidian',
    'Comet',
    'Quantum'
]

export function generateMoveName(existingMoves = []) {
    const existingNames = existingMoves.map(move => 
        move.name.toLowerCase()
    )

    const availableNames = moveNames.filter(name => 
        !existingNames.includes(name.toLowerCase())
    )

    if(availableNames.length === 0) {
        return `Nova ${existingMoves.length + 1}`
    }

    const randomIndex = Math.floor(Math.random() * availableNames.length)

    return availableNames[randomIndex]
}