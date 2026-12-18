import { describe, expect, it } from 'vitest';
import { photoCandidates } from '../js/utils/avatar.js';

describe('photoCandidates', () => {
  it('junta conta, provedor e perfil sem repetir e ignora URL ruim', () => {
    const user = { photoURL: null, providerData: [{ photoURL: 'https://lh3.googleusercontent.com/a' }] };
    expect(photoCandidates(user, { photoURL: 'https://lh3.googleusercontent.com/a' })).toEqual(['https://lh3.googleusercontent.com/a']);
    expect(photoCandidates({ photoURL: 'http://x' }, {})).toEqual([]);
  });
});
