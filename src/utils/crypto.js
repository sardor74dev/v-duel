function bytesToHex(bytes) {
    return Array.from(bytes).map(byte => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex) {
    if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) {
        throw new Error('Invalid hexademical string')
    }
    return new Uint8Array(
        hex.match(/.{2}/g).map(byte => parseInt(byte, 16))
    )
}

function generateRandomBytes(length) {
    return crypto.getRandomValues(new Uint8Array(length))
}

export function generateSecureIndex(max) {
    if (!Number.isInteger(max) || max < 1) {
        throw new Error('Invalid maximum value')
    }

    const range = 2**32
    const limit = range - (range % max)
    let value

    do {
        const randomArray = crypto.getRandomValues(
            new Uint32Array(1)
        )
        value = randomArray[0]
    } while (value >= limit)
    return value % max
}

async function calculateHmac(keyBytes, message) {
    const key = await crypto.subtle.importKey(
        'raw',
        keyBytes,
        {
            name: 'HMAC',
            hash: 'SHA-256'
        },
        false,
        ['sign']
    )
    const signature = await crypto.subtle.sign(
        'HMAC',
        key,
        new TextEncoder().encode(message)
    )
    return new Uint8Array(signature)
}

export async function createCommitment(moveId, moveIds) {
    const keyBytes = generateRandomBytes(32)
    const nonceBytes = generateRandomBytes(16)
    const key = bytesToHex(keyBytes)
    const nonce = bytesToHex(nonceBytes)

    const message = JSON.stringify({
        version: 1,
        moveId,
        moveIds,
        nonce
    })

    const signature = await calculateHmac(keyBytes, message)
    return {
        hash: bytesToHex(signature),
        key,
        nonce
    }
}

export async function verifyCommitment({
    moveId,
    moveIds,
    nonce,
    key,
    expectedHash
}) {
    try {
        const keyBytes = hexToBytes(key)
        const message = JSON.stringify({
            version: 1,
            moveId,
            moveIds,
            nonce
        })
        const signature = await calculateHmac(keyBytes, message)
        const actualHash = bytesToHex(signature)
        return actualHash === expectedHash
    } catch {
        return false
    }
}