const certificateFiles = [
  '4721-4730.pdf', '4711-4720.pdf', '4701-4710.pdf', '4699-4700.pdf',
  '4521-4528.pdf', '4511-4520.pdf', '4501-4510.pdf', '4491-4500.pdf',
  ...Array.from({ length: 31 }, (_, index) => `${4490 - index}.pdf`),
];

export const transferCertificateDocuments = certificateFiles.map((fileName) => {
  const id = fileName.replace('.pdf', '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  return {
    id: `transfer-certificate-${id}`,
    title: fileName.replace('.pdf', ''),
    category: 'Transfer Certificates',
    description: `Transfer certificate records ${fileName.replace('.pdf', '')}.`,
    fileName,
    fileSize: 'PDF',
    fileUrl: `/cbse/transfer-certificates/${encodeURIComponent(fileName)}`,
  };
});
