import { generateMoveName } from "./moveGenerator";

export function createMove(existingMoves = [], name) {
    return {
        id: crypto.randomUUID(),
        name: name || generateMoveName(existingMoves)
    }
}

export function addMove(moves, name) {
    const newMove = createMove(moves, name)

    return [...moves, newMove]
}

export function removeMove(moves, id) {
    if (moves.length <= 3) {
        throw new Error('Game must have at least 3 moves')
    }

    return moves.filter(move => move.id !== id)
}

export function reorderMoves(moves, fromIndex, toIndex) {
    if (
        fromIndex < 0 ||
        fromIndex >= moves.length ||
        toIndex < 0 ||
        toIndex >= moves.length
    ) {
        throw new Error('Invalid move index')
    }

    const updatedMoves = [...moves]

    const [movedMove] = updatedMoves.splice(fromIndex, 1)

    updatedMoves.splice(toIndex, 0, movedMove)

    return updatedMoves
}

export function validateMoves(moves) {
    if (moves.length < 3 || moves.length % 2 === 0) {
        return false
    }

    return true
}