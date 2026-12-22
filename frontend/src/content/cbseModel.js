import { cbseDocuments } from './cbseDisclosure';
import { affiliationDocuments } from './cbseAffiliation';
import { accreditationDocuments } from './cbseAccreditation';
import { declarationDocuments } from './cbseDeclarations';
import { textBookDocuments } from './cbseTextBooks';
import { transferCertificateDocuments } from './cbseTransferCertificates';

const sections = [
  ['disclosure', cbseDocuments],
  ['affiliation', affiliationDocuments],
  ['accreditation', accreditationDocuments],
  ['declarations', declarationDocuments],
  ['text-books', textBookDocuments],
  ['transfer-certificate', transferCertificateDocuments],
];

export const defaultCbseDocuments = sections.flatMap(([section, documents]) => documents.map((document, index) => ({
  id: document.id,
  section,
  number: document.number || index + 1,
  title: document.title || '',
  category: document.category || '',
  fileName: document.fileName || '',
  fileUrl: document.fileUrl || '',
  downloadName: document.downloadName || document.fileName || '',
  fileSize: document.fileSize || 'PDF',
  description: document.description || '',
  publicId: document.publicId || '',
})));

export const cbseSections = sections.map(([id]) => id);
