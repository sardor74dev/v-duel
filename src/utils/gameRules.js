// const moves = [
//     { id: 'abc-123', name: 'Rock' },
//     { id: 'def-456', name: 'Paper' },
//     { id: 'ghi-789', name: 'Scissors' }
// ]

// const n = moves.length
// const k = (n - 1) / 2

// const diff = (playerIndex-computerIndex + n) % n

export function getGameResult(playerIndex, computerIndex, moveCount) {
    if (
        !Number.isInteger(playerIndex) ||
        !Number.isInteger(computerIndex) ||
        !Number.isInteger(moveCount)
    ) {
        throw new Error('All arguments must be integers')
    }

    if(moveCount < 3 || moveCount % 2 === 0) {
        throw new Error('Move count must be an odd number >= 3')
    }

    if (
        playerIndex < 0 ||
        playerIndex >= moveCount ||
        computerIndex < 0 ||
        computerIndex >= moveCount
    ) {
        throw new Error('Invalid move index')
    }

    const diff = (playerIndex - computerIndex + moveCount) % moveCount

    if (diff === 0) {
        return 'draw'
    }

    const half = (moveCount - 1) / 2

    return diff <= half ? 'win' : 'lose'
}

export function getComputerMove(moveCount){
    if (!Number.isInteger(moveCount) || moveCount < 1) {
        throw new Error('Invalid move count')
    }
    return Math.floor(Math.random() * moveCount)
}