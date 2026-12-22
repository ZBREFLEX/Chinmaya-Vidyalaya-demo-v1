// Remove stray control characters left by archived PDF text extraction.
export const readableLifeText = text => text.replaceAll('\u0000', '');
