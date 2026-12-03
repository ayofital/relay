import { expect } from 'chai';
import { isFinal } from '../src/delivery-status.ts';

describe('isFinal', () => {
    it('is not final for a pending delivery', () => {
        expect(isFinal('pending')).to.equal(false);
    });
    it('is not final for an in flight delivery', () => {
        expect(isFinal('in_flight')).to.equal(false);
    });
    it('is final for a succeeded delivery', () => {
        expect(isFinal('succeeded')).to.equal(true);
    });
    it('is not final for a failed delivery', () => {
        expect(isFinal('failed')).to.equal(false);
    });
    it('is final for a dead delivery', () => {
        expect(isFinal('dead')).to.equal(true);
    });
});