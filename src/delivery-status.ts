export type DeliveryStatus = 'pending' | 'in_flight' | 'succeeded' | 'failed' | 'dead';

export function isFinal(status: DeliveryStatus): boolean {
    switch (status) {
        case 'pending':
            return false;
        case 'in_flight':
            return false;
        case 'succeeded':
            return true;
        case 'failed':
            return false;
        case 'dead':
            return true;
    }
}
